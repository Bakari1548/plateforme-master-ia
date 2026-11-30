import type { AnswerValue, Choice, QuestionType } from '@mia/shared';

/** Ce qu'il faut pour corriger une question : la copie figée prise au début de la tentative (RG-12). */
export interface GradableQuestion {
  type: QuestionType;
  choices: Choice[] | null;
  correctAnswer: AnswerValue;
  tolerance: number | null;
}

/**
 * Un correcteur par type de question (principe ouvert/fermé) : ajouter un type, par exemple un exercice
 * de code en V2, revient à ajouter une classe et à l'enregistrer, sans modifier les autres.
 */
export interface QuestionGrader {
  readonly type: QuestionType;
  isCorrect(question: GradableQuestion, answer: AnswerValue | null): boolean;
}

export class SingleChoiceGrader implements QuestionGrader {
  readonly type = 'SINGLE_CHOICE';
  isCorrect(question: GradableQuestion, answer: AnswerValue | null): boolean {
    return typeof answer === 'string' && answer === question.correctAnswer;
  }
}

export class MultipleChoiceGrader implements QuestionGrader {
  readonly type = 'MULTIPLE_CHOICE';
  isCorrect(question: GradableQuestion, answer: AnswerValue | null): boolean {
    if (!Array.isArray(answer) || !Array.isArray(question.correctAnswer)) return false;
    const given = new Set(answer);
    const expected = new Set(question.correctAnswer);
    return given.size === expected.size && [...expected].every((id) => given.has(id));
  }
}

export class TrueFalseGrader implements QuestionGrader {
  readonly type = 'TRUE_FALSE';
  isCorrect(question: GradableQuestion, answer: AnswerValue | null): boolean {
    return typeof answer === 'boolean' && answer === question.correctAnswer;
  }
}

export class NumericGrader implements QuestionGrader {
  readonly type = 'NUMERIC';
  isCorrect(question: GradableQuestion, answer: AnswerValue | null): boolean {
    if (typeof answer !== 'number' || !Number.isFinite(answer)) return false;
    if (typeof question.correctAnswer !== 'number') return false;
    // Petite marge pour les erreurs d'arrondi des nombres à virgule (0,1 + 0,2).
    const tolerance = (question.tolerance ?? 0) + 1e-9;
    return Math.abs(answer - question.correctAnswer) <= tolerance;
  }
}

/** Choisit le bon correcteur selon le type de question. */
export class GraderRegistry {
  private readonly graders = new Map<QuestionType, QuestionGrader>();

  constructor(graders: QuestionGrader[]) {
    for (const grader of graders) this.graders.set(grader.type, grader);
  }

  isCorrect(question: GradableQuestion, answer: AnswerValue | null): boolean {
    const grader = this.graders.get(question.type);
    if (!grader) throw new Error(`Aucun correcteur pour le type ${question.type}.`);
    return grader.isCorrect(question, answer);
  }
}

export function defaultGraders(): GraderRegistry {
  return new GraderRegistry([
    new SingleChoiceGrader(),
    new MultipleChoiceGrader(),
    new TrueFalseGrader(),
    new NumericGrader(),
  ]);
}
