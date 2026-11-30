import type { AnswerValue, Choice, Difficulty, QuestionType } from '@mia/shared';

export interface QuestionRecord {
  id: string;
  type: QuestionType;
  theme: string;
  difficulty: Difficulty;
  prompt: string;
  choices: Choice[] | null;
  correctAnswer: AnswerValue;
  tolerance: number | null;
  explanation: string;
  version: number;
}

export interface QuizRecord {
  id: string;
  type: 'QUIZ' | 'DIAGNOSTIC' | 'EXAM';
  title: string;
  weekId: string | null;
  weekNumber: number | null;
  passThreshold: number;
  status: 'DRAFT' | 'PUBLISHED';
  /** Questions actives, dans l'ordre du quiz. */
  questions: QuestionRecord[];
}

/** Copie figée d'une question au début d'une tentative : les scores passés ne changent jamais (RG-12). */
export interface QuestionSnapshot {
  type: QuestionType;
  prompt: string;
  choices: Choice[] | null;
  correctAnswer: AnswerValue;
  tolerance: number | null;
  explanation: string;
  theme: string;
}

export interface StoredAnswer {
  questionId: string;
  position: number;
  snapshot: QuestionSnapshot;
  answer: AnswerValue | null;
  isCorrect: boolean | null;
}

export interface StoredAttempt {
  id: string;
  userId: string;
  assessmentId: string;
  submittedAt: Date | null;
  scorePercent: number | null;
  passed: boolean | null;
  answers: StoredAnswer[];
}

export interface NewAttempt {
  userId: string;
  assessmentId: string;
  startedAt: Date;
  answers: {
    questionId: string;
    questionVersion: number;
    position: number;
    snapshot: QuestionSnapshot;
  }[];
}

export interface AttemptGrading {
  submittedAt: Date;
  scorePercent: number;
  passed: boolean;
  answers: { questionId: string; answer: AnswerValue | null; isCorrect: boolean }[];
}

export interface AttemptStats {
  bestScore: number | null;
  passed: boolean;
  count: number;
  lastAttemptId: string | null;
}
