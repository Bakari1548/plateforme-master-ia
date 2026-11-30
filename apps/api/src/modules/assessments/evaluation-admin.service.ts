import {
  BLOCK_1_EXAM_PASS_THRESHOLD,
  DEFAULT_EXAM_DURATION_MINUTES,
  DEFAULT_EXAM_PASS_THRESHOLD,
  DEFAULT_EXAM_RETRY_DELAY_HOURS,
  DEFAULT_QUIZ_PASS_THRESHOLD,
  type AdminAssessment,
  type AssessmentSettingsInput,
  type AssessmentType,
  type CurrentUser,
  type DrawRule,
  type QuestionInput,
} from '@mia/shared';
import { BusinessRuleError, NotFoundError, ValidationError } from '../../shared/errors.js';
import type { AuditLog } from '../audit/audit.js';
import type { QuestionRecord } from './assessments.types.js';
import { toQuestionInput } from './question-mapping.js';

/** Évaluation administrée : le quiz d'une semaine, le diagnostic (bloc 0) ou l'examen d'un bloc. */
export type EvaluationTarget =
  | { kind: 'WEEK_QUIZ'; weekId: string }
  | { kind: 'DIAGNOSTIC' }
  | { kind: 'BLOCK_EXAM'; blockId: string };

/** Où la cible se rattache. */
export interface TargetContext {
  type: AssessmentType;
  weekId: string | null;
  weekNumber: number | null;
  blockId: string | null;
  blockNumber: number | null;
}

export interface AssessmentSummary {
  id: string;
  type: AssessmentType;
  title: string;
  weekId: string | null;
  blockId: string | null;
  passThreshold: number;
  status: 'DRAFT' | 'PUBLISHED';
  durationMinutes: number | null;
  retryDelayHours: number | null;
  drawRules: DrawRule[] | null;
}

export type NewAssessment = Omit<AssessmentSummary, 'id'>;

/** Écritures de l'administration des évaluations (ADM-02). */
export interface EvaluationAdminRepository {
  resolveTarget(target: EvaluationTarget): Promise<TargetContext | null>;
  findAssessment(context: TargetContext): Promise<AssessmentSummary | null>;
  findAssessmentById(id: string): Promise<AssessmentSummary | null>;
  createAssessment(values: NewAssessment): Promise<AssessmentSummary>;
  updateAssessment(id: string, settings: AssessmentSettingsInput): Promise<void>;
  listQuestions(assessmentId: string): Promise<(QuestionRecord & { position: number })[]>;
  /** Question active et l'évaluation qui la contient. */
  findQuestion(id: string): Promise<{ version: number; assessmentId: string } | null>;
  /** Semaine d'un bloc par son numéro (rattachement d'une question d'examen). */
  findWeekInBlock(blockId: string, weekNumber: number): Promise<string | null>;
  addQuestion(
    assessmentId: string,
    usage: AssessmentType,
    weekId: string | null,
    input: QuestionInput,
  ): Promise<string>;
  updateQuestion(
    id: string,
    input: QuestionInput,
    version: number,
    weekId: string | null,
  ): Promise<void>;
  /** Retire la question ; elle reste en base (inactive) pour les tentatives passées. */
  removeQuestion(id: string): Promise<void>;
}

export const quizTitle = (weekNumber: number) => `Quiz · Semaine ${weekNumber}`;
export const examTitle = (blockNumber: number) => `Examen de bilan · Bloc ${blockNumber}`;
export const DIAGNOSTIC_TITLE = 'Test de diagnostic';

/** Réglages par défaut d'une nouvelle évaluation. */
export function defaultAssessment(context: TargetContext): NewAssessment {
  const base = {
    type: context.type,
    weekId: context.weekId,
    blockId: context.blockId,
    durationMinutes: null,
    retryDelayHours: null,
    drawRules: null,
  };
  switch (context.type) {
    case 'QUIZ':
      // Visible dès que sa semaine est publiée (tentatives illimitées : rien d'irréversible).
      return {
        ...base,
        title: quizTitle(context.weekNumber!),
        passThreshold: DEFAULT_QUIZ_PASS_THRESHOLD,
        status: 'PUBLISHED',
      };
    case 'DIAGNOSTIC':
      // Brouillon tant qu'il n'est pas complet : il ne se passe qu'une fois (RG-04).
      return { ...base, title: DIAGNOSTIC_TITLE, passThreshold: 0, status: 'DRAFT' };
    case 'EXAM':
      return {
        ...base,
        title: examTitle(context.blockNumber!),
        passThreshold:
          context.blockNumber === 1 ? BLOCK_1_EXAM_PASS_THRESHOLD : DEFAULT_EXAM_PASS_THRESHOLD,
        status: 'DRAFT',
        durationMinutes: DEFAULT_EXAM_DURATION_MINUTES,
        retryDelayHours: DEFAULT_EXAM_RETRY_DELAY_HOURS,
        drawRules: [],
      };
  }
}

/** Réglages utiles à chaque type (les autres sont ignorés). */
const SETTINGS_BY_TYPE: Record<AssessmentType, (keyof AssessmentSettingsInput)[]> = {
  QUIZ: ['passThreshold', 'status'],
  DIAGNOSTIC: ['status'],
  EXAM: ['passThreshold', 'status', 'durationMinutes', 'retryDelayHours', 'drawRules'],
};

/**
 * Administration des évaluations. Modifier une question crée une nouvelle version ; les scores déjà
 * obtenus ne changent pas (RG-12). Un examen ne peut être publié que si sa banque permet le tirage
 * prévu (RG-05).
 */
export class EvaluationAdminService {
  constructor(
    private readonly repo: EvaluationAdminRepository,
    private readonly audit: AuditLog,
  ) {}

  async get(target: EvaluationTarget): Promise<AdminAssessment> {
    const context = await this.requireTarget(target);
    const assessment = await this.repo.findAssessment(context);
    return this.present(assessment ?? { id: null, ...defaultAssessment(context) });
  }

  async updateSettings(
    actor: CurrentUser,
    target: EvaluationTarget,
    input: AssessmentSettingsInput,
  ): Promise<AdminAssessment> {
    const assessment = await this.ensure(target);
    const allowed = SETTINGS_BY_TYPE[assessment.type];
    const settings = Object.fromEntries(
      Object.entries(input).filter(([key]) =>
        allowed.includes(key as keyof AssessmentSettingsInput),
      ),
    ) as AssessmentSettingsInput;
    const next = { ...assessment, ...settings };
    if (next.type === 'EXAM' && next.status === 'PUBLISHED') {
      this.assertDrawable(next.drawRules, await this.repo.listQuestions(assessment.id));
    }
    await this.repo.updateAssessment(assessment.id, settings);
    await this.log(actor, 'ASSESSMENT_UPDATED', 'assessment', assessment.id, {
      type: assessment.type,
      fields: Object.keys(settings),
    });
    return this.present({ ...assessment, ...settings });
  }

  async addQuestion(
    actor: CurrentUser,
    target: EvaluationTarget,
    input: QuestionInput,
  ): Promise<AdminAssessment> {
    const assessment = await this.ensure(target);
    const weekId = await this.questionWeek(assessment, input);
    const id = await this.repo.addQuestion(assessment.id, assessment.type, weekId, input);
    await this.log(actor, 'QUESTION_CREATED', 'question', id, { assessmentId: assessment.id });
    return this.present(assessment);
  }

  async updateQuestion(
    actor: CurrentUser,
    id: string,
    input: QuestionInput,
  ): Promise<AdminAssessment> {
    const { question, assessment } = await this.requireQuestion(id);
    const weekId = await this.questionWeek(assessment, input);
    await this.repo.updateQuestion(id, input, question.version + 1, weekId);
    await this.log(actor, 'QUESTION_UPDATED', 'question', id, { version: question.version + 1 });
    return this.present(assessment);
  }

  async removeQuestion(actor: CurrentUser, id: string): Promise<AdminAssessment> {
    const { assessment } = await this.requireQuestion(id);
    if (assessment.type === 'EXAM' && assessment.status === 'PUBLISHED') {
      const remaining = (await this.repo.listQuestions(assessment.id)).filter((q) => q.id !== id);
      this.assertDrawable(assessment.drawRules, remaining);
    }
    await this.repo.removeQuestion(id);
    await this.log(actor, 'QUESTION_REMOVED', 'question', id);
    return this.present(assessment);
  }

  private async present(
    assessment: AssessmentSummary | (NewAssessment & { id: null }),
  ): Promise<AdminAssessment> {
    const list = assessment.id ? await this.repo.listQuestions(assessment.id) : [];
    const required = new Map((assessment.drawRules ?? []).map((r) => [r.theme, r.count]));
    const themes = [...new Set([...list.map((q) => q.theme), ...required.keys()])].map((theme) => ({
      theme,
      available: list.filter((q) => q.theme === theme).length,
      required: required.get(theme) ?? 0,
    }));
    return {
      assessmentId: assessment.id,
      type: assessment.type,
      title: assessment.title,
      passThreshold: assessment.passThreshold,
      status: assessment.status,
      durationMinutes: assessment.durationMinutes,
      retryDelayHours: assessment.retryDelayHours,
      drawRules: assessment.drawRules,
      themes,
      questions: list.map((q) => ({
        ...toQuestionInput(q, assessment.type === 'EXAM' ? q.weekNumber : undefined),
        id: q.id,
        version: q.version,
        position: q.position,
      })),
    };
  }

  /** RG-05 : chaque thème de la répartition doit avoir assez de questions dans la banque. */
  private assertDrawable(rules: DrawRule[] | null, list: { theme: string }[]): void {
    if (!rules || rules.length === 0) {
      throw new BusinessRuleError(
        'Indiquez la répartition des questions par thème avant de publier l’examen.',
      );
    }
    const missing = rules.filter((r) => list.filter((q) => q.theme === r.theme).length < r.count);
    if (missing.length > 0) {
      throw new BusinessRuleError(
        `Banque insuffisante pour : ${missing.map((r) => `« ${r.theme} » (${r.count} à tirer)`).join(', ')}.`,
      );
    }
  }

  /** Semaine de rattachement : celle du quiz ; pour un examen, la semaine indiquée (de ce bloc). */
  private async questionWeek(
    assessment: AssessmentSummary,
    input: QuestionInput,
  ): Promise<string | null> {
    if (assessment.type === 'QUIZ') return assessment.weekId;
    if (assessment.type === 'DIAGNOSTIC' || !input.weekNumber) return null;
    const weekId = await this.repo.findWeekInBlock(assessment.blockId!, input.weekNumber);
    if (!weekId) {
      throw new ValidationError(`La semaine ${input.weekNumber} n’appartient pas à ce bloc.`, {
        fields: { weekNumber: 'Semaine absente de ce bloc.' },
      });
    }
    return weekId;
  }

  private async requireTarget(target: EvaluationTarget): Promise<TargetContext> {
    const context = await this.repo.resolveTarget(target);
    if (!context) {
      throw new NotFoundError(
        target.kind === 'WEEK_QUIZ' ? 'Semaine introuvable.' : 'Bloc introuvable.',
      );
    }
    return context;
  }

  private async requireQuestion(id: string) {
    const question = await this.repo.findQuestion(id);
    const assessment = question ? await this.repo.findAssessmentById(question.assessmentId) : null;
    if (!question || !assessment) throw new NotFoundError('Question introuvable.');
    return { question, assessment };
  }

  /** L'évaluation est créée au premier réglage ou à la première question. */
  private async ensure(target: EvaluationTarget): Promise<AssessmentSummary> {
    const context = await this.requireTarget(target);
    return (
      (await this.repo.findAssessment(context)) ??
      this.repo.createAssessment(defaultAssessment(context))
    );
  }

  private log(
    actor: CurrentUser,
    action: string,
    entityType: string,
    entityId: string,
    details?: Record<string, unknown>,
  ) {
    return this.audit.record({ actorId: actor.id, action, entityType, entityId, details });
  }
}
