import type { BlockNotesDto, ContentReportDto, ContentReportStatus } from '@mia/shared';
import { and, asc, count, desc, eq, inArray, sql, type SQL } from 'drizzle-orm';
import { alias } from 'drizzle-orm/pg-core';
import type { Database } from '../../infrastructure/database/client.js';
import {
  blocks,
  exercises,
  lessons,
  notes,
  questions,
  reports,
  userRoles,
  users,
  weeks,
} from '../../infrastructure/database/schema.js';
import type {
  AdminDirectory,
  ContentReportRepository,
  ContentReportResolutionRecord,
  NewContentReport,
  NoteRepository,
  StoredNote,
  UserNameReader,
} from './revision.repositories.js';

export class DrizzleNoteRepository implements NoteRepository {
  constructor(private readonly db: Database) {}

  async find(userId: string, weekId: string): Promise<StoredNote | null> {
    const [row] = await this.db
      .select({ contentMarkdown: notes.contentMarkdown, updatedAt: notes.updatedAt })
      .from(notes)
      .where(and(eq(notes.userId, userId), eq(notes.weekId, weekId)))
      .limit(1);
    return row ?? null;
  }

  async save(
    userId: string,
    weekId: string,
    contentMarkdown: string,
    at: Date,
  ): Promise<StoredNote> {
    const [row] = await this.db
      .insert(notes)
      .values({ userId, weekId, contentMarkdown, updatedAt: at })
      .onConflictDoUpdate({
        target: [notes.userId, notes.weekId],
        set: { contentMarkdown, updatedAt: at },
      })
      .returning({ contentMarkdown: notes.contentMarkdown, updatedAt: notes.updatedAt });
    return row!;
  }

  async delete(userId: string, weekId: string): Promise<void> {
    await this.db.delete(notes).where(and(eq(notes.userId, userId), eq(notes.weekId, weekId)));
  }

  async listForBlock(
    userId: string,
    blockId: string,
  ): Promise<Omit<BlockNotesDto, 'learnerName'> | null> {
    const [block] = await this.db
      .select({ id: blocks.id, number: blocks.number, title: blocks.title })
      .from(blocks)
      .where(eq(blocks.id, blockId))
      .limit(1);
    if (!block) return null;
    const rows = await this.db
      .select({
        weekId: weeks.id,
        number: weeks.number,
        title: weeks.title,
        contentMarkdown: notes.contentMarkdown,
        updatedAt: notes.updatedAt,
      })
      .from(weeks)
      .leftJoin(notes, and(eq(notes.weekId, weeks.id), eq(notes.userId, userId)))
      .where(and(eq(weeks.blockId, blockId), eq(weeks.status, 'PUBLISHED')))
      .orderBy(asc(weeks.number));
    return {
      block,
      weeks: rows.map((r) => ({
        ...r,
        contentMarkdown: r.contentMarkdown ?? null,
        updatedAt: r.updatedAt?.toISOString() ?? null,
      })),
    };
  }
}

const resolver = alias(users, 'resolver');
const questionWeek = alias(weeks, 'question_week');
const exerciseWeek = alias(weeks, 'exercise_week');

/** Début d'un texte, sur une ligne, pour désigner une question dans une liste. */
function excerpt(text: string, max = 90): string {
  const line = text.replace(/\s+/g, ' ').trim();
  return line.length > max ? `${line.slice(0, max - 1)}…` : line;
}

export class DrizzleContentReportRepository
  implements ContentReportRepository, AdminDirectory, UserNameReader
{
  constructor(private readonly db: Database) {}

  async countOpen(userId: string): Promise<number> {
    const [row] = await this.db
      .select({ n: count() })
      .from(reports)
      .where(and(eq(reports.userId, userId), eq(reports.status, 'OPEN')));
    return row?.n ?? 0;
  }

  async create(report: NewContentReport): Promise<string> {
    const [row] = await this.db.insert(reports).values(report).returning({ id: reports.id });
    return row!.id;
  }

  async find(id: string): Promise<ContentReportDto | null> {
    const [row] = await this.select(eq(reports.id, id), 1);
    return row ?? null;
  }

  list(status: ContentReportStatus | null, limit: number): Promise<ContentReportDto[]> {
    return this.select(status ? eq(reports.status, status) : undefined, limit);
  }

  async resolve(id: string, resolution: ContentReportResolutionRecord): Promise<boolean> {
    const rows = await this.db
      .update(reports)
      .set(resolution)
      .where(and(eq(reports.id, id), eq(reports.status, 'OPEN')))
      .returning({ id: reports.id });
    return rows.length > 0;
  }

  async findTargetWeek(
    kind: 'LESSON' | 'QUESTION' | 'EXERCISE',
    id: string,
  ): Promise<string | null | undefined> {
    if (kind === 'LESSON') {
      const [lesson] = await this.db
        .select({ weekId: lessons.weekId })
        .from(lessons)
        .where(eq(lessons.id, id))
        .limit(1);
      return lesson ? lesson.weekId : undefined;
    }
    const table = kind === 'QUESTION' ? questions : exercises;
    const [row] = await this.db
      .select({ weekId: table.weekId })
      .from(table)
      .where(eq(table.id, id))
      .limit(1);
    return row ? row.weekId : undefined;
  }

  async admins(): Promise<{ id: string; name: string; email: string }[]> {
    return this.db
      .selectDistinct({ id: users.id, name: users.name, email: users.email })
      .from(users)
      .innerJoin(userRoles, eq(userRoles.userId, users.id))
      .where(and(inArray(userRoles.role, ['ADMIN']), eq(users.status, 'ACTIVE')));
  }

  async nameOf(userId: string): Promise<string> {
    const [row] = await this.db
      .select({ name: users.name })
      .from(users)
      .where(eq(users.id, userId))
      .limit(1);
    return row?.name ?? '';
  }

  /** Les signalements à traiter d'abord, puis les plus récents. */
  private async select(where: SQL | undefined, limit: number): Promise<ContentReportDto[]> {
    const rows = await this.db
      .select({
        id: reports.id,
        status: reports.status,
        message: reports.message,
        createdAt: reports.createdAt,
        resolutionNote: reports.resolutionNote,
        resolvedAt: reports.resolvedAt,
        learnerName: users.name,
        resolvedByName: resolver.name,
        weekNumber: weeks.number,
        weekTitle: weeks.title,
        lessonId: reports.lessonId,
        lessonPosition: lessons.position,
        lessonTitle: lessons.title,
        questionId: reports.questionId,
        questionPrompt: questions.prompt,
        questionWeekNumber: questionWeek.number,
        exerciseId: reports.exerciseId,
        exercisePosition: exercises.position,
        exerciseWeekNumber: exerciseWeek.number,
      })
      .from(reports)
      .innerJoin(users, eq(users.id, reports.userId))
      .leftJoin(resolver, eq(resolver.id, reports.resolvedById))
      .leftJoin(weeks, eq(weeks.id, reports.weekId))
      .leftJoin(lessons, eq(lessons.id, reports.lessonId))
      .leftJoin(questions, eq(questions.id, reports.questionId))
      .leftJoin(questionWeek, eq(questionWeek.id, questions.weekId))
      .leftJoin(exercises, eq(exercises.id, reports.exerciseId))
      .leftJoin(exerciseWeek, eq(exerciseWeek.id, exercises.weekId))
      .where(where)
      .orderBy(desc(sql`${reports.status} = 'OPEN'`), desc(reports.createdAt))
      .limit(limit);
    return rows.map((r) => {
      const target: ContentReportDto['target'] = r.questionId
        ? {
            kind: 'QUESTION',
            label: r.questionPrompt ? excerpt(r.questionPrompt) : 'Question supprimée',
            weekNumber: r.questionWeekNumber ?? r.weekNumber,
          }
        : r.lessonId
          ? {
              kind: 'LESSON',
              label:
                r.lessonPosition === null
                  ? 'Cours supprimé'
                  : `Cours ${r.lessonPosition} · ${r.lessonTitle}`,
              weekNumber: r.weekNumber,
            }
          : r.exerciseId
            ? {
                kind: 'EXERCISE',
                label:
                  r.exercisePosition === null
                    ? 'Exercice supprimé'
                    : `Exercice ${r.exercisePosition}`,
                weekNumber: r.exerciseWeekNumber ?? r.weekNumber,
              }
            : {
                kind: 'WEEK',
                label: r.weekTitle ?? 'Semaine supprimée',
                weekNumber: r.weekNumber,
              };
      return {
        id: r.id,
        status: r.status,
        message: r.message,
        createdAt: r.createdAt.toISOString(),
        learnerName: r.learnerName,
        target,
        resolutionNote: r.resolutionNote,
        resolvedAt: r.resolvedAt?.toISOString() ?? null,
        resolvedByName: r.resolvedByName ?? null,
      };
    });
  }
}
