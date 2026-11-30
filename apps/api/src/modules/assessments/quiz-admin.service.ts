import {
  DEFAULT_QUIZ_PASS_THRESHOLD,
  type AdminQuiz,
  type CurrentUser,
  type QuestionInput,
  type QuizSettingsInput,
} from '@mia/shared';
import { NotFoundError } from '../../shared/errors.js';
import type { AuditLog } from '../audit/audit.js';
import type { QuestionRecord } from './assessments.types.js';
import { toQuestionInput } from './question-mapping.js';

export interface QuizSummary {
  id: string;
  passThreshold: number;
  status: 'DRAFT' | 'PUBLISHED';
}

/** Écritures de l'administration des quiz (ADM-02). */
export interface QuizAdminRepository {
  findWeekNumber(weekId: string): Promise<number | null>;
  findQuizForWeek(weekId: string): Promise<QuizSummary | null>;
  createQuiz(weekId: string, title: string): Promise<QuizSummary>;
  updateQuiz(quizId: string, settings: QuizSettingsInput): Promise<void>;
  listQuestions(quizId: string): Promise<(QuestionRecord & { position: number })[]>;
  findQuestion(id: string): Promise<{ version: number; weekId: string | null } | null>;
  addQuestion(quizId: string, weekId: string, input: QuestionInput): Promise<string>;
  updateQuestion(id: string, input: QuestionInput, version: number): Promise<void>;
  /** Retire la question du quiz ; elle reste en base (inactive) pour les tentatives passées. */
  removeQuestion(id: string): Promise<void>;
}

export const quizTitle = (weekNumber: number) => `Quiz · Semaine ${weekNumber}`;

/**
 * Administration du quiz d'une semaine. Le quiz est créé à la première question ou au premier réglage ;
 * il est publié par défaut et n'est visible des apprenants que lorsque sa semaine l'est.
 * Modifier une question crée une nouvelle version ; les scores déjà obtenus ne changent pas (RG-12).
 */
export class QuizAdminService {
  constructor(
    private readonly repo: QuizAdminRepository,
    private readonly audit: AuditLog,
  ) {}

  async getQuiz(weekId: string): Promise<AdminQuiz> {
    await this.requireWeek(weekId);
    const quiz = await this.repo.findQuizForWeek(weekId);
    if (!quiz)
      return {
        assessmentId: null,
        passThreshold: DEFAULT_QUIZ_PASS_THRESHOLD,
        status: 'PUBLISHED',
        questions: [],
      };
    const list = await this.repo.listQuestions(quiz.id);
    return {
      assessmentId: quiz.id,
      passThreshold: quiz.passThreshold,
      status: quiz.status,
      questions: list.map((q) => ({
        ...toQuestionInput(q),
        id: q.id,
        version: q.version,
        position: q.position,
      })),
    };
  }

  async updateSettings(
    actor: CurrentUser,
    weekId: string,
    settings: QuizSettingsInput,
  ): Promise<AdminQuiz> {
    const quiz = await this.ensureQuiz(weekId);
    await this.repo.updateQuiz(quiz.id, settings);
    await this.log(actor, 'QUIZ_UPDATED', 'assessment', quiz.id, { fields: Object.keys(settings) });
    return this.getQuiz(weekId);
  }

  async addQuestion(actor: CurrentUser, weekId: string, input: QuestionInput): Promise<AdminQuiz> {
    const quiz = await this.ensureQuiz(weekId);
    const id = await this.repo.addQuestion(quiz.id, weekId, input);
    await this.log(actor, 'QUESTION_CREATED', 'question', id, { weekId });
    return this.getQuiz(weekId);
  }

  async updateQuestion(actor: CurrentUser, id: string, input: QuestionInput): Promise<AdminQuiz> {
    const question = await this.requireQuestion(id);
    await this.repo.updateQuestion(id, input, question.version + 1);
    await this.log(actor, 'QUESTION_UPDATED', 'question', id, { version: question.version + 1 });
    return this.getQuiz(question.weekId!);
  }

  async removeQuestion(actor: CurrentUser, id: string): Promise<AdminQuiz> {
    const question = await this.requireQuestion(id);
    await this.repo.removeQuestion(id);
    await this.log(actor, 'QUESTION_REMOVED', 'question', id);
    return this.getQuiz(question.weekId!);
  }

  private async requireWeek(weekId: string): Promise<number> {
    const number = await this.repo.findWeekNumber(weekId);
    if (number === null) throw new NotFoundError('Semaine introuvable.');
    return number;
  }

  private async requireQuestion(id: string) {
    const question = await this.repo.findQuestion(id);
    if (!question || !question.weekId) throw new NotFoundError('Question introuvable.');
    return question;
  }

  private async ensureQuiz(weekId: string): Promise<QuizSummary> {
    const number = await this.requireWeek(weekId);
    return (
      (await this.repo.findQuizForWeek(weekId)) ?? this.repo.createQuiz(weekId, quizTitle(number))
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
