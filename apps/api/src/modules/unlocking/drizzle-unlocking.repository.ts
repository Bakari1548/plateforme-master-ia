import type { LearnerSummary } from '@mia/shared';
import { and, asc, eq, inArray, isNotNull } from 'drizzle-orm';
import type { Database } from '../../infrastructure/database/client.js';
import {
  assessments,
  attempts,
  blockUnlocks,
  blocks,
  courses,
  enrollments,
  projects,
  submissions,
  userRoles,
  users,
} from '../../infrastructure/database/schema.js';
import type { BlockRef } from '../curriculum/curriculum.types.js';
import type { LearnerDirectory, UnlockRepository } from './unlocking.js';

const blockRef = {
  id: blocks.id,
  number: blocks.number,
  status: blocks.status,
  hasProject: blocks.hasProject,
  courseId: blocks.courseId,
};

export class DrizzleUnlockRepository implements UnlockRepository, LearnerDirectory {
  constructor(private readonly db: Database) {}

  async findCourseId(slug: string): Promise<string | null> {
    const [row] = await this.db
      .select({ id: courses.id })
      .from(courses)
      .where(eq(courses.slug, slug))
      .limit(1);
    return row?.id ?? null;
  }

  async findBlock(blockId: string): Promise<BlockRef | null> {
    const [row] = await this.db
      .select(blockRef)
      .from(blocks)
      .where(eq(blocks.id, blockId))
      .limit(1);
    return row ?? null;
  }

  async findBlockByNumber(courseId: string, number: number): Promise<BlockRef | null> {
    const [row] = await this.db
      .select(blockRef)
      .from(blocks)
      .where(and(eq(blocks.courseId, courseId), eq(blocks.number, number)))
      .limit(1);
    return row ?? null;
  }

  async userExists(userId: string): Promise<boolean> {
    const [row] = await this.db
      .select({ id: users.id })
      .from(users)
      .where(eq(users.id, userId))
      .limit(1);
    return Boolean(row);
  }

  async hasPassedExam(userId: string, blockId: string): Promise<boolean> {
    const [row] = await this.db
      .select({ id: attempts.id })
      .from(attempts)
      .innerJoin(assessments, eq(attempts.assessmentId, assessments.id))
      .where(
        and(
          eq(attempts.userId, userId),
          eq(assessments.blockId, blockId),
          eq(assessments.type, 'EXAM'),
          eq(attempts.passed, true),
        ),
      )
      .limit(1);
    return Boolean(row);
  }

  async hasValidatedProject(userId: string, blockId: string): Promise<boolean> {
    const [row] = await this.db
      .select({ id: submissions.id })
      .from(submissions)
      .innerJoin(projects, eq(submissions.projectId, projects.id))
      .where(
        and(
          eq(submissions.userId, userId),
          eq(projects.blockId, blockId),
          eq(submissions.status, 'VALIDATED'),
        ),
      )
      .limit(1);
    return Boolean(row);
  }

  async unlock(
    userId: string,
    blockId: string,
    reason: 'AUTOMATIC' | 'MANUAL',
    grantedById: string | null,
  ): Promise<boolean> {
    const inserted = await this.db
      .insert(blockUnlocks)
      .values({ userId, blockId, reason, grantedById })
      .onConflictDoNothing()
      .returning({ id: blockUnlocks.id });
    return inserted.length > 0;
  }

  async listLearners(courseId: string): Promise<LearnerSummary[]> {
    const people = await this.db
      .select({
        id: users.id,
        name: users.name,
        email: users.email,
        status: users.status,
        createdAt: users.createdAt,
      })
      .from(enrollments)
      .innerJoin(users, eq(enrollments.userId, users.id))
      .where(eq(enrollments.courseId, courseId))
      .orderBy(asc(users.createdAt));
    if (people.length === 0) return [];
    const ids = people.map((p) => p.id);

    const [roles, unlocks, results] = await Promise.all([
      this.db
        .select({ userId: userRoles.userId, role: userRoles.role })
        .from(userRoles)
        .where(inArray(userRoles.userId, ids)),
      this.db
        .select({ userId: blockUnlocks.userId, number: blocks.number, reason: blockUnlocks.reason })
        .from(blockUnlocks)
        .innerJoin(blocks, eq(blockUnlocks.blockId, blocks.id))
        .where(and(inArray(blockUnlocks.userId, ids), eq(blocks.courseId, courseId)))
        .orderBy(asc(blocks.number)),
      this.db
        .selectDistinct({
          userId: attempts.userId,
          type: assessments.type,
          number: blocks.number,
          passed: attempts.passed,
        })
        .from(attempts)
        .innerJoin(assessments, eq(attempts.assessmentId, assessments.id))
        .innerJoin(blocks, eq(assessments.blockId, blocks.id))
        .where(
          and(
            inArray(attempts.userId, ids),
            eq(blocks.courseId, courseId),
            isNotNull(attempts.submittedAt),
            inArray(assessments.type, ['DIAGNOSTIC', 'EXAM']),
          ),
        ),
    ]);

    return people.map((p) => ({
      id: p.id,
      name: p.name,
      email: p.email,
      status: p.status,
      createdAt: p.createdAt.toISOString(),
      roles: roles.filter((r) => r.userId === p.id).map((r) => r.role),
      unlockedBlocks: unlocks
        .filter((u) => u.userId === p.id)
        .map((u) => ({ number: u.number, reason: u.reason })),
      diagnosticDone: results.some((r) => r.userId === p.id && r.type === 'DIAGNOSTIC'),
      passedExamBlocks: [
        ...new Set(
          results
            .filter((r) => r.userId === p.id && r.type === 'EXAM' && r.passed)
            .map((r) => r.number),
        ),
      ].sort((a, b) => a - b),
    }));
  }
}
