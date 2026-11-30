import type { AssessmentSettingsInput, AssessmentType, QuestionInput } from '@mia/shared';
import { and, asc, eq, max } from 'drizzle-orm';
import { alias } from 'drizzle-orm/pg-core';
import { FIRST_BLOCK_NUMBER } from '../../config/constants.js';
import type { Database } from '../../infrastructure/database/client.js';
import {
  assessmentQuestions,
  assessments,
  blocks,
  courses,
  questions,
  weeks,
} from '../../infrastructure/database/schema.js';
import { toQuestionRecord } from './drizzle-assessments.repositories.js';
import type {
  AssessmentSummary,
  EvaluationAdminRepository,
  EvaluationTarget,
  NewAssessment,
  TargetContext,
} from './evaluation-admin.service.js';
import { questionColumns } from './question-mapping.js';

const summaryColumns = {
  id: assessments.id,
  type: assessments.type,
  title: assessments.title,
  weekId: assessments.weekId,
  blockId: assessments.blockId,
  passThreshold: assessments.passThreshold,
  status: assessments.status,
  durationMinutes: assessments.durationMinutes,
  retryDelayHours: assessments.retryDelayHours,
  drawRules: assessments.drawRules,
};

const questionWeeks = alias(weeks, 'question_weeks');

export class DrizzleEvaluationAdminRepository implements EvaluationAdminRepository {
  constructor(
    private readonly db: Database,
    private readonly courseSlug: string,
  ) {}

  async resolveTarget(target: EvaluationTarget): Promise<TargetContext | null> {
    if (target.kind === 'WEEK_QUIZ') {
      const [week] = await this.db
        .select({ id: weeks.id, number: weeks.number })
        .from(weeks)
        .where(eq(weeks.id, target.weekId))
        .limit(1);
      return week
        ? {
            type: 'QUIZ',
            weekId: week.id,
            weekNumber: week.number,
            blockId: null,
            blockNumber: null,
          }
        : null;
    }
    const [block] =
      target.kind === 'BLOCK_EXAM'
        ? await this.db
            .select({ id: blocks.id, number: blocks.number })
            .from(blocks)
            .where(eq(blocks.id, target.blockId))
            .limit(1)
        : await this.db
            .select({ id: blocks.id, number: blocks.number })
            .from(blocks)
            .innerJoin(courses, eq(blocks.courseId, courses.id))
            .where(and(eq(courses.slug, this.courseSlug), eq(blocks.number, FIRST_BLOCK_NUMBER)))
            .limit(1);
    if (!block) return null;
    return {
      type: target.kind === 'BLOCK_EXAM' ? 'EXAM' : 'DIAGNOSTIC',
      weekId: null,
      weekNumber: null,
      blockId: block.id,
      blockNumber: block.number,
    };
  }

  async findAssessment(context: TargetContext): Promise<AssessmentSummary | null> {
    const where =
      context.type === 'QUIZ'
        ? and(eq(assessments.weekId, context.weekId!), eq(assessments.type, 'QUIZ'))
        : and(eq(assessments.blockId, context.blockId!), eq(assessments.type, context.type));
    const [row] = await this.db.select(summaryColumns).from(assessments).where(where).limit(1);
    return row ? normalize(row) : null;
  }

  async findAssessmentById(id: string): Promise<AssessmentSummary | null> {
    const [row] = await this.db
      .select(summaryColumns)
      .from(assessments)
      .where(eq(assessments.id, id))
      .limit(1);
    return row ? normalize(row) : null;
  }

  async createAssessment(values: NewAssessment): Promise<AssessmentSummary> {
    const [row] = await this.db.insert(assessments).values(values).returning(summaryColumns);
    return normalize(row!);
  }

  async updateAssessment(id: string, settings: AssessmentSettingsInput): Promise<void> {
    if (Object.keys(settings).length === 0) return;
    await this.db.update(assessments).set(settings).where(eq(assessments.id, id));
  }

  async listQuestions(assessmentId: string) {
    const rows = await this.db
      .select({
        question: questions,
        position: assessmentQuestions.position,
        weekNumber: questionWeeks.number,
        weekTitle: questionWeeks.title,
      })
      .from(assessmentQuestions)
      .innerJoin(questions, eq(assessmentQuestions.questionId, questions.id))
      .leftJoin(questionWeeks, eq(questions.weekId, questionWeeks.id))
      .where(and(eq(assessmentQuestions.assessmentId, assessmentId), eq(questions.isActive, true)))
      .orderBy(asc(assessmentQuestions.position));
    return rows.map((r) => ({
      ...toQuestionRecord(r.question, { number: r.weekNumber, title: r.weekTitle }),
      position: r.position,
    }));
  }

  async findQuestion(id: string) {
    const [row] = await this.db
      .select({ version: questions.version, assessmentId: assessmentQuestions.assessmentId })
      .from(questions)
      .innerJoin(assessmentQuestions, eq(assessmentQuestions.questionId, questions.id))
      .where(and(eq(questions.id, id), eq(questions.isActive, true)))
      .limit(1);
    return row ?? null;
  }

  async findWeekInBlock(blockId: string, weekNumber: number): Promise<string | null> {
    const [row] = await this.db
      .select({ id: weeks.id })
      .from(weeks)
      .where(and(eq(weeks.blockId, blockId), eq(weeks.number, weekNumber)))
      .limit(1);
    return row?.id ?? null;
  }

  async addQuestion(
    assessmentId: string,
    usage: AssessmentType,
    weekId: string | null,
    input: QuestionInput,
  ): Promise<string> {
    return this.db.transaction(async (tx) => {
      const [created] = await tx
        .insert(questions)
        .values({ ...questionColumns(input), weekId, usage })
        .returning({ id: questions.id });
      const [last] = await tx
        .select({ value: max(assessmentQuestions.position) })
        .from(assessmentQuestions)
        .where(eq(assessmentQuestions.assessmentId, assessmentId));
      await tx.insert(assessmentQuestions).values({
        assessmentId,
        questionId: created!.id,
        position: (last?.value ?? 0) + 1,
      });
      return created!.id;
    });
  }

  async updateQuestion(
    id: string,
    input: QuestionInput,
    version: number,
    weekId: string | null,
  ): Promise<void> {
    await this.db
      .update(questions)
      .set({ ...questionColumns(input), version, weekId })
      .where(eq(questions.id, id));
  }

  async removeQuestion(id: string): Promise<void> {
    await this.db.transaction(async (tx) => {
      await tx.delete(assessmentQuestions).where(eq(assessmentQuestions.questionId, id));
      await tx.update(questions).set({ isActive: false }).where(eq(questions.id, id));
    });
  }
}

function normalize(
  row: Omit<AssessmentSummary, 'drawRules'> & { drawRules: unknown },
): AssessmentSummary {
  return { ...row, drawRules: (row.drawRules as AssessmentSummary['drawRules']) ?? null };
}
