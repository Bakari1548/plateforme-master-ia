import { and, eq } from 'drizzle-orm';
import type { Database } from '../../infrastructure/database/client.js';
import { weekProgress } from '../../infrastructure/database/schema.js';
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
}
