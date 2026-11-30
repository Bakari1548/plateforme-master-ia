import type { AnswerValue, HistoryEntry } from '@mia/shared';
import { and, asc, desc, eq, isNotNull, isNull, max, sql } from 'drizzle-orm';
import type { Database } from '../../infrastructure/database/client.js';
import {
  assessmentQuestions,
  assessments,
  attemptAnswers,
  attempts,
  questions,
  weeks,
} from '../../infrastructure/database/schema.js';
import type { AttemptRepository, QuizReadRepository } from './assessments.repositories.js';
import type {
  AttemptGrading,
  AttemptStats,
  NewAttempt,
  QuestionRecord,
  QuestionSnapshot,
  QuizRecord,
  StoredAttempt,
} from './assessments.types.js';

export class DrizzleQuizReadRepository implements QuizReadRepository {
  constructor(private readonly db: Database) {}

  async findPublishedQuizForWeek(weekId: string): Promise<QuizRecord | null> {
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
    return row ? this.findAssessment(row.id) : null;
  }

  async findAssessment(id: string): Promise<QuizRecord | null> {
    const [row] = await this.db
      .select({ assessment: assessments, weekNumber: weeks.number })
      .from(assessments)
      .leftJoin(weeks, eq(assessments.weekId, weeks.id))
      .where(eq(assessments.id, id))
      .limit(1);
    if (!row) return null;

    const questionRows = await this.db
      .select({ question: questions })
      .from(assessmentQuestions)
      .innerJoin(questions, eq(assessmentQuestions.questionId, questions.id))
      .where(and(eq(assessmentQuestions.assessmentId, id), eq(questions.isActive, true)))
      .orderBy(asc(assessmentQuestions.position));

    const { assessment } = row;
    return {
      id: assessment.id,
      type: assessment.type,
      title: assessment.title,
      weekId: assessment.weekId,
      weekNumber: row.weekNumber,
      passThreshold: assessment.passThreshold,
      status: assessment.status,
      questions: questionRows.map(({ question }) => toQuestionRecord(question)),
    };
  }
}

export function toQuestionRecord(q: typeof questions.$inferSelect): QuestionRecord {
  return {
    id: q.id,
    type: q.type,
    theme: q.theme,
    difficulty: q.difficulty,
    prompt: q.prompt,
    choices: q.choices ?? null,
    correctAnswer: q.correctAnswer,
    tolerance: q.tolerance,
    explanation: q.explanation,
    version: q.version,
  };
}

export class DrizzleAttemptRepository implements AttemptRepository {
  constructor(private readonly db: Database) {}

  async create(attempt: NewAttempt): Promise<string> {
    return this.db.transaction(async (tx) => {
      const [row] = await tx
        .insert(attempts)
        .values({
          userId: attempt.userId,
          assessmentId: attempt.assessmentId,
          startedAt: attempt.startedAt,
        })
        .returning({ id: attempts.id });
      const attemptId = row!.id;
      await tx.insert(attemptAnswers).values(
        attempt.answers.map((a) => ({
          attemptId,
          questionId: a.questionId,
          questionVersion: a.questionVersion,
          questionSnapshot: a.snapshot,
          position: a.position,
        })),
      );
      return attemptId;
    });
  }

  async find(id: string): Promise<StoredAttempt | null> {
    const [attempt] = await this.db.select().from(attempts).where(eq(attempts.id, id)).limit(1);
    if (!attempt) return null;
    const answers = await this.db
      .select()
      .from(attemptAnswers)
      .where(eq(attemptAnswers.attemptId, id))
      .orderBy(asc(attemptAnswers.position));
    return {
      id: attempt.id,
      userId: attempt.userId,
      assessmentId: attempt.assessmentId,
      submittedAt: attempt.submittedAt,
      scorePercent: attempt.scorePercent,
      passed: attempt.passed,
      answers: answers.map((a) => ({
        questionId: a.questionId,
        position: a.position,
        snapshot: a.questionSnapshot as QuestionSnapshot,
        answer: (a.answer as AnswerValue | null) ?? null,
        isCorrect: a.isCorrect,
      })),
    };
  }

  async saveGrading(id: string, grading: AttemptGrading): Promise<boolean> {
    return this.db.transaction(async (tx) => {
      // La condition « pas encore corrigée » rend la correction unique, même en cas de double envoi.
      const updated = await tx
        .update(attempts)
        .set({
          submittedAt: grading.submittedAt,
          scorePercent: grading.scorePercent,
          passed: grading.passed,
        })
        .where(and(eq(attempts.id, id), isNull(attempts.submittedAt)))
        .returning({ id: attempts.id });
      if (updated.length === 0) return false;
      for (const answer of grading.answers) {
        await tx
          .update(attemptAnswers)
          .set({ answer: answer.answer, isCorrect: answer.isCorrect })
          .where(
            and(eq(attemptAnswers.attemptId, id), eq(attemptAnswers.questionId, answer.questionId)),
          );
      }
      return true;
    });
  }

  async stats(userId: string, assessmentId: string): Promise<AttemptStats> {
    const done = and(
      eq(attempts.userId, userId),
      eq(attempts.assessmentId, assessmentId),
      isNotNull(attempts.submittedAt),
    );
    const [aggregate] = await this.db
      .select({
        best: max(attempts.scorePercent),
        passed: sql<boolean>`coalesce(bool_or(${attempts.passed}), false)`,
        count: sql<number>`count(*)::int`,
      })
      .from(attempts)
      .where(done);
    const [last] = await this.db
      .select({ id: attempts.id })
      .from(attempts)
      .where(done)
      .orderBy(desc(attempts.submittedAt))
      .limit(1);
    return {
      bestScore: aggregate?.best ?? null,
      passed: aggregate?.passed ?? false,
      count: aggregate?.count ?? 0,
      lastAttemptId: last?.id ?? null,
    };
  }

  async history(userId: string, limit: number): Promise<HistoryEntry[]> {
    const rows = await this.db
      .select({
        attemptId: attempts.id,
        title: assessments.title,
        type: assessments.type,
        weekNumber: weeks.number,
        scorePercent: attempts.scorePercent,
        passed: attempts.passed,
        submittedAt: attempts.submittedAt,
      })
      .from(attempts)
      .innerJoin(assessments, eq(attempts.assessmentId, assessments.id))
      .leftJoin(weeks, eq(assessments.weekId, weeks.id))
      .where(and(eq(attempts.userId, userId), isNotNull(attempts.submittedAt)))
      .orderBy(desc(attempts.submittedAt))
      .limit(limit);
    return rows.map((r) => ({
      attemptId: r.attemptId,
      title: r.title,
      type: r.type,
      weekNumber: r.weekNumber,
      scorePercent: r.scorePercent ?? 0,
      passed: r.passed ?? false,
      submittedAt: r.submittedAt!.toISOString(),
    }));
  }
}
