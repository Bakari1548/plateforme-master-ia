import type { QuestionInput } from '@mia/shared';
import { and, asc, eq, inArray } from 'drizzle-orm';
import type { Database } from '../../infrastructure/database/client.js';
import { assessmentQuestions, questions } from '../../infrastructure/database/schema.js';
import { canonicalQuestion, questionColumns, toQuestionInput } from './question-mapping.js';

export type Tx = Parameters<Parameters<Database['transaction']>[0]>[0];

export interface QuestionToSync {
  input: QuestionInput;
  /** Semaine de rattachement (quiz : la semaine du quiz ; examen : facultative ; diagnostic : aucune). */
  weekId: string | null;
}

/**
 * Aligne les questions d'une évaluation sur une liste, position par position (import ADM-05) :
 * une question modifiée passe à la version suivante (RG-12), une question en trop est retirée
 * (gardée inactive pour les tentatives passées), une question nouvelle est créée.
 */
export async function syncQuestions(
  tx: Tx,
  assessmentId: string,
  usage: 'QUIZ' | 'EXAM' | 'DIAGNOSTIC',
  list: QuestionToSync[],
): Promise<void> {
  const current = await tx
    .select({ question: questions })
    .from(assessmentQuestions)
    .innerJoin(questions, eq(assessmentQuestions.questionId, questions.id))
    .where(and(eq(assessmentQuestions.assessmentId, assessmentId), eq(questions.isActive, true)))
    .orderBy(asc(assessmentQuestions.position));

  const orderedIds: string[] = [];
  for (const [index, { input, weekId }] of list.entries()) {
    const existing = current[index]?.question;
    if (existing) {
      const { weekNumber: _ignored, ...withoutWeek } = input;
      const changed =
        canonicalQuestion(toQuestionInput(existing)) !==
          canonicalQuestion(withoutWeek as QuestionInput) || existing.weekId !== weekId;
      if (changed) {
        await tx
          .update(questions)
          .set({ ...questionColumns(input), weekId, version: existing.version + 1 })
          .where(eq(questions.id, existing.id));
      }
      orderedIds.push(existing.id);
    } else {
      const [created] = await tx
        .insert(questions)
        .values({ ...questionColumns(input), weekId, usage })
        .returning({ id: questions.id });
      orderedIds.push(created!.id);
    }
  }
  const removed = current.slice(list.length).map((r) => r.question.id);
  if (removed.length > 0) {
    await tx.update(questions).set({ isActive: false }).where(inArray(questions.id, removed));
  }
  await tx.delete(assessmentQuestions).where(eq(assessmentQuestions.assessmentId, assessmentId));
  if (orderedIds.length > 0) {
    await tx
      .insert(assessmentQuestions)
      .values(orderedIds.map((questionId, i) => ({ assessmentId, questionId, position: i + 1 })));
  }
}
