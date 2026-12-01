import type {
  CriterionInput,
  HistoryEntry,
  ProjectInput,
  ReviewMode,
  ReviewerQueueItem,
  SubmissionInput,
  SubmissionStatus,
} from '@mia/shared';
import { and, asc, count, desc, eq, inArray, ne } from 'drizzle-orm';
import type { Database } from '../../infrastructure/database/client.js';
import { isUniqueViolation } from '../../infrastructure/database/errors.js';
import {
  blocks,
  courses,
  projects,
  reviewScores,
  reviews,
  rubricCriteria,
  storedFiles,
  submissions,
  userRoles,
  users,
} from '../../infrastructure/database/schema.js';
import { ConflictError } from '../../shared/errors.js';
import type {
  ProjectAdminRepository,
  ProjectReadRepository,
  ReviewerDirectory,
  SubmissionRepository,
} from './projects.repositories.js';
import type { HistorySource } from '../assessments/history.service.js';
import type { NewReview, ProjectRecord, ReviewRecord, SubmissionRecord } from './projects.types.js';

async function loadProject(db: Database, where: ReturnType<typeof eq>) {
  const [row] = await db
    .select({
      project: projects,
      blockNumber: blocks.number,
      blockTitle: blocks.title,
      courseId: blocks.courseId,
    })
    .from(projects)
    .innerJoin(blocks, eq(projects.blockId, blocks.id))
    .where(where)
    .limit(1);
  if (!row) return null;
  const criteria = await db
    .select()
    .from(rubricCriteria)
    .where(eq(rubricCriteria.projectId, row.project.id))
    .orderBy(asc(rubricCriteria.position));
  const [{ value: submissionCount } = { value: 0 }] = await db
    .select({ value: count() })
    .from(submissions)
    .where(eq(submissions.projectId, row.project.id));
  const record: ProjectRecord & { submissionCount: number } = {
    id: row.project.id,
    blockId: row.project.blockId,
    blockNumber: row.blockNumber,
    blockTitle: row.blockTitle,
    courseId: row.courseId,
    title: row.project.title,
    statementMarkdown: row.project.statementMarkdown,
    deliverablesMarkdown: row.project.deliverables,
    passScore: row.project.passScore,
    status: row.project.status,
    criteria: criteria.map((c) => ({
      id: c.id,
      label: c.label,
      description: c.description,
      maxPoints: c.maxPoints,
      required: c.required,
      position: c.position,
    })),
    submissionCount,
  };
  return record;
}

export class DrizzleProjectReadRepository implements ProjectReadRepository {
  constructor(private readonly db: Database) {}

  findProject(id: string): Promise<ProjectRecord | null> {
    return loadProject(this.db, eq(projects.id, id));
  }

  async reviewMode(courseId: string): Promise<ReviewMode> {
    const [row] = await this.db
      .select({ mode: courses.reviewMode })
      .from(courses)
      .where(eq(courses.id, courseId))
      .limit(1);
    return row?.mode ?? 'SOLO';
  }
}

export class DrizzleSubmissionRepository
  implements SubmissionRepository, ReviewerDirectory, HistorySource
{
  constructor(private readonly db: Database) {}

  async find(id: string): Promise<SubmissionRecord | null> {
    const [record] = await this.load(eq(submissions.id, id));
    return record ?? null;
  }

  listForUser(projectId: string, userId: string): Promise<SubmissionRecord[]> {
    return this.load(and(eq(submissions.projectId, projectId), eq(submissions.userId, userId))!);
  }

  async create(
    projectId: string,
    userId: string,
    version: number,
    input: SubmissionInput,
  ): Promise<string> {
    try {
      const [row] = await this.db
        .insert(submissions)
        .values({
          projectId,
          userId,
          version,
          githubUrl: input.githubUrl,
          demoUrl: input.demoUrl ?? null,
        })
        .returning({ id: submissions.id });
      return row!.id;
    } catch (error) {
      if (isUniqueViolation(error)) throw new ConflictError('Cette version existe déjà.');
      throw error;
    }
  }

  async update(id: string, input: SubmissionInput): Promise<void> {
    await this.db
      .update(submissions)
      .set({ githubUrl: input.githubUrl, demoUrl: input.demoUrl ?? null })
      .where(eq(submissions.id, id));
  }

  async setReport(id: string, fileKey: string | null): Promise<void> {
    await this.db.update(submissions).set({ reportFileKey: fileKey }).where(eq(submissions.id, id));
  }

  async transition(
    id: string,
    from: SubmissionStatus[],
    to: SubmissionStatus,
    submittedAt?: Date,
  ): Promise<boolean> {
    const updated = await this.db
      .update(submissions)
      .set({ status: to, ...(submittedAt ? { submittedAt } : {}) })
      .where(and(eq(submissions.id, id), inArray(submissions.status, from)))
      .returning({ id: submissions.id });
    return updated.length > 0;
  }

  async saveSelfReview(review: NewReview): Promise<void> {
    await this.db.transaction(async (tx) => {
      await tx
        .delete(reviews)
        .where(and(eq(reviews.submissionId, review.submissionId), eq(reviews.type, 'SELF')));
      await insertReview(tx, review);
    });
  }

  async addReview(review: NewReview): Promise<void> {
    await this.db.transaction((tx) => insertReview(tx, review));
  }

  async queue(excludeUserId: string | null): Promise<ReviewerQueueItem[]> {
    const rows = await this.db
      .select({
        submissionId: submissions.id,
        projectTitle: projects.title,
        blockNumber: blocks.number,
        learnerName: users.name,
        version: submissions.version,
        status: submissions.status,
        submittedAt: submissions.submittedAt,
      })
      .from(submissions)
      .innerJoin(projects, eq(submissions.projectId, projects.id))
      .innerJoin(blocks, eq(projects.blockId, blocks.id))
      .innerJoin(users, eq(submissions.userId, users.id))
      .where(
        and(
          inArray(submissions.status, ['SUBMITTED', 'IN_REVIEW']),
          excludeUserId ? ne(submissions.userId, excludeUserId) : undefined,
        ),
      )
      .orderBy(asc(submissions.submittedAt));
    return rows.map((r) => ({ ...r, submittedAt: r.submittedAt?.toISOString() ?? null }));
  }

  async reviewers(): Promise<{ id: string; name: string; email: string }[]> {
    return this.db
      .selectDistinct({ id: users.id, name: users.name, email: users.email })
      .from(users)
      .innerJoin(userRoles, eq(userRoles.userId, users.id))
      .where(and(inArray(userRoles.role, ['REVIEWER', 'ADMIN']), eq(users.status, 'ACTIVE')));
  }

  /** Versions évaluées (validées ou à corriger) : note et date de la décision. */
  async history(userId: string, limit: number): Promise<HistoryEntry[]> {
    const rows = await this.db
      .select({
        id: submissions.id,
        projectId: submissions.projectId,
        title: projects.title,
        version: submissions.version,
        status: submissions.status,
        submittedAt: submissions.submittedAt,
      })
      .from(submissions)
      .innerJoin(projects, eq(submissions.projectId, projects.id))
      .where(
        and(
          eq(submissions.userId, userId),
          inArray(submissions.status, ['VALIDATED', 'CHANGES_REQUESTED']),
        ),
      )
      .orderBy(desc(submissions.submittedAt))
      .limit(limit);
    if (rows.length === 0) return [];
    const decisive = await this.db
      .select({
        submissionId: reviews.submissionId,
        type: reviews.type,
        score: reviews.totalScore,
        at: reviews.createdAt,
      })
      .from(reviews)
      .where(
        inArray(
          reviews.submissionId,
          rows.map((r) => r.id),
        ),
      )
      .orderBy(asc(reviews.createdAt));
    return rows.map((r) => {
      const mine = decisive.filter((d) => d.submissionId === r.id);
      // La correction d'un correcteur l'emporte sur l'auto-évaluation (mode solo).
      const review = mine.filter((d) => d.type === 'REVIEWER').at(-1) ?? mine.at(-1);
      return {
        attemptId: r.id,
        title: `${r.title} · version ${r.version}`,
        type: 'PROJECT' as const,
        href: `/projets/${r.projectId}`,
        weekNumber: null,
        scorePercent: review?.score ?? 0,
        passed: r.status === 'VALIDATED',
        submittedAt: (review?.type === 'REVIEWER' ? review.at : r.submittedAt)!.toISOString(),
      };
    });
  }

  private async load(where: ReturnType<typeof eq>): Promise<SubmissionRecord[]> {
    const rows = await this.db
      .select({
        submission: submissions,
        userName: users.name,
        userEmail: users.email,
        fileName: storedFiles.fileName,
        fileSize: storedFiles.size,
      })
      .from(submissions)
      .innerJoin(users, eq(submissions.userId, users.id))
      .leftJoin(storedFiles, eq(storedFiles.key, submissions.reportFileKey))
      .where(where)
      .orderBy(desc(submissions.version));
    if (rows.length === 0) return [];

    const ids = rows.map((r) => r.submission.id);
    const reviewRows = await this.db
      .select({ review: reviews, authorName: users.name })
      .from(reviews)
      .leftJoin(users, eq(reviews.authorId, users.id))
      .where(inArray(reviews.submissionId, ids))
      .orderBy(asc(reviews.createdAt));
    const scoreRows = reviewRows.length
      ? await this.db
          .select()
          .from(reviewScores)
          .where(
            inArray(
              reviewScores.reviewId,
              reviewRows.map((r) => r.review.id),
            ),
          )
      : [];

    const toReview = (r: (typeof reviewRows)[number]): ReviewRecord => ({
      id: r.review.id,
      type: r.review.type,
      authorId: r.review.authorId,
      authorName: r.authorName ?? 'Compte supprimé',
      comment: r.review.comment,
      totalScore: r.review.totalScore,
      createdAt: r.review.createdAt,
      scores: scoreRows
        .filter((s) => s.reviewId === r.review.id)
        .map((s) => ({ criterionId: s.criterionId, points: s.points })),
    });

    return rows.map(({ submission: s, userName, userEmail, fileName, fileSize }) => ({
      id: s.id,
      projectId: s.projectId,
      userId: s.userId,
      userName,
      userEmail,
      version: s.version,
      githubUrl: s.githubUrl,
      demoUrl: s.demoUrl,
      reportFileKey: s.reportFileKey,
      report: fileName && fileSize !== null ? { name: fileName, size: fileSize } : null,
      status: s.status,
      submittedAt: s.submittedAt,
      createdAt: s.createdAt,
      reviews: reviewRows.filter((r) => r.review.submissionId === s.id).map(toReview),
    }));
  }
}

type Tx = Parameters<Parameters<Database['transaction']>[0]>[0];

async function insertReview(tx: Tx, review: NewReview): Promise<void> {
  const [row] = await tx
    .insert(reviews)
    .values({
      submissionId: review.submissionId,
      authorId: review.authorId,
      type: review.type,
      comment: review.comment,
      totalScore: review.totalScore,
    })
    .returning({ id: reviews.id });
  await tx.insert(reviewScores).values(
    review.scores.map((s) => ({
      reviewId: row!.id,
      criterionId: s.criterionId,
      points: s.points,
    })),
  );
}

export class DrizzleProjectAdminRepository implements ProjectAdminRepository {
  constructor(private readonly db: Database) {}

  async findBlock(blockId: string) {
    const [row] = await this.db
      .select({ id: blocks.id, number: blocks.number })
      .from(blocks)
      .where(eq(blocks.id, blockId))
      .limit(1);
    return row ?? null;
  }

  findByBlock(blockId: string) {
    return loadProject(this.db, eq(projects.blockId, blockId));
  }

  findById(id: string) {
    return loadProject(this.db, eq(projects.id, id));
  }

  async upsertForBlock(blockId: string, input: Required<ProjectInput>): Promise<string> {
    const values = {
      title: input.title,
      statementMarkdown: input.statementMarkdown,
      deliverables: input.deliverablesMarkdown,
      passScore: input.passScore,
      status: input.status,
    };
    const [row] = await this.db
      .insert(projects)
      .values({ blockId, ...values })
      .onConflictDoUpdate({ target: projects.blockId, set: values })
      .returning({ id: projects.id });
    return row!.id;
  }

  async criteriaInUse(projectId: string): Promise<Set<string>> {
    const rows = await this.db
      .selectDistinct({ id: reviewScores.criterionId })
      .from(reviewScores)
      .innerJoin(rubricCriteria, eq(reviewScores.criterionId, rubricCriteria.id))
      .where(eq(rubricCriteria.projectId, projectId));
    return new Set(rows.map((r) => r.id));
  }

  async replaceCriteria(projectId: string, list: CriterionInput[]): Promise<void> {
    await this.db.transaction(async (tx) => {
      const current = await tx
        .select({ id: rubricCriteria.id })
        .from(rubricCriteria)
        .where(eq(rubricCriteria.projectId, projectId));
      const keptIds = new Set(list.flatMap((c) => (c.id ? [c.id] : [])));
      const removed = current.map((c) => c.id).filter((id) => !keptIds.has(id));
      if (removed.length > 0) {
        await tx.delete(rubricCriteria).where(inArray(rubricCriteria.id, removed));
      }
      for (const [index, criterion] of list.entries()) {
        const values = {
          label: criterion.label,
          description: criterion.description ?? null,
          maxPoints: criterion.maxPoints,
          required: criterion.required ?? false,
          position: index + 1,
        };
        if (criterion.id) {
          await tx.update(rubricCriteria).set(values).where(eq(rubricCriteria.id, criterion.id));
        } else {
          await tx.insert(rubricCriteria).values({ projectId, ...values });
        }
      }
    });
  }

  async setReviewMode(courseSlug: string, mode: ReviewMode): Promise<void> {
    await this.db.update(courses).set({ reviewMode: mode }).where(eq(courses.slug, courseSlug));
  }

  async getReviewMode(courseSlug: string): Promise<ReviewMode> {
    const [row] = await this.db
      .select({ mode: courses.reviewMode })
      .from(courses)
      .where(eq(courses.slug, courseSlug))
      .limit(1);
    return row?.mode ?? 'SOLO';
  }
}
