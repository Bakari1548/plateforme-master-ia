import {
  EXAM_GRACE_SECONDS,
  type AnswerValue,
  type AttemptQuestion,
  type AttemptResult,
  type CurrentUser,
  type HistoryEntry,
  type StartedAttempt,
  type SubmitAttemptInput,
} from '@mia/shared';
import { BusinessRuleError, NotFoundError } from '../../shared/errors.js';
import type { EventBus } from '../../shared/events.js';
import type { Clock, RandomSource } from '../../shared/ports.js';
import type { AssessmentReadRepository, AttemptRepository } from './assessments.repositories.js';
import type {
  AssessmentRecord,
  QuestionRecord,
  QuestionSnapshot,
  StoredAttempt,
} from './assessments.types.js';
import type { GraderRegistry } from './graders.js';
import type { PolicyRegistry } from './policies.js';
import { buildReport } from './report.js';

export interface AttemptServiceDeps {
  assessments: AssessmentReadRepository;
  attempts: AttemptRepository;
  policies: PolicyRegistry;
  graders: GraderRegistry;
  random: RandomSource;
  clock: Clock;
  events: EventBus;
}

const NOT_FOUND = 'Tentative introuvable.';
const ALREADY_GRADED = 'Cette tentative est déjà corrigée.';

/**
 * Tentatives des trois évaluations (quiz, diagnostic, examen), avec les règles propres à chaque
 * type déléguées aux politiques. Toujours vrai, quel que soit le type :
 * - la bonne réponse n'est jamais envoyée avant la correction (NF-02) ;
 * - la correction se fait sur la copie figée des questions prise au départ (RG-12) ;
 * - un apprenant ne voit que ses propres tentatives (RG-13) ;
 * - l'heure limite d'un examen est vérifiée ici, côté serveur : passé ce délai (plus une courte
 *   marge), la tentative est corrigée avec les réponses déjà enregistrées.
 */
export class AttemptService {
  constructor(private readonly deps: AttemptServiceDeps) {}

  /** Démarre une tentative, ou reprend celle qui est en cours (une seule à la fois). */
  async start(viewer: CurrentUser, assessmentId: string): Promise<StartedAttempt> {
    const { assessments, attempts, policies, random, clock } = this.deps;
    const assessment = await assessments.findAssessment(assessmentId);
    if (!assessment || assessment.status !== 'PUBLISHED') {
      throw new NotFoundError('Évaluation introuvable.');
    }
    const policy = policies.for(assessment.type);
    await policy.checkAccess(viewer, assessment);

    await this.closeExpired(viewer.id, assessment);
    const stats = await attempts.stats(viewer.id, assessment.id);
    if (stats.ongoing) return this.resume(viewer, stats.ongoing.id);

    const now = clock.now();
    policy.assertCanStart(assessment, stats, now);
    if (assessment.questions.length === 0) {
      throw new BusinessRuleError('Cette évaluation ne contient pas encore de question.');
    }

    // Choix mélangés ; leur ordre est gardé dans la copie figée, pour que la correction les
    // présente comme pendant la tentative (mêmes lettres).
    const picked = policy.pickQuestions(assessment, random).map((q) => ({
      ...q,
      choices: q.choices ? random.shuffle(q.choices) : null,
    }));
    const attemptId = await attempts.create({
      userId: viewer.id,
      assessmentId: assessment.id,
      startedAt: now,
      expiresAt: policy.expiresAt(assessment, now),
      answers: picked.map((q, index) => ({
        questionId: q.id,
        questionVersion: q.version,
        position: index + 1,
        snapshot: toSnapshot(q),
      })),
    });
    return this.resume(viewer, attemptId);
  }

  /** Questions d'une tentative en cours et réponses déjà enregistrées (reprise après rechargement). */
  async resume(viewer: CurrentUser, attemptId: string): Promise<StartedAttempt> {
    const attempt = await this.requireOwnAttempt(viewer, attemptId);
    if (attempt.submittedAt) throw new BusinessRuleError(ALREADY_GRADED);
    const assessment = await this.requireAssessment(attempt.assessmentId);
    if (this.isOverdue(attempt)) {
      await this.grade(attempt, assessment, new Map(), true);
      throw new BusinessRuleError('Le temps est écoulé : la tentative a été corrigée.', {
        attemptId,
      });
    }
    return {
      attemptId: attempt.id,
      kind: assessment.type,
      title: assessment.title,
      expiresAt: attempt.expiresAt?.toISOString() ?? null,
      questions: attempt.answers.map((a) =>
        toAttemptQuestion(a.questionId, a.position, a.snapshot),
      ),
      answers: Object.fromEntries(attempt.answers.map((a) => [a.questionId, a.answer])),
    };
  }

  /** Enregistre une réponse en cours de tentative (examen, diagnostic). */
  async saveAnswer(
    viewer: CurrentUser,
    attemptId: string,
    questionId: string,
    answer: AnswerValue | null,
  ): Promise<void> {
    const attempt = await this.requireOwnAttempt(viewer, attemptId);
    if (attempt.submittedAt) throw new BusinessRuleError(ALREADY_GRADED);
    if (this.isOverdue(attempt)) throw new BusinessRuleError('Le temps est écoulé.');
    if (!attempt.answers.some((a) => a.questionId === questionId)) {
      throw new NotFoundError('Cette question ne fait pas partie de la tentative.');
    }
    const saved = await this.deps.attempts.saveAnswer(attemptId, questionId, answer);
    if (!saved) throw new BusinessRuleError(ALREADY_GRADED);
  }

  async submit(
    viewer: CurrentUser,
    attemptId: string,
    input: SubmitAttemptInput,
  ): Promise<AttemptResult> {
    const attempt = await this.requireOwnAttempt(viewer, attemptId);
    if (attempt.submittedAt) throw new BusinessRuleError(ALREADY_GRADED);
    const assessment = await this.requireAssessment(attempt.assessmentId);
    // Après l'heure limite, seules les réponses enregistrées à temps comptent.
    const overdue = this.isOverdue(attempt);
    const given = overdue
      ? new Map<string, AnswerValue | null>()
      : new Map(input.answers.map((a) => [a.questionId, a.answer]));
    await this.grade(attempt, assessment, given, overdue);
    return this.getResult(viewer, attemptId);
  }

  async getResult(viewer: CurrentUser, attemptId: string): Promise<AttemptResult> {
    let attempt = await this.requireOwnAttempt(viewer, attemptId);
    const assessment = await this.requireAssessment(attempt.assessmentId);
    if (!attempt.submittedAt && this.isOverdue(attempt)) {
      await this.grade(attempt, assessment, new Map(), true);
      attempt = await this.requireOwnAttempt(viewer, attemptId);
    }
    if (!attempt.submittedAt || attempt.scorePercent === null) {
      throw new BusinessRuleError('Cette tentative n’est pas encore corrigée.');
    }
    const policy = this.deps.policies.for(assessment.type);
    const passed = attempt.passed ?? false;
    const answers = [...attempt.answers].sort((a, b) => a.position - b.position);
    return {
      attemptId: attempt.id,
      kind: assessment.type,
      title: assessment.title,
      weekNumber: assessment.weekNumber,
      blockNumber: assessment.blockNumber,
      scorePercent: attempt.scorePercent,
      passed,
      passThreshold: assessment.passThreshold,
      submittedAt: attempt.submittedAt.toISOString(),
      closedByTimeout: Boolean(
        attempt.expiresAt && attempt.submittedAt.getTime() === attempt.expiresAt.getTime(),
      ),
      nextAttemptAt:
        policy.nextAttemptAt(assessment, passed, attempt.submittedAt)?.toISOString() ?? null,
      report: buildReport(assessment.type, answers),
      questions: answers.map((a) => ({
        ...toAttemptQuestion(a.questionId, a.position, a.snapshot),
        answer: a.answer,
        correctAnswer: a.snapshot.correctAnswer,
        tolerance: a.snapshot.tolerance,
        isCorrect: a.isCorrect ?? false,
        explanation: a.snapshot.explanation,
      })),
    };
  }

  history(viewer: CurrentUser): Promise<HistoryEntry[]> {
    return this.deps.attempts.history(viewer.id, 50);
  }

  /** Corrige la tentative en cours si son heure limite est passée (appelé avant toute lecture d'état). */
  async closeExpired(userId: string, assessment: AssessmentRecord): Promise<void> {
    const { ongoing } = await this.deps.attempts.stats(userId, assessment.id);
    if (!ongoing?.expiresAt || !this.isPastDeadline(ongoing.expiresAt)) return;
    const attempt = await this.deps.attempts.find(ongoing.id);
    if (attempt && !attempt.submittedAt) await this.grade(attempt, assessment, new Map(), true);
  }

  /**
   * Corrige une tentative. `given` complète ou remplace les réponses enregistrées.
   * Clôturée à l'heure limite, la tentative prend cette heure comme date de correction :
   * le délai de 48 h part de la fin officielle de l'examen.
   */
  private async grade(
    attempt: StoredAttempt,
    assessment: AssessmentRecord,
    given: Map<string, AnswerValue | null>,
    closedByTimeout: boolean,
  ): Promise<void> {
    const { attempts, graders, clock, events, policies } = this.deps;
    const policy = policies.for(assessment.type);
    const graded = attempt.answers.map((a) => {
      const answer = given.has(a.questionId) ? (given.get(a.questionId) ?? null) : a.answer;
      return { questionId: a.questionId, answer, isCorrect: graders.isCorrect(a.snapshot, answer) };
    });
    const correct = graded.filter((g) => g.isCorrect).length;
    const scorePercent = graded.length ? Math.round((correct / graded.length) * 1000) / 10 : 0;
    const passed = policy.isPassed(assessment, scorePercent);
    const submittedAt = closedByTimeout && attempt.expiresAt ? attempt.expiresAt : clock.now();

    const saved = await attempts.saveGrading(attempt.id, {
      submittedAt,
      scorePercent,
      passed,
      answers: graded,
    });
    if (!saved) throw new BusinessRuleError(ALREADY_GRADED);
    for (const event of policy.eventsAfterGrading(attempt.userId, assessment, {
      scorePercent,
      passed,
      submittedAt,
    })) {
      await events.publish(event);
    }
  }

  private isOverdue(attempt: StoredAttempt): boolean {
    return Boolean(attempt.expiresAt && this.isPastDeadline(attempt.expiresAt));
  }

  private isPastDeadline(expiresAt: Date): boolean {
    return this.deps.clock.now().getTime() > expiresAt.getTime() + EXAM_GRACE_SECONDS * 1000;
  }

  private async requireAssessment(id: string): Promise<AssessmentRecord> {
    const assessment = await this.deps.assessments.findAssessment(id);
    if (!assessment) throw new NotFoundError('Évaluation introuvable.');
    return assessment;
  }

  /** Une tentative d'un autre apprenant est traitée comme inexistante (RG-13). */
  private async requireOwnAttempt(viewer: CurrentUser, attemptId: string): Promise<StoredAttempt> {
    const attempt = await this.deps.attempts.find(attemptId);
    if (!attempt || attempt.userId !== viewer.id) throw new NotFoundError(NOT_FOUND);
    return attempt;
  }
}

function toSnapshot(q: QuestionRecord): QuestionSnapshot {
  return {
    type: q.type,
    prompt: q.prompt,
    choices: q.choices,
    correctAnswer: q.correctAnswer,
    tolerance: q.tolerance,
    explanation: q.explanation,
    theme: q.theme,
    weekNumber: q.weekNumber,
    weekTitle: q.weekTitle,
  };
}

function toAttemptQuestion(
  questionId: string,
  position: number,
  s: Pick<QuestionSnapshot, 'type' | 'prompt' | 'choices'>,
): AttemptQuestion {
  return { questionId, position, type: s.type, prompt: s.prompt, choices: s.choices };
}
