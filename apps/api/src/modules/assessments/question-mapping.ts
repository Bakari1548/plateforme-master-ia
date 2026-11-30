import type { QuestionInput } from '@mia/shared';
import type { questions } from '../../infrastructure/database/schema.js';
import type { QuestionRecord } from './assessments.types.js';

type QuestionRow = typeof questions.$inferSelect;

/** Colonnes d'une question à partir de sa saisie (choix et tolérance seulement quand le type en a). */
export function questionColumns(input: QuestionInput) {
  return {
    type: input.type,
    theme: input.theme,
    difficulty: input.difficulty,
    prompt: input.prompt,
    explanation: input.explanation,
    choices: 'choices' in input ? input.choices : null,
    correctAnswer: input.correctAnswer,
    tolerance: input.type === 'NUMERIC' ? input.tolerance : null,
  };
}

/** Saisie équivalente à une question enregistrée (pour l'administration et la comparaison à l'import). */
export function toQuestionInput(
  q: Pick<QuestionRow, Exclude<keyof QuestionRecord, 'weekNumber' | 'weekTitle'>> | QuestionRecord,
  weekNumber?: number | null,
): QuestionInput {
  const base = {
    theme: q.theme,
    ...(weekNumber !== undefined ? { weekNumber } : {}),
    difficulty: q.difficulty,
    prompt: q.prompt,
    explanation: q.explanation,
  };
  switch (q.type) {
    case 'SINGLE_CHOICE':
      return {
        ...base,
        type: 'SINGLE_CHOICE',
        choices: q.choices ?? [],
        correctAnswer: String(q.correctAnswer),
      };
    case 'MULTIPLE_CHOICE':
      return {
        ...base,
        type: 'MULTIPLE_CHOICE',
        choices: q.choices ?? [],
        correctAnswer: Array.isArray(q.correctAnswer) ? q.correctAnswer.map(String) : [],
      };
    case 'TRUE_FALSE':
      return { ...base, type: 'TRUE_FALSE', correctAnswer: q.correctAnswer === true };
    case 'NUMERIC':
      return {
        ...base,
        type: 'NUMERIC',
        correctAnswer: Number(q.correctAnswer),
        tolerance: q.tolerance ?? 0,
      };
  }
}

/**
 * Forme canonique (ordre des clés fixe) : deux questions identiques donnent la même chaîne.
 * La semaine de rattachement (examens) en fait partie.
 */
export function canonicalQuestion(input: QuestionInput): string {
  const c = questionColumns(input);
  return JSON.stringify([
    input.weekNumber ?? null,
    c.type,
    c.theme,
    c.difficulty,
    c.prompt,
    c.explanation,
    c.choices,
    c.correctAnswer,
    c.tolerance,
  ]);
}
