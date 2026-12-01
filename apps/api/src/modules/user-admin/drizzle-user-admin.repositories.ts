import type { AdminStatsDto, GrantableRole, Role } from '@mia/shared';
import {
  and,
  asc,
  avg,
  count,
  countDistinct,
  eq,
  gte,
  inArray,
  isNotNull,
  ne,
  sql,
} from 'drizzle-orm';
import type { Database } from '../../infrastructure/database/client.js';
import {
  attempts,
  blocks,
  blockUnlocks,
  notes,
  projects,
  reports,
  sessions,
  submissions,
  userRoles,
  users,
  weeks,
} from '../../infrastructure/database/schema.js';
import type {
  StatsRepository,
  UserAccess,
  UserAccessRepository,
} from './user-admin.repositories.js';

const DAY = 24 * 60 * 60 * 1000;

export class DrizzleUserAccessRepository implements UserAccessRepository {
  constructor(private readonly db: Database) {}

  async find(userId: string): Promise<UserAccess | null> {
    const [user] = await this.db
      .select({ id: users.id, name: users.name, status: users.status })
      .from(users)
      .where(eq(users.id, userId))
      .limit(1);
    if (!user) return null;
    const roles = await this.db
      .select({ role: userRoles.role })
      .from(userRoles)
      .where(eq(userRoles.userId, userId));
    return { ...user, roles: roles.map((r) => r.role as Role) };
  }

  async countOtherActiveAdmins(userId: string): Promise<number> {
    const [row] = await this.db
      .select({ n: count() })
      .from(userRoles)
      .innerJoin(users, eq(users.id, userRoles.userId))
      .where(and(eq(userRoles.role, 'ADMIN'), eq(users.status, 'ACTIVE'), ne(users.id, userId)));
    return row?.n ?? 0;
  }

  async setGrantedRoles(userId: string, roles: GrantableRole[]): Promise<void> {
    await this.db.transaction(async (tx) => {
      await tx
        .delete(userRoles)
        .where(and(eq(userRoles.userId, userId), inArray(userRoles.role, ['REVIEWER', 'ADMIN'])));
      const rows = [
        { userId, role: 'LEARNER' as const },
        ...roles.map((role) => ({ userId, role })),
      ];
      await tx.insert(userRoles).values(rows).onConflictDoNothing();
    });
  }

  async setStatus(userId: string, status: 'ACTIVE' | 'DISABLED'): Promise<void> {
    await this.db.update(users).set({ status }).where(eq(users.id, userId));
  }

  async closeSessions(userId: string): Promise<void> {
    await this.db.delete(sessions).where(eq(sessions.userId, userId));
  }
}

const ratio = (part: number, total: number) =>
  total === 0 ? null : Math.round((part / total) * 1000) / 10;

/** Chiffres de la vue d'ensemble (ADM-06) : apprenants, évaluations, file de travail, blocs. */
export class DrizzleStatsRepository implements StatsRepository {
  constructor(private readonly db: Database) {}

  async stats(now: Date): Promise<AdminStatsDto> {
    const db = this.db;
    const week = new Date(now.getTime() - 7 * DAY);
    const month = new Date(now.getTime() - 30 * DAY);

    const learnerIds = db
      .select({ id: userRoles.userId })
      .from(userRoles)
      .where(eq(userRoles.role, 'LEARNER'));
    const [learners] = await db
      .select({
        total: count(),
        newLast7Days: sql<number>`count(*) filter (where ${users.createdAt} >= ${week})`.mapWith(
          Number,
        ),
        disabled: sql<number>`count(*) filter (where ${users.status} = 'DISABLED')`.mapWith(Number),
      })
      .from(users)
      .where(inArray(users.id, learnerIds));

    // Actif : une évaluation commencée, un dépôt ou une fiche modifiée ces 7 derniers jours.
    const active = await db.execute<{ n: number }>(sql`
      select count(distinct user_id)::int as n from (
        select ${attempts.userId} as user_id from ${attempts} where ${attempts.startedAt} >= ${week}
        union select ${submissions.userId} from ${submissions} where ${submissions.createdAt} >= ${week}
        union select ${notes.userId} from ${notes} where ${notes.updatedAt} >= ${week}
      ) recent`);

    const [evaluations] = await db
      .select({
        attempts: count(),
        average: avg(attempts.scorePercent).mapWith(Number),
        passed: sql<number>`count(*) filter (where ${attempts.passed})`.mapWith(Number),
      })
      .from(attempts)
      .where(and(isNotNull(attempts.submittedAt), gte(attempts.submittedAt, month)));

    const [toReview] = await db
      .select({ n: count() })
      .from(submissions)
      .where(inArray(submissions.status, ['SUBMITTED', 'IN_REVIEW']));
    const [openReports] = await db
      .select({ n: count() })
      .from(reports)
      .where(eq(reports.status, 'OPEN'));
    const [content] = await db
      .select({
        total: count(),
        published: sql<number>`count(*) filter (where ${weeks.status} = 'PUBLISHED')`.mapWith(
          Number,
        ),
      })
      .from(weeks);

    const blockRows = await db
      .select({
        id: blocks.id,
        number: blocks.number,
        title: blocks.title,
        hasProject: blocks.hasProject,
      })
      .from(blocks)
      .orderBy(asc(blocks.number));
    const opened = await db
      .select({ blockId: blockUnlocks.blockId, n: countDistinct(blockUnlocks.userId) })
      .from(blockUnlocks)
      .groupBy(blockUnlocks.blockId);
    const examPassed = await db.execute<{ block_id: string; n: number }>(sql`
      select a.block_id, count(distinct t.user_id)::int as n
      from attempts t join assessments a on a.id = t.assessment_id
      where a.type = 'EXAM' and t.passed
      group by a.block_id`);
    const validated = await db
      .select({ blockId: projects.blockId, n: countDistinct(submissions.userId) })
      .from(submissions)
      .innerJoin(projects, eq(projects.id, submissions.projectId))
      .where(eq(submissions.status, 'VALIDATED'))
      .groupBy(projects.blockId);

    const byBlock = <T extends { n: number }>(
      rows: T[],
      key: (r: T) => string | null,
      id: string,
    ) => rows.find((r) => key(r) === id)?.n ?? 0;

    const total = evaluations?.attempts ?? 0;
    return {
      learners: {
        total: learners?.total ?? 0,
        newLast7Days: learners?.newLast7Days ?? 0,
        activeLast7Days: active.rows[0]?.n ?? 0,
        disabled: learners?.disabled ?? 0,
      },
      evaluations: {
        attemptsLast30Days: total,
        averageScore:
          total === 0 || evaluations?.average === undefined
            ? null
            : Math.round(evaluations.average * 10) / 10,
        passRate: ratio(evaluations?.passed ?? 0, total),
      },
      toDo: { submissionsToReview: toReview?.n ?? 0, openReports: openReports?.n ?? 0 },
      content: { publishedWeeks: content?.published ?? 0, totalWeeks: content?.total ?? 0 },
      blocks: blockRows.map((b) => ({
        number: b.number,
        title: b.title,
        opened: byBlock(opened, (r) => r.blockId, b.id),
        examPassed: byBlock(examPassed.rows, (r) => r.block_id, b.id),
        projectValidated: b.hasProject ? byBlock(validated, (r) => r.blockId, b.id) : null,
      })),
    };
  }
}
