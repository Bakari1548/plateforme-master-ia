import type {
  BlockUpdateInput,
  ExerciseDto,
  ExerciseInput,
  QuizBundle,
  ResourceDto,
  ResourceInput,
} from '@mia/shared';
import { and, asc, eq, inArray, max, ne } from 'drizzle-orm';
import type { Database } from '../../infrastructure/database/client.js';
import {
  assessmentQuestions,
  assessments,
  blocks,
  courses,
  exercises,
  questions,
  resources,
  weeks,
} from '../../infrastructure/database/schema.js';
import { syncQuestions, type Tx } from '../assessments/drizzle-question-sync.js';
import { toQuestionInput } from '../assessments/question-mapping.js';
import { quizTitle } from '../assessments/evaluation-admin.service.js';
import type {
  AssessmentImportItem,
  ImportableAssessment,
  AdminBlock,
  AdminWeek,
  ContentAdminRepository,
  ImportPlanItem,
  ImportableWeek,
  NewWeek,
  WeekPatch,
} from './content-admin.repository.js';

const resourceColumns = {
  id: resources.id,
  title: resources.title,
  url: resources.url,
  type: resources.type,
  language: resources.language,
  position: resources.position,
};

const exerciseColumns = {
  id: exercises.id,
  position: exercises.position,
  statementMarkdown: exercises.statementMarkdown,
  solutionMarkdown: exercises.solutionMarkdown,
  version: exercises.version,
};

export class DrizzleContentAdminRepository implements ContentAdminRepository {
  constructor(private readonly db: Database) {}

  async findCourseId(slug: string): Promise<string | null> {
    const [row] = await this.db
      .select({ id: courses.id })
      .from(courses)
      .where(eq(courses.slug, slug))
      .limit(1);
    return row?.id ?? null;
  }

  async findBlock(id: string): Promise<AdminBlock | null> {
    const [row] = await this.db
      .select({ id: blocks.id, courseId: blocks.courseId, number: blocks.number })
      .from(blocks)
      .where(eq(blocks.id, id))
      .limit(1);
    return row ?? null;
  }

  async blockIdsByNumber(courseId: string): Promise<Map<number, string>> {
    const rows = await this.db
      .select({ id: blocks.id, number: blocks.number })
      .from(blocks)
      .where(eq(blocks.courseId, courseId));
    return new Map(rows.map((r) => [r.number, r.id]));
  }

  async updateBlock(id: string, patch: BlockUpdateInput): Promise<void> {
    if (Object.keys(patch).length === 0) return;
    await this.db.update(blocks).set(patch).where(eq(blocks.id, id));
  }

  async findWeek(id: string): Promise<AdminWeek | null> {
    const [row] = await this.db
      .select({
        id: weeks.id,
        courseId: blocks.courseId,
        blockId: weeks.blockId,
        number: weeks.number,
        version: weeks.version,
      })
      .from(weeks)
      .innerJoin(blocks, eq(weeks.blockId, blocks.id))
      .where(eq(weeks.id, id))
      .limit(1);
    return row ?? null;
  }

  async isWeekNumberTaken(
    courseId: string,
    number: number,
    exceptWeekId?: string,
  ): Promise<boolean> {
    const [row] = await this.db
      .select({ id: weeks.id })
      .from(weeks)
      .innerJoin(blocks, eq(weeks.blockId, blocks.id))
      .where(
        and(
          eq(blocks.courseId, courseId),
          eq(weeks.number, number),
          exceptWeekId ? ne(weeks.id, exceptWeekId) : undefined,
        ),
      )
      .limit(1);
    return Boolean(row);
  }

  async createWeek(week: NewWeek): Promise<string> {
    const [row] = await this.db.insert(weeks).values(week).returning({ id: weeks.id });
    if (!row) throw new Error('Création de la semaine impossible.');
    return row.id;
  }

  async updateWeek(id: string, patch: WeekPatch): Promise<void> {
    if (Object.keys(patch).length === 0) return;
    await this.db.update(weeks).set(patch).where(eq(weeks.id, id));
  }

  async deleteWeek(id: string): Promise<void> {
    await this.db.delete(weeks).where(eq(weeks.id, id));
  }

  async findResourceWeekId(resourceId: string): Promise<string | null> {
    const [row] = await this.db
      .select({ weekId: resources.weekId })
      .from(resources)
      .where(eq(resources.id, resourceId))
      .limit(1);
    return row?.weekId ?? null;
  }

  async createResource(weekId: string, input: ResourceInput): Promise<ResourceDto> {
    const position = await this.nextPosition(this.db, 'resources', weekId);
    const [row] = await this.db
      .insert(resources)
      .values({ ...input, weekId, position })
      .returning(resourceColumns);
    return row!;
  }

  async updateResource(id: string, input: ResourceInput): Promise<ResourceDto> {
    const [row] = await this.db
      .update(resources)
      .set(input)
      .where(eq(resources.id, id))
      .returning(resourceColumns);
    return row!;
  }

  async deleteResource(id: string): Promise<void> {
    await this.db.delete(resources).where(eq(resources.id, id));
  }

  async findExercise(id: string): Promise<{ weekId: string; version: number } | null> {
    const [row] = await this.db
      .select({ weekId: exercises.weekId, version: exercises.version })
      .from(exercises)
      .where(eq(exercises.id, id))
      .limit(1);
    return row ?? null;
  }

  async createExercise(weekId: string, input: ExerciseInput): Promise<ExerciseDto> {
    const position = await this.nextPosition(this.db, 'exercises', weekId);
    const [row] = await this.db
      .insert(exercises)
      .values({ ...input, weekId, position })
      .returning(exerciseColumns);
    return row!;
  }

  async updateExercise(id: string, input: ExerciseInput, version: number): Promise<ExerciseDto> {
    const [row] = await this.db
      .update(exercises)
      .set({ ...input, version })
      .where(eq(exercises.id, id))
      .returning(exerciseColumns);
    return row!;
  }

  async deleteExercise(id: string): Promise<void> {
    await this.db.delete(exercises).where(eq(exercises.id, id));
  }

  async findWeeksForImport(
    courseId: string,
    numbers: number[],
  ): Promise<Map<number, ImportableWeek>> {
    if (numbers.length === 0) return new Map();
    const weekRows = await this.db
      .select({
        id: weeks.id,
        blockId: weeks.blockId,
        number: weeks.number,
        title: weeks.title,
        objective: weeks.objective,
        estimatedHours: weeks.estimatedHours,
        lessonMarkdown: weeks.lessonMarkdown,
        labMarkdown: weeks.labMarkdown,
        version: weeks.version,
      })
      .from(weeks)
      .innerJoin(blocks, eq(weeks.blockId, blocks.id))
      .where(and(eq(blocks.courseId, courseId), inArray(weeks.number, numbers)));
    if (weekRows.length === 0) return new Map();

    const ids = weekRows.map((w) => w.id);
    const [resourceRows, exerciseRows] = await Promise.all([
      this.db
        .select()
        .from(resources)
        .where(inArray(resources.weekId, ids))
        .orderBy(asc(resources.position)),
      this.db
        .select()
        .from(exercises)
        .where(inArray(exercises.weekId, ids))
        .orderBy(asc(exercises.position)),
    ]);

    const quizzes = await this.loadQuizzes(ids);
    const result = new Map<number, ImportableWeek>();
    for (const week of weekRows) {
      result.set(week.number, {
        ...week,
        quiz: quizzes.get(week.id) ?? null,
        // Même ordre de clés que le schéma d'import, pour une comparaison fiable.
        resources: resourceRows
          .filter((r) => r.weekId === week.id)
          .map((r) => ({ title: r.title, url: r.url, type: r.type, language: r.language })),
        exercises: exerciseRows
          .filter((e) => e.weekId === week.id)
          .map((e) => ({
            statementMarkdown: e.statementMarkdown,
            solutionMarkdown: e.solutionMarkdown,
          })),
      });
    }
    return result;
  }

  async weekBlockNumbers(courseId: string): Promise<Map<number, number>> {
    const rows = await this.db
      .select({ week: weeks.number, block: blocks.number })
      .from(weeks)
      .innerJoin(blocks, eq(weeks.blockId, blocks.id))
      .where(eq(blocks.courseId, courseId));
    return new Map(rows.map((r) => [r.week, r.block]));
  }

  async findAssessmentsForImport(courseId: string) {
    const rows = await this.db
      .select({
        id: assessments.id,
        type: assessments.type,
        blockNumber: blocks.number,
        passThreshold: assessments.passThreshold,
        durationMinutes: assessments.durationMinutes,
        retryDelayHours: assessments.retryDelayHours,
        drawRules: assessments.drawRules,
      })
      .from(assessments)
      .innerJoin(blocks, eq(assessments.blockId, blocks.id))
      .where(and(eq(blocks.courseId, courseId), inArray(assessments.type, ['DIAGNOSTIC', 'EXAM'])));
    let diagnostic: ImportableAssessment | null = null;
    const exams = new Map<number, ImportableAssessment>();
    for (const row of rows) {
      const list = await this.db
        .select({ question: questions, weekNumber: weeks.number })
        .from(assessmentQuestions)
        .innerJoin(questions, eq(assessmentQuestions.questionId, questions.id))
        .leftJoin(weeks, eq(questions.weekId, weeks.id))
        .where(and(eq(assessmentQuestions.assessmentId, row.id), eq(questions.isActive, true)))
        .orderBy(asc(assessmentQuestions.position));
      const current: ImportableAssessment = {
        passThreshold: row.passThreshold,
        durationMinutes: row.durationMinutes,
        retryDelayHours: row.retryDelayHours,
        drawRules: row.drawRules ?? null,
        questions: list.map((r) =>
          toQuestionInput(r.question, row.type === 'EXAM' ? r.weekNumber : undefined),
        ),
      };
      if (row.type === 'DIAGNOSTIC') diagnostic = current;
      else exams.set(row.blockNumber, current);
    }
    return { diagnostic, exams };
  }

  async applyImport(
    plan: ImportPlanItem[],
    assessmentItems: AssessmentImportItem[],
  ): Promise<void> {
    await this.db.transaction(async (tx) => {
      for (const item of plan) {
        let weekId: string;
        if (item.action === 'CREATE') {
          const [row] = await tx.insert(weeks).values(item.data).returning({ id: weeks.id });
          weekId = row!.id;
        } else {
          weekId = item.weekId!;
          // Une semaine existante garde son statut (publiée ou brouillon).
          const { status: _status, ...withoutStatus } = item.data;
          await tx.update(weeks).set(withoutStatus).where(eq(weeks.id, weekId));
          await tx.delete(resources).where(eq(resources.weekId, weekId));
          await tx.delete(exercises).where(eq(exercises.weekId, weekId));
        }
        if (item.resources.length > 0) {
          await tx
            .insert(resources)
            .values(item.resources.map((r, i) => ({ ...r, weekId, position: i + 1 })));
        }
        if (item.exercises.length > 0) {
          await tx
            .insert(exercises)
            .values(item.exercises.map((e, i) => ({ ...e, weekId, position: i + 1 })));
        }
        if (item.quiz) await syncQuiz(tx, weekId, item.data.number, item.quiz);
      }
      // Après les semaines : une question d'examen peut citer une semaine créée par ce même import.
      for (const item of assessmentItems) await syncBlockAssessment(tx, item);
    });
  }

  /** Quiz actuels des semaines (questions actives dans l'ordre), pour la comparaison à l'import. */
  private async loadQuizzes(weekIds: string[]): Promise<Map<string, QuizBundle>> {
    const quizRows = await this.db
      .select({
        id: assessments.id,
        weekId: assessments.weekId,
        passThreshold: assessments.passThreshold,
      })
      .from(assessments)
      .where(and(inArray(assessments.weekId, weekIds), eq(assessments.type, 'QUIZ')));
    const result = new Map<string, QuizBundle>();
    for (const quiz of quizRows) {
      const rows = await this.db
        .select({ question: questions })
        .from(assessmentQuestions)
        .innerJoin(questions, eq(assessmentQuestions.questionId, questions.id))
        .where(and(eq(assessmentQuestions.assessmentId, quiz.id), eq(questions.isActive, true)))
        .orderBy(asc(assessmentQuestions.position));
      result.set(quiz.weekId!, {
        passThreshold: quiz.passThreshold,
        questions: rows.map((r) => toQuestionInput(r.question)),
      });
    }
    return result;
  }

  private async nextPosition(
    db: Database | Tx,
    table: 'resources' | 'exercises',
    weekId: string,
  ): Promise<number> {
    const target = table === 'resources' ? resources : exercises;
    const [row] = await db
      .select({ value: max(target.position) })
      .from(target)
      .where(eq(target.weekId, weekId));
    return (row?.value ?? 0) + 1;
  }
}

/** Synchronise le quiz d'une semaine avec le fichier (créé publié : sa semaine décide de la visibilité). */
async function syncQuiz(
  tx: Tx,
  weekId: string,
  weekNumber: number,
  quiz: QuizBundle,
): Promise<void> {
  let [assessment] = await tx
    .select({ id: assessments.id })
    .from(assessments)
    .where(and(eq(assessments.weekId, weekId), eq(assessments.type, 'QUIZ')))
    .limit(1);
  if (!assessment) {
    [assessment] = await tx
      .insert(assessments)
      .values({
        type: 'QUIZ',
        title: quizTitle(weekNumber),
        weekId,
        passThreshold: quiz.passThreshold,
        status: 'PUBLISHED',
      })
      .returning({ id: assessments.id });
  } else {
    await tx
      .update(assessments)
      .set({ passThreshold: quiz.passThreshold })
      .where(eq(assessments.id, assessment.id));
  }
  await syncQuestions(
    tx,
    assessment!.id,
    'QUIZ',
    quiz.questions.map((input) => ({ input, weekId })),
  );
}

/**
 * Synchronise le diagnostic ou l'examen d'un bloc. Une nouvelle évaluation arrive en brouillon,
 * à relire puis publier ; une évaluation existante garde son statut.
 */
async function syncBlockAssessment(tx: Tx, item: AssessmentImportItem): Promise<void> {
  const settings = {
    passThreshold: item.passThreshold,
    durationMinutes: item.durationMinutes,
    retryDelayHours: item.retryDelayHours,
    drawRules: item.drawRules,
  };
  let [assessment] = await tx
    .select({ id: assessments.id })
    .from(assessments)
    .where(and(eq(assessments.blockId, item.blockId), eq(assessments.type, item.type)))
    .limit(1);
  if (!assessment) {
    [assessment] = await tx
      .insert(assessments)
      .values({
        ...settings,
        type: item.type,
        title: item.title,
        blockId: item.blockId,
        status: 'DRAFT',
      })
      .returning({ id: assessments.id });
  } else {
    await tx.update(assessments).set(settings).where(eq(assessments.id, assessment.id));
  }

  const blockWeeks = await tx
    .select({ id: weeks.id, number: weeks.number })
    .from(weeks)
    .where(eq(weeks.blockId, item.blockId));
  const weekIds = new Map(blockWeeks.map((w) => [w.number, w.id]));
  await syncQuestions(
    tx,
    assessment!.id,
    item.type,
    item.questions.map((input) => ({
      input,
      weekId: input.weekNumber ? (weekIds.get(input.weekNumber) ?? null) : null,
    })),
  );
}
