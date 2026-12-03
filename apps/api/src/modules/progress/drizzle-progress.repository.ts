import { and, count, eq } from 'drizzle-orm';
import type { Database } from '../../infrastructure/database/client.js';
import { lessonProgress, lessons, weekProgress } from '../../infrastructure/database/schema.js';
import type { WeekProgressRecord } from '../curriculum/curriculum.types.js';
import type { ProgressRepository } from './progress.js';

export class DrizzleProgressRepository implements ProgressRepository {
  constructor(private readonly db: Database) {}

  async find(userId: string, weekId: string): Promise<WeekProgressRecord | null> {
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

  async save(userId: string, weekId: string, progress: WeekProgressRecord): Promise<void> {
    await this.db
      .insert(weekProgress)
      .values({ userId, weekId, ...progress })
      .onConflictDoUpdate({ target: [weekProgress.userId, weekProgress.weekId], set: progress });
  }

  async lessonWeekId(lessonId: string): Promise<string | null> {
    const [row] = await this.db
      .select({ weekId: lessons.weekId })
      .from(lessons)
      .where(eq(lessons.id, lessonId))
      .limit(1);
    return row?.weekId ?? null;
  }

  async setLessonDone(userId: string, lessonId: string, done: boolean): Promise<void> {
    if (done) {
      await this.db.insert(lessonProgress).values({ userId, lessonId }).onConflictDoNothing();
    } else {
      await this.db
        .delete(lessonProgress)
        .where(and(eq(lessonProgress.userId, userId), eq(lessonProgress.lessonId, lessonId)));
    }
  }

  async lessonCounts(
    userId: string,
    weekId: string,
  ): Promise<{ completed: number; total: number }> {
    const [row] = await this.db
      .select({
        total: count(lessons.id),
        completed: count(lessonProgress.lessonId),
      })
      .from(lessons)
      .leftJoin(
        lessonProgress,
        and(eq(lessonProgress.lessonId, lessons.id), eq(lessonProgress.userId, userId)),
      )
      .where(eq(lessons.weekId, weekId));
    return { completed: row?.completed ?? 0, total: row?.total ?? 0 };
  }
}
