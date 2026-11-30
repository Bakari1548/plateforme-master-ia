import {
  DEFAULT_QUIZ_PASS_THRESHOLD,
  type QuestionInput,
  type QuizSettingsInput,
} from '@mia/shared';
import { and, asc, eq, max } from 'drizzle-orm';
import type { Database } from '../../infrastructure/database/client.js';
import {
  assessmentQuestions,
  assessments,
  questions,
  weeks,
} from '../../infrastructure/database/schema.js';
import { toQuestionRecord } from './drizzle-assessments.repositories.js';
import { questionColumns } from './question-mapping.js';
import type { QuizAdminRepository, QuizSummary } from './quiz-admin.service.js';

export class DrizzleQuizAdminRepository implements QuizAdminRepository {
  constructor(private readonly db: Database) {}

  async findWeekNumber(weekId: string): Promise<number | null> {
    const [row] = await this.db
      .select({ number: weeks.number })
      .from(weeks)
      .where(eq(weeks.id, weekId))
      .limit(1);
    return row?.number ?? null;
  }

  async findQuizForWeek(weekId: string): Promise<QuizSummary | null> {
    const [row] = await this.db
      .select({
        id: assessments.id,
        passThreshold: assessments.passThreshold,
        status: assessments.status,
      })
      .from(assessments)
      .where(and(eq(assessments.weekId, weekId), eq(assessments.type, 'QUIZ')))
      .limit(1);
    return row ?? null;
  }

  async createQuiz(weekId: string, title: string): Promise<QuizSummary> {
    const [row] = await this.db
      .insert(assessments)
      .values({
        type: 'QUIZ',
        title,
        weekId,
        passThreshold: DEFAULT_QUIZ_PASS_THRESHOLD,
        status: 'PUBLISHED',
      })
      .returning({
        id: assessments.id,
        passThreshold: assessments.passThreshold,
        status: assessments.status,
      });
    return row!;
  }

  async updateQuiz(quizId: string, settings: QuizSettingsInput): Promise<void> {
    if (Object.keys(settings).length === 0) return;
    await this.db.update(assessments).set(settings).where(eq(assessments.id, quizId));
  }

  async listQuestions(quizId: string) {
    const rows = await this.db
      .select({ question: questions, position: assessmentQuestions.position })
      .from(assessmentQuestions)
      .innerJoin(questions, eq(assessmentQuestions.questionId, questions.id))
      .where(and(eq(assessmentQuestions.assessmentId, quizId), eq(questions.isActive, true)))
      .orderBy(asc(assessmentQuestions.position));
    return rows.map((r) => ({ ...toQuestionRecord(r.question), position: r.position }));
  }

  async findQuestion(id: string) {
    const [row] = await this.db
      .select({ version: questions.version, weekId: questions.weekId })
      .from(questions)
      .where(and(eq(questions.id, id), eq(questions.isActive, true)))
      .limit(1);
    return row ?? null;
  }

  async addQuestion(quizId: string, weekId: string, input: QuestionInput): Promise<string> {
    return this.db.transaction(async (tx) => {
      const [created] = await tx
        .insert(questions)
        .values({ ...questionColumns(input), weekId, usage: 'QUIZ' })
        .returning({ id: questions.id });
      const [last] = await tx
        .select({ value: max(assessmentQuestions.position) })
        .from(assessmentQuestions)
        .where(eq(assessmentQuestions.assessmentId, quizId));
      await tx.insert(assessmentQuestions).values({
        assessmentId: quizId,
        questionId: created!.id,
        position: (last?.value ?? 0) + 1,
      });
      return created!.id;
    });
  }

  async updateQuestion(id: string, input: QuestionInput, version: number): Promise<void> {
    await this.db
      .update(questions)
      .set({ ...questionColumns(input), version })
      .where(eq(questions.id, id));
  }

  async removeQuestion(id: string): Promise<void> {
    await this.db.transaction(async (tx) => {
      await tx.delete(assessmentQuestions).where(eq(assessmentQuestions.questionId, id));
      await tx.update(questions).set({ isActive: false }).where(eq(questions.id, id));
    });
  }
}
