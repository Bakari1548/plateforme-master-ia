import type { AssessmentType, CurrentUser } from '@mia/shared';
import { BusinessRuleError, NotFoundError } from '../../shared/errors.js';
import type { DomainEvent } from '../../shared/events.js';
import type { RandomSource } from '../../shared/ports.js';
import type { EvaluationAccess } from './assessments.repositories.js';
import type { AssessmentRecord, AttemptStats, QuestionRecord } from './assessments.types.js';

const HOUR = 3_600_000;
const MINUTE = 60_000;

/**
 * Règles propres à chaque type d'évaluation (principe ouvert/fermé : un nouveau type = une
 * nouvelle politique, le service des tentatives ne change pas).
 */
export interface AttemptPolicy {
  readonly type: AssessmentType;
  /** L'apprenant a-t-il accès à l'évaluation (semaine ou bloc ouvert) ? */
  checkAccess(viewer: CurrentUser, assessment: AssessmentRecord): Promise<void>;
  /** Refuse un nouveau départ si une règle l'interdit (passage unique, délai entre deux examens). */
  assertCanStart(assessment: AssessmentRecord, stats: AttemptStats, now: Date): void;
  /** Questions de la tentative, dans l'ordre de présentation. */
  pickQuestions(assessment: AssessmentRecord, random: RandomSource): QuestionRecord[];
  expiresAt(assessment: AssessmentRecord, startedAt: Date): Date | null;
  isPassed(assessment: AssessmentRecord, scorePercent: number): boolean;
  /** Événements publiés après la correction. */
  eventsAfterGrading(
    userId: string,
    assessment: AssessmentRecord,
    result: { scorePercent: number; passed: boolean; submittedAt: Date },
  ): DomainEvent[];
  /** Examen échoué : date à partir de laquelle on peut retenter (RG-06). */
  nextAttemptAt(assessment: AssessmentRecord, passed: boolean, submittedAt: Date): Date | null;
}

/** Quiz hebdomadaire (RG-02, RG-03) : illimité, sans limite de temps, questions mélangées. */
export class QuizPolicy implements AttemptPolicy {
  readonly type = 'QUIZ' as const;
  constructor(private readonly access: EvaluationAccess) {}

  async checkAccess(viewer: CurrentUser, assessment: AssessmentRecord): Promise<void> {
    if (!assessment.weekId) throw new NotFoundError('Quiz introuvable.');
    await this.access.checkWeekAccess(assessment.weekId, viewer);
  }
  assertCanStart(): void {}
  pickQuestions(assessment: AssessmentRecord, random: RandomSource): QuestionRecord[] {
    return random.shuffle(assessment.questions);
  }
  expiresAt(): Date | null {
    return null;
  }
  isPassed(assessment: AssessmentRecord, scorePercent: number): boolean {
    return scorePercent >= assessment.passThreshold;
  }
  eventsAfterGrading(
    userId: string,
    assessment: AssessmentRecord,
    result: { scorePercent: number; passed: boolean; submittedAt: Date },
  ): DomainEvent[] {
    if (!assessment.weekId) return [];
    return [
      {
        type: 'QuizCompleted',
        userId,
        weekId: assessment.weekId,
        scorePercent: result.scorePercent,
        passed: result.passed,
        occurredAt: result.submittedAt,
      },
    ];
  }
  nextAttemptAt(): Date | null {
    return null;
  }
}

/**
 * Test de diagnostic (TEST-01, RG-04) : un seul passage, sans limite de temps, qui ne bloque rien.
 * Les questions gardent l'ordre de la banque (regroupées par domaine) ; les choix sont mélangés.
 */
export class DiagnosticPolicy implements AttemptPolicy {
  readonly type = 'DIAGNOSTIC' as const;
  constructor(private readonly access: EvaluationAccess) {}

  async checkAccess(viewer: CurrentUser, assessment: AssessmentRecord): Promise<void> {
    if (!assessment.blockId) throw new NotFoundError('Test introuvable.');
    await this.access.checkBlockAccess(assessment.blockId, viewer);
  }
  assertCanStart(_assessment: AssessmentRecord, stats: AttemptStats): void {
    if (stats.count > 0) {
      throw new BusinessRuleError('Le test de diagnostic ne se passe qu’une fois.');
    }
  }
  pickQuestions(assessment: AssessmentRecord): QuestionRecord[] {
    return [...assessment.questions];
  }
  expiresAt(): Date | null {
    return null;
  }
  /** Le diagnostic ne se réussit ni ne s'échoue : il établit un profil. */
  isPassed(): boolean {
    return true;
  }
  eventsAfterGrading(
    userId: string,
    _assessment: AssessmentRecord,
    result: { submittedAt: Date },
  ): DomainEvent[] {
    return [{ type: 'DiagnosticCompleted', userId, occurredAt: result.submittedAt }];
  }
  nextAttemptAt(): Date | null {
    return null;
  }
}

/**
 * Examen de bilan d'un bloc (TEST-02, RG-05, RG-06) : questions tirées au hasard par thème,
 * durée limitée, nouvelle tentative 48 h après un échec, plus de tentative une fois réussi.
 */
export class ExamPolicy implements AttemptPolicy {
  readonly type = 'EXAM' as const;
  constructor(private readonly access: EvaluationAccess) {}

  async checkAccess(viewer: CurrentUser, assessment: AssessmentRecord): Promise<void> {
    if (!assessment.blockId) throw new NotFoundError('Examen introuvable.');
    await this.access.checkBlockAccess(assessment.blockId, viewer);
  }

  assertCanStart(assessment: AssessmentRecord, stats: AttemptStats, now: Date): void {
    if (stats.passed) throw new BusinessRuleError('Vous avez déjà réussi cet examen.');
    if (stats.lastSubmittedAt && stats.lastPassed === false) {
      const next = this.nextAttemptAt(assessment, false, stats.lastSubmittedAt);
      if (next && next > now) {
        throw new BusinessRuleError(
          `Nouvelle tentative possible à partir du ${formatDate(next)}.`,
          { nextAttemptAt: next.toISOString() },
        );
      }
    }
  }

  pickQuestions(assessment: AssessmentRecord, random: RandomSource): QuestionRecord[] {
    const rules = assessment.drawRules ?? [];
    if (rules.length === 0) {
      throw new BusinessRuleError('Cet examen n’est pas encore prêt (répartition des questions).');
    }
    const drawn = rules.flatMap((rule) => {
      const pool = assessment.questions.filter((q) => q.theme === rule.theme);
      if (pool.length < rule.count) {
        throw new BusinessRuleError('Cet examen n’est pas encore prêt (banque de questions).');
      }
      return random.shuffle(pool).slice(0, rule.count);
    });
    return random.shuffle(drawn);
  }

  expiresAt(assessment: AssessmentRecord, startedAt: Date): Date | null {
    return new Date(startedAt.getTime() + (assessment.durationMinutes ?? 60) * MINUTE);
  }

  isPassed(assessment: AssessmentRecord, scorePercent: number): boolean {
    return scorePercent >= assessment.passThreshold;
  }

  eventsAfterGrading(
    userId: string,
    assessment: AssessmentRecord,
    result: { passed: boolean; submittedAt: Date },
  ): DomainEvent[] {
    if (!result.passed || !assessment.blockId) return [];
    return [
      {
        type: 'ExamPassed',
        userId,
        blockId: assessment.blockId,
        occurredAt: result.submittedAt,
      },
    ];
  }

  nextAttemptAt(assessment: AssessmentRecord, passed: boolean, submittedAt: Date): Date | null {
    if (passed) return null;
    return new Date(submittedAt.getTime() + (assessment.retryDelayHours ?? 48) * HOUR);
  }
}

export class PolicyRegistry {
  private readonly byType: Map<AssessmentType, AttemptPolicy>;
  constructor(policies: AttemptPolicy[]) {
    this.byType = new Map(policies.map((p) => [p.type, p]));
  }
  for(type: AssessmentType): AttemptPolicy {
    const policy = this.byType.get(type);
    if (!policy) throw new Error(`Aucune règle pour les évaluations de type ${type}.`);
    return policy;
  }
}

export function defaultPolicies(access: EvaluationAccess): PolicyRegistry {
  return new PolicyRegistry([
    new QuizPolicy(access),
    new DiagnosticPolicy(access),
    new ExamPolicy(access),
  ]);
}

const dateFormat = new Intl.DateTimeFormat('fr-FR', {
  dateStyle: 'long',
  timeStyle: 'short',
  timeZone: 'UTC',
});
function formatDate(date: Date): string {
  return `${dateFormat.format(date)} (UTC)`;
}
