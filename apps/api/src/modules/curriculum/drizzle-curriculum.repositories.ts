import { and, asc, desc, eq, inArray, isNotNull } from 'drizzle-orm';
import type { Database } from '../../infrastructure/database/client.js';
import {
  assessments,
  attempts,
  blockUnlocks,
  projects,
  submissions,
  blocks,
  courses,
  enrollments,
  exercises,
  lessonProgress,
  lessons,
  resources,
  weekProgress,
  weeks,
} from '../../infrastructure/database/schema.js';
import type {
  CourseReadRepository,
  EnrollmentRepository,
  LearnerProgressReader,
} from './curriculum.repositories.js';
import type {
  BlockRecord,
  BlockRef,
  CourseRecord,
  EvaluationState,
  WeekDetailRecord,
  WeekProgressRecord,
  WeekRef,
} from './curriculum.types.js';

export class DrizzleCourseReadRepository implements CourseReadRepository {
  constructor(private readonly db: Database) {}

  async findCourse(slug: string): Promise<CourseRecord | null> {
    const [row] = await this.db
      .select({
        id: courses.id,
        slug: courses.slug,
        title: courses.title,
        description: courses.description,
      })
      .from(courses)
      .where(eq(courses.slug, slug))
      .limit(1);
    return row ?? null;
  }

  async listBlocksWithWeeks(courseId: string): Promise<BlockRecord[]> {
    const rows = await this.db
      .select({
        block: {
          id: blocks.id,
          number: blocks.number,
          title: blocks.title,
          objective: blocks.objective,
          hasProject: blocks.hasProject,
          status: blocks.status,
        },
        week: {
          id: weeks.id,
          number: weeks.number,
          title: weeks.title,
          estimatedHours: weeks.estimatedHours,
          status: weeks.status,
        },
      })
      .from(blocks)
      .leftJoin(weeks, eq(weeks.blockId, blocks.id))
      .where(eq(blocks.courseId, courseId))
      .orderBy(asc(blocks.number), asc(weeks.number));

    const evaluations = await this.db
      .select({ blockId: assessments.blockId, type: assessments.type })
      .from(assessments)
      .innerJoin(blocks, eq(assessments.blockId, blocks.id))
      .where(and(eq(blocks.courseId, courseId), eq(assessments.status, 'PUBLISHED')));
    const has = (blockId: string, type: 'EXAM' | 'DIAGNOSTIC') =>
      evaluations.some((e) => e.blockId === blockId && e.type === type);
    const publishedProjects = await this.db
      .select({ id: projects.id, title: projects.title, blockId: projects.blockId })
      .from(projects)
      .innerJoin(blocks, eq(projects.blockId, blocks.id))
      .where(and(eq(blocks.courseId, courseId), eq(projects.status, 'PUBLISHED')));
    const projectOf = (blockId: string) => {
      const found = publishedProjects.find((p) => p.blockId === blockId);
      return found ? { id: found.id, title: found.title } : null;
    };

    const byId = new Map<string, BlockRecord>();
    for (const { block, week } of rows) {
      const record = byId.get(block.id) ?? {
        ...block,
        hasExam: has(block.id, 'EXAM'),
        hasDiagnostic: has(block.id, 'DIAGNOSTIC'),
        project: projectOf(block.id),
        weeks: [],
      };
      if (week) record.weeks.push(week);
      byId.set(block.id, record);
    }
    return [...byId.values()];
  }

  async findWeekByNumber(courseId: string, number: number): Promise<WeekDetailRecord | null> {
    const [row] = await this.db
      .select({
        week: weeks,
        block: { id: blocks.id, number: blocks.number, title: blocks.title, status: blocks.status },
      })
      .from(weeks)
      .innerJoin(blocks, eq(weeks.blockId, blocks.id))
      .where(and(eq(blocks.courseId, courseId), eq(weeks.number, number)))
      .limit(1);
    if (!row) return null;

    const [resourceRows, exerciseRows, lessonRows] = await Promise.all([
      this.db
        .select({
          id: resources.id,
          title: resources.title,
          url: resources.url,
          type: resources.type,
          language: resources.language,
          position: resources.position,
        })
        .from(resources)
        .where(eq(resources.weekId, row.week.id))
        .orderBy(asc(resources.position)),
      this.db
        .select({
          id: exercises.id,
          lessonId: exercises.lessonId,
          position: exercises.position,
          statementMarkdown: exercises.statementMarkdown,
          solutionMarkdown: exercises.solutionMarkdown,
          version: exercises.version,
        })
        .from(exercises)
        .where(eq(exercises.weekId, row.week.id))
        .orderBy(asc(exercises.position)),
      this.db
        .select({
          id: lessons.id,
          position: lessons.position,
          title: lessons.title,
          estimatedMinutes: lessons.estimatedMinutes,
          contentMarkdown: lessons.contentMarkdown,
          audio: lessons.audio,
          video: lessons.video,
          version: lessons.version,
        })
        .from(lessons)
        .where(eq(lessons.weekId, row.week.id))
        .orderBy(asc(lessons.position)),
    ]);

    const { week } = row;
    return {
      id: week.id,
      number: week.number,
      title: week.title,
      objective: week.objective,
      estimatedHours: week.estimatedHours,
      lessons: lessonRows,
      labMarkdown: week.labMarkdown,
      version: week.version,
      status: week.status,
      updatedAt: week.updatedAt,
      block: row.block,
      resources: resourceRows,
      exercises: exerciseRows,
    };
  }

  async findWeekRefById(weekId: string): Promise<WeekRef | null> {
    const [row] = await this.db
      .select({
        id: weeks.id,
        number: weeks.number,
        status: weeks.status,
        courseId: blocks.courseId,
        block: { id: blocks.id, number: blocks.number, status: blocks.status },
      })
      .from(weeks)
      .innerJoin(blocks, eq(weeks.blockId, blocks.id))
      .where(eq(weeks.id, weekId))
      .limit(1);
    return row ?? null;
  }

  async findBlockRef(blockId: string): Promise<BlockRef | null> {
    const [row] = await this.db
      .select(blockRefColumns)
      .from(blocks)
      .where(eq(blocks.id, blockId))
      .limit(1);
    return row ?? null;
  }

  async findBlockByNumber(courseId: string, number: number): Promise<BlockRef | null> {
    const [row] = await this.db
      .select(blockRefColumns)
      .from(blocks)
      .where(and(eq(blocks.courseId, courseId), eq(blocks.number, number)))
      .limit(1);
    return row ?? null;
  }

  async hasPublishedQuiz(weekId: string): Promise<boolean> {
    const [row] = await this.db
      .select({ id: assessments.id })
      .from(assessments)
      .where(
        and(
          eq(assessments.weekId, weekId),
          eq(assessments.type, 'QUIZ'),
          eq(assessments.status, 'PUBLISHED'),
        ),
      )
      .limit(1);
    return Boolean(row);
  }
}

const blockRefColumns = {
  id: blocks.id,
  number: blocks.number,
  status: blocks.status,
  hasProject: blocks.hasProject,
  courseId: blocks.courseId,
};

export class DrizzleLearnerProgressReader implements LearnerProgressReader {
  constructor(private readonly db: Database) {}

  async unlockedBlockIds(userId: string, courseId: string): Promise<Set<string>> {
    const rows = await this.db
      .select({ blockId: blockUnlocks.blockId })
      .from(blockUnlocks)
      .innerJoin(blocks, eq(blockUnlocks.blockId, blocks.id))
      .where(and(eq(blockUnlocks.userId, userId), eq(blocks.courseId, courseId)));
    return new Set(rows.map((r) => r.blockId));
  }

  async completedWeekIds(userId: string, courseId: string): Promise<Set<string>> {
    const rows = await this.db
      .select({ weekId: weekProgress.weekId })
      .from(weekProgress)
      .innerJoin(weeks, eq(weekProgress.weekId, weeks.id))
      .innerJoin(blocks, eq(weeks.blockId, blocks.id))
      .where(
        and(
          eq(weekProgress.userId, userId),
          eq(blocks.courseId, courseId),
          isNotNull(weekProgress.completedAt),
        ),
      );
    return new Set(rows.map((r) => r.weekId));
  }

  async weekProgress(userId: string, weekId: string): Promise<WeekProgressRecord | null> {
    const [row] = await this.db
      .select({
        labDone: weekProgress.labDone,
        quizPassed: weekProgress.quizPassed,
        bestQuizScore: weekProgress.bestQuizScore,
        completedAt: weekProgress.completedAt,
      })
      .from(weekProgress)
      .where(and(eq(weekProgress.userId, userId), eq(weekProgress.weekId, weekId)))
      .limit(1);
    return row ?? null;
  }

  async completedLessonIds(userId: string, weekId: string): Promise<Set<string>> {
    const rows = await this.db
      .select({ lessonId: lessonProgress.lessonId })
      .from(lessonProgress)
      .innerJoin(lessons, eq(lessons.id, lessonProgress.lessonId))
      .where(and(eq(lessonProgress.userId, userId), eq(lessons.weekId, weekId)));
    return new Set(rows.map((r) => r.lessonId));
  }

  async evaluationState(userId: string, courseId: string): Promise<EvaluationState> {
    const rows = await this.db
      .selectDistinct({
        type: assessments.type,
        blockId: assessments.blockId,
        passed: attempts.passed,
      })
      .from(attempts)
      .innerJoin(assessments, eq(attempts.assessmentId, assessments.id))
      .innerJoin(blocks, eq(assessments.blockId, blocks.id))
      .where(
        and(
          eq(attempts.userId, userId),
          eq(blocks.courseId, courseId),
          isNotNull(attempts.submittedAt),
          inArray(assessments.type, ['DIAGNOSTIC', 'EXAM']),
        ),
      );
    const latest = await this.db
      .selectDistinctOn([submissions.projectId], {
        projectId: submissions.projectId,
        status: submissions.status,
      })
      .from(submissions)
      .innerJoin(projects, eq(submissions.projectId, projects.id))
      .innerJoin(blocks, eq(projects.blockId, blocks.id))
      .where(and(eq(submissions.userId, userId), eq(blocks.courseId, courseId)))
      .orderBy(submissions.projectId, desc(submissions.version));
    return {
      submissionStatusByProject: new Map(latest.map((r) => [r.projectId, r.status])),
      diagnosticDone: rows.some((r) => r.type === 'DIAGNOSTIC'),
      passedExamBlockIds: new Set(
        rows.filter((r) => r.type === 'EXAM' && r.passed).map((r) => r.blockId!),
      ),
    };
  }
}

export class DrizzleEnrollmentRepository implements EnrollmentRepository {
  constructor(private readonly db: Database) {}

  async enroll(userId: string, courseSlug: string, firstBlockNumber: number): Promise<void> {
    await this.db.transaction(async (tx) => {
      const [course] = await tx
        .select({ id: courses.id })
        .from(courses)
        .where(eq(courses.slug, courseSlug))
        .limit(1);
      if (!course) throw new Error(`Formation « ${courseSlug} » introuvable.`);

      await tx.insert(enrollments).values({ userId, courseId: course.id }).onConflictDoNothing();

      const [firstBlock] = await tx
        .select({ id: blocks.id })
        .from(blocks)
        .where(and(eq(blocks.courseId, course.id), eq(blocks.number, firstBlockNumber)))
        .limit(1);
      if (firstBlock) {
        await tx
          .insert(blockUnlocks)
          .values({ userId, blockId: firstBlock.id, reason: 'AUTOMATIC' })
          .onConflictDoNothing();
      }
    });
  }
}
