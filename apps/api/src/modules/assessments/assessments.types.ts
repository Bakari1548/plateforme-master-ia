import type {
  AnswerValue,
  AssessmentType,
  Choice,
  Difficulty,
  DrawRule,
  QuestionType,
} from '@mia/shared';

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
  /** Semaine de rattachement (quiz, examens) : sert au rapport « semaines à revoir ». */
  weekNumber: number | null;
  weekTitle: string | null;
}

/** Quiz d'une semaine, test de diagnostic ou examen de bilan d'un bloc. */
export interface AssessmentRecord {
  id: string;
  type: AssessmentType;
  title: string;
  weekId: string | null;
  weekNumber: number | null;
  blockId: string | null;
  blockNumber: number | null;
  passThreshold: number;
  durationMinutes: number | null;
  retryDelayHours: number | null;
  drawRules: DrawRule[] | null;
  status: 'DRAFT' | 'PUBLISHED';
  /** Questions actives (pour un examen : la banque où l'on tire), dans l'ordre. */
  questions: QuestionRecord[];
}

/** Ancien nom, du temps où seuls les quiz existaient. */
export type QuizRecord = AssessmentRecord;

/** Copie figée d'une question au début d'une tentative : les scores passés ne changent jamais (RG-12). */
export interface QuestionSnapshot {
  type: QuestionType;
  prompt: string;
  /** Dans l'ordre présenté à l'apprenant (mélangé). */
  choices: Choice[] | null;
  correctAnswer: AnswerValue;
  tolerance: number | null;
  explanation: string;
  theme: string;
  /** Absents des copies faites avant les examens. */
  weekNumber?: number | null;
  weekTitle?: string | null;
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
  startedAt: Date;
  expiresAt: Date | null;
  submittedAt: Date | null;
  scorePercent: number | null;
  passed: boolean | null;
  answers: StoredAnswer[];
}

export interface NewAttempt {
  userId: string;
  assessmentId: string;
  startedAt: Date;
  expiresAt: Date | null;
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
  /** Tentatives corrigées. */
  count: number;
  lastAttemptId: string | null;
  lastSubmittedAt: Date | null;
  lastPassed: boolean | null;
  /** Tentative commencée et pas encore corrigée (au plus une à la fois). */
  ongoing: { id: string; expiresAt: Date | null } | null;
}
