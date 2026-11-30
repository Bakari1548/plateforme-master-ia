import { z } from 'zod';

/** Quiz et questions (QUIZ-01 à QUIZ-04, ADM-02, RG-03, RG-12). */

export const QUESTION_TYPES = [
  'SINGLE_CHOICE',
  'MULTIPLE_CHOICE',
  'TRUE_FALSE',
  'NUMERIC',
] as const;
export type QuestionType = (typeof QUESTION_TYPES)[number];

export const DIFFICULTIES = ['EASY', 'MEDIUM', 'HARD'] as const;
export type Difficulty = (typeof DIFFICULTIES)[number];

export const QUESTION_TYPE_LABELS: Record<QuestionType, string> = {
  SINGLE_CHOICE: 'Choix unique',
  MULTIPLE_CHOICE: 'Choix multiples',
  TRUE_FALSE: 'Vrai ou faux',
  NUMERIC: 'Réponse numérique',
};

/** Seuil de réussite par défaut d'un quiz hebdomadaire (RG-02). */
export const DEFAULT_QUIZ_PASS_THRESHOLD = 70;

export interface Choice {
  id: string;
  text: string;
}

/** Réponse donnée ou attendue, selon le type : identifiant, liste d'identifiants, booléen ou nombre. */
export type AnswerValue = string | string[] | boolean | number;

// ---------- Schéma d'une question (création, modification, import) ----------

const choiceSchema = z.object({
  id: z.string().trim().min(1).max(8),
  text: z.string().trim().min(1, { message: 'Un choix ne peut pas être vide.' }).max(2000),
});

const base = {
  theme: z.string().trim().min(2, { message: 'Thème obligatoire.' }).max(120),
  difficulty: z.enum(DIFFICULTIES).default('MEDIUM'),
  prompt: z.string().trim().min(1, { message: 'Énoncé obligatoire.' }).max(20_000),
  explanation: z.string().trim().min(1, { message: 'Explication obligatoire.' }).max(20_000),
};

const choices = z
  .array(choiceSchema)
  .min(2, { message: 'Au moins deux choix.' })
  .max(8, { message: 'Huit choix au plus.' })
  .refine((list) => new Set(list.map((c) => c.id)).size === list.length, {
    message: 'Deux choix ont le même identifiant.',
  });

export const questionInputSchema = z
  .discriminatedUnion('type', [
    z.object({
      ...base,
      type: z.literal('SINGLE_CHOICE'),
      choices,
      correctAnswer: z.string().min(1),
    }),
    z.object({
      ...base,
      type: z.literal('MULTIPLE_CHOICE'),
      choices,
      correctAnswer: z.array(z.string().min(1)).min(1, { message: 'Au moins une bonne réponse.' }),
    }),
    z.object({ ...base, type: z.literal('TRUE_FALSE'), correctAnswer: z.boolean() }),
    z.object({
      ...base,
      type: z.literal('NUMERIC'),
      correctAnswer: z.number().finite(),
      tolerance: z.number().min(0).max(1e9).default(0),
    }),
  ])
  .superRefine((q, ctx) => {
    if (q.type === 'SINGLE_CHOICE' && !q.choices.some((c) => c.id === q.correctAnswer)) {
      ctx.addIssue({
        code: 'custom',
        path: ['correctAnswer'],
        message: 'La bonne réponse doit être un des choix.',
      });
    }
    if (q.type === 'MULTIPLE_CHOICE') {
      const ids = new Set(q.choices.map((c) => c.id));
      if (!q.correctAnswer.every((id) => ids.has(id))) {
        ctx.addIssue({
          code: 'custom',
          path: ['correctAnswer'],
          message: 'Les bonnes réponses doivent être des choix.',
        });
      }
    }
  });

export type QuestionInput = z.infer<typeof questionInputSchema>;

export const quizSettingsSchema = z
  .object({
    passThreshold: z.int().min(1).max(100),
    status: z.enum(['DRAFT', 'PUBLISHED']),
  })
  .partial();
export type QuizSettingsInput = z.infer<typeof quizSettingsSchema>;

/** Quiz d'une semaine dans le fichier d'import. */
export const quizBundleSchema = z.object({
  passThreshold: z.int().min(1).max(100).default(DEFAULT_QUIZ_PASS_THRESHOLD),
  questions: z.array(questionInputSchema).min(1).max(40),
});

export type QuizBundle = z.infer<typeof quizBundleSchema>;

// ---------- Passage d'un quiz ----------

const answerValueSchema = z.union([
  z.string().max(100),
  z.array(z.string().max(100)).max(20),
  z.boolean(),
  z.number().finite(),
]);

export const submitAttemptSchema = z.object({
  answers: z
    .array(z.object({ questionId: z.uuid(), answer: answerValueSchema.nullable() }))
    .max(200),
});
export type SubmitAttemptInput = z.infer<typeof submitAttemptSchema>;

/** Informations d'un quiz pour l'apprenant (QUIZ-01). */
export interface QuizInfo {
  assessmentId: string;
  title: string;
  passThreshold: number;
  questionCount: number;
  bestScore: number | null;
  passed: boolean;
  attemptCount: number;
  lastAttemptId: string | null;
}

/** Question telle qu'envoyée pendant le quiz : jamais la bonne réponse (NF-02). */
export interface AttemptQuestion {
  questionId: string;
  position: number;
  type: QuestionType;
  prompt: string;
  choices: Choice[] | null;
}

export interface StartedAttempt {
  attemptId: string;
  title: string;
  questions: AttemptQuestion[];
}

export interface QuestionResult extends AttemptQuestion {
  answer: AnswerValue | null;
  correctAnswer: AnswerValue;
  tolerance: number | null;
  isCorrect: boolean;
  explanation: string;
}

/** Résultat détaillé d'une tentative corrigée (QUIZ-03). */
export interface AttemptResult {
  attemptId: string;
  title: string;
  weekNumber: number | null;
  scorePercent: number;
  passed: boolean;
  passThreshold: number;
  submittedAt: string;
  questions: QuestionResult[];
}

/** Une ligne de l'historique de l'apprenant (PRO-02). */
export interface HistoryEntry {
  attemptId: string;
  title: string;
  type: 'QUIZ' | 'DIAGNOSTIC' | 'EXAM';
  weekNumber: number | null;
  scorePercent: number;
  passed: boolean;
  submittedAt: string;
}

// ---------- Administration ----------

export type AdminQuestion = QuestionInput & {
  id: string;
  version: number;
  position: number;
};

export interface AdminQuiz {
  assessmentId: string | null;
  passThreshold: number;
  status: 'DRAFT' | 'PUBLISHED';
  questions: AdminQuestion[];
}
