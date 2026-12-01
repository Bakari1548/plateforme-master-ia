import type { ProfileDto, Role } from '@mia/shared';
import { and, asc, count, eq, inArray, isNotNull, ne } from 'drizzle-orm';
import type { Database } from '../../infrastructure/database/client.js';
import {
  assessments,
  attemptAnswers,
  attempts,
  blocks,
  blockUnlocks,
  courses,
  enrollments,
  notes,
  projects,
  reports,
  reviews,
  reviewScores,
  sessions,
  submissions,
  userRoles,
  users,
  weekProgress,
  weeks,
} from '../../infrastructure/database/schema.js';
import type { AccountExport, AccountRepository, ProfileUpdate } from './account.repositories.js';

const iso = (date: Date | null) => date?.toISOString() ?? null;

export class DrizzleAccountRepository implements AccountRepository {
  constructor(private readonly db: Database) {}

  async profile(userId: string): Promise<ProfileDto | null> {
    const [user] = await this.db
      .select({
        id: users.id,
        name: users.name,
        email: users.email,
        educationLevel: users.educationLevel,
        goal: users.goal,
        createdAt: users.createdAt,
      })
      .from(users)
      .where(eq(users.id, userId))
      .limit(1);
    if (!user) return null;
    const roles = await this.db
      .select({ role: userRoles.role })
      .from(userRoles)
      .where(eq(userRoles.userId, userId));
    return {
      ...user,
      roles: roles.map((r) => r.role as Role),
      createdAt: user.createdAt.toISOString(),
    };
  }

  async updateProfile(userId: string, update: ProfileUpdate): Promise<void> {
    await this.db.update(users).set(update).where(eq(users.id, userId));
  }

  async deleteOtherSessions(userId: string, keepSessionId: string): Promise<void> {
    await this.db
      .delete(sessions)
      .where(and(eq(sessions.userId, userId), ne(sessions.id, keepSessionId)));
  }

  async countOtherActiveAdmins(userId: string): Promise<number> {
    const [row] = await this.db
      .select({ n: count() })
      .from(userRoles)
      .innerJoin(users, eq(users.id, userRoles.userId))
      .where(and(eq(userRoles.role, 'ADMIN'), eq(users.status, 'ACTIVE'), ne(users.id, userId)));
    return row?.n ?? 0;
  }

  async fileKeys(userId: string): Promise<string[]> {
    const rows = await this.db
      .select({ key: submissions.reportFileKey })
      .from(submissions)
      .where(and(eq(submissions.userId, userId), isNotNull(submissions.reportFileKey)));
    return rows.map((r) => r.key!);
  }

  async delete(userId: string): Promise<void> {
    await this.db.delete(users).where(eq(users.id, userId));
  }

  async export(userId: string): Promise<AccountExport> {
    const db = this.db;
    const profile = await this.profile(userId);

    const enrolled = await db
      .select({ course: courses.title, enrolledAt: enrollments.enrolledAt })
      .from(enrollments)
      .innerJoin(courses, eq(courses.id, enrollments.courseId))
      .where(eq(enrollments.userId, userId));

    const unlocked = await db
      .select({ block: blocks.number, reason: blockUnlocks.reason, at: blockUnlocks.unlockedAt })
      .from(blockUnlocks)
      .innerJoin(blocks, eq(blocks.id, blockUnlocks.blockId))
      .where(eq(blockUnlocks.userId, userId))
      .orderBy(asc(blocks.number));

    const progress = await db
      .select({
        week: weeks.number,
        title: weeks.title,
        labDone: weekProgress.labDone,
        quizPassed: weekProgress.quizPassed,
        bestQuizScore: weekProgress.bestQuizScore,
        completedAt: weekProgress.completedAt,
      })
      .from(weekProgress)
      .innerJoin(weeks, eq(weeks.id, weekProgress.weekId))
      .where(eq(weekProgress.userId, userId))
      .orderBy(asc(weeks.number));

    const attemptRows = await db
      .select({
        id: attempts.id,
        type: assessments.type,
        title: assessments.title,
        startedAt: attempts.startedAt,
        submittedAt: attempts.submittedAt,
        scorePercent: attempts.scorePercent,
        passed: attempts.passed,
      })
      .from(attempts)
      .innerJoin(assessments, eq(assessments.id, attempts.assessmentId))
      .where(eq(attempts.userId, userId))
      .orderBy(asc(attempts.startedAt));
    const answerRows = attemptRows.length
      ? await db
          .select({
            attemptId: attemptAnswers.attemptId,
            position: attemptAnswers.position,
            question: attemptAnswers.questionSnapshot,
            answer: attemptAnswers.answer,
            isCorrect: attemptAnswers.isCorrect,
          })
          .from(attemptAnswers)
          .where(
            inArray(
              attemptAnswers.attemptId,
              attemptRows.map((a) => a.id),
            ),
          )
          .orderBy(asc(attemptAnswers.position))
      : [];

    const submissionRows = await db
      .select({
        id: submissions.id,
        project: projects.title,
        version: submissions.version,
        status: submissions.status,
        githubUrl: submissions.githubUrl,
        demoUrl: submissions.demoUrl,
        hasReport: isNotNull(submissions.reportFileKey),
        createdAt: submissions.createdAt,
        submittedAt: submissions.submittedAt,
      })
      .from(submissions)
      .innerJoin(projects, eq(projects.id, submissions.projectId))
      .where(eq(submissions.userId, userId))
      .orderBy(asc(submissions.createdAt));
    const reviewRows = submissionRows.length
      ? await db
          .select({
            id: reviews.id,
            submissionId: reviews.submissionId,
            type: reviews.type,
            comment: reviews.comment,
            totalScore: reviews.totalScore,
            createdAt: reviews.createdAt,
          })
          .from(reviews)
          .where(
            inArray(
              reviews.submissionId,
              submissionRows.map((s) => s.id),
            ),
          )
      : [];
    const scoreRows = reviewRows.length
      ? await db
          .select()
          .from(reviewScores)
          .where(
            inArray(
              reviewScores.reviewId,
              reviewRows.map((r) => r.id),
            ),
          )
      : [];

    const noteRows = await db
      .select({
        week: weeks.number,
        title: weeks.title,
        content: notes.contentMarkdown,
        updatedAt: notes.updatedAt,
      })
      .from(notes)
      .innerJoin(weeks, eq(weeks.id, notes.weekId))
      .where(eq(notes.userId, userId))
      .orderBy(asc(weeks.number));

    const reportRows = await db
      .select({
        message: reports.message,
        status: reports.status,
        createdAt: reports.createdAt,
        resolutionNote: reports.resolutionNote,
      })
      .from(reports)
      .where(eq(reports.userId, userId))
      .orderBy(asc(reports.createdAt));

    return {
      profile,
      enrollments: enrolled.map((e) => ({ ...e, enrolledAt: iso(e.enrolledAt) })),
      unlockedBlocks: unlocked.map((u) => ({ ...u, at: iso(u.at) })),
      weekProgress: progress.map((p) => ({ ...p, completedAt: iso(p.completedAt) })),
      attempts: attemptRows.map(({ id, ...a }) => ({
        ...a,
        startedAt: iso(a.startedAt),
        submittedAt: iso(a.submittedAt),
        answers: answerRows
          .filter((r) => r.attemptId === id)
          .map(({ attemptId: _attemptId, ...r }) => r),
      })),
      projectSubmissions: submissionRows.map(({ id, ...s }) => ({
        ...s,
        createdAt: iso(s.createdAt),
        submittedAt: iso(s.submittedAt),
        reviews: reviewRows
          .filter((r) => r.submissionId === id)
          .map((r) => ({
            type: r.type,
            comment: r.comment,
            totalScore: r.totalScore,
            createdAt: iso(r.createdAt),
            scores: scoreRows
              .filter((sc) => sc.reviewId === r.id)
              .map((sc) => ({ criterionId: sc.criterionId, points: sc.points })),
          })),
      })),
      notes: noteRows.map((n) => ({ ...n, updatedAt: iso(n.updatedAt) })),
      contentReports: reportRows.map((r) => ({ ...r, createdAt: iso(r.createdAt) })),
    };
  }
}
