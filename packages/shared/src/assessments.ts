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

export const ASSESSMENT_TYPES = ['QUIZ', 'DIAGNOSTIC', 'EXAM'] as const;
export type AssessmentType = (typeof ASSESSMENT_TYPES)[number];

/** Seuil de réussite par défaut d'un quiz hebdomadaire (RG-02). */
export const DEFAULT_QUIZ_PASS_THRESHOLD = 70;

/** Examen de bilan (RG-05, RG-06) : 70 % (86 % pour le bloc 1), 60 min, 48 h avant de retenter. */
export const DEFAULT_EXAM_PASS_THRESHOLD = 70;
export const BLOCK_1_EXAM_PASS_THRESHOLD = 86;
export const DEFAULT_EXAM_DURATION_MINUTES = 60;
export const DEFAULT_EXAM_RETRY_DELAY_HOURS = 48;
/** Délai de grâce après l'heure limite d'un examen, pour un envoi parti juste à temps. */
export const EXAM_GRACE_SECONDS = 30;

/** Classement par domaine du test de diagnostic (RG-04). */
export const DIAGNOSTIC_LEVELS = ['MASTERED', 'TO_REVIEW', 'TO_LEARN'] as const;
export type DiagnosticLevel = (typeof DIAGNOSTIC_LEVELS)[number];
export const DIAGNOSTIC_LEVEL_LABELS: Record<DiagnosticLevel, string> = {
  MASTERED: 'Maîtrisé',
  TO_REVIEW: 'À revoir',
  TO_LEARN: 'À apprendre',
};

/** RG-04 : tout juste = maîtrisé ; au moins la moitié = à revoir ; sinon à apprendre. */
export function diagnosticLevel(correct: number, total: number): DiagnosticLevel {
  if (total > 0 && correct === total) return 'MASTERED';
  if (correct * 2 >= total) return 'TO_REVIEW';
  return 'TO_LEARN';
}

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
  /** Examens : semaine dont la question relève, pour le rapport « semaines à revoir » (TEST-04). */
  weekNumber: z.int().min(1).max(500).nullable().optional(),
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

export const drawRuleSchema = z.object({
  theme: z.string().trim().min(2, { message: 'Thème obligatoire.' }).max(120),
  count: z.int().min(1, { message: 'Au moins une question.' }).max(100),
});
export type DrawRule = z.infer<typeof drawRuleSchema>;

const drawRules = z
  .array(drawRuleSchema)
  .max(30)
  .refine((rules) => new Set(rules.map((r) => r.theme)).size === rules.length, {
    message: 'Un thème apparaît deux fois dans la répartition.',
  });

/** Réglages d'une évaluation ; chaque type n'utilise que les siens (durée, délai et tirage : examens). */
export const assessmentSettingsSchema = z
  .object({
    passThreshold: z.int().min(0).max(100),
    status: z.enum(['DRAFT', 'PUBLISHED']),
    durationMinutes: z.int().min(5).max(600),
    retryDelayHours: z.int().min(0).max(720),
    drawRules,
  })
  .partial();
export type AssessmentSettingsInput = z.infer<typeof assessmentSettingsSchema>;

export const quizSettingsSchema = assessmentSettingsSchema.pick({
  passThreshold: true,
  status: true,
});
export type QuizSettingsInput = z.infer<typeof quizSettingsSchema>;

/** Quiz d'une semaine dans le fichier d'import. */
export const quizBundleSchema = z.object({
  passThreshold: z.int().min(1).max(100).default(DEFAULT_QUIZ_PASS_THRESHOLD),
  questions: z.array(questionInputSchema).min(1).max(40),
});

export type QuizBundle = z.infer<typeof quizBundleSchema>;

/** Test de diagnostic dans le fichier d'import : le thème de chaque question est son domaine. */
export const diagnosticBundleSchema = z.object({
  questions: z.array(questionInputSchema).min(1).max(200),
});
export type DiagnosticBundle = z.infer<typeof diagnosticBundleSchema>;

/** Examen de bilan d'un bloc : réglages, répartition par thème et banque de questions. */
export const examBundleSchema = z
  .object({
    blockNumber: z.int().min(0).max(50),
    passThreshold: z.int().min(1).max(100).default(DEFAULT_EXAM_PASS_THRESHOLD),
    durationMinutes: z.int().min(5).max(600).default(DEFAULT_EXAM_DURATION_MINUTES),
    retryDelayHours: z.int().min(0).max(720).default(DEFAULT_EXAM_RETRY_DELAY_HOURS),
    drawRules: drawRules.min(1, { message: 'Indiquez la répartition des questions par thème.' }),
    questions: z.array(questionInputSchema).min(1).max(500),
  })
  .superRefine((exam, ctx) => {
    for (const rule of exam.drawRules) {
      const available = exam.questions.filter((q) => q.theme === rule.theme).length;
      if (available < rule.count) {
        ctx.addIssue({
          code: 'custom',
          path: ['drawRules'],
          message: `Bloc ${exam.blockNumber} : ${rule.count} question(s) « ${rule.theme} » à tirer, mais ${available} dans la banque.`,
        });
      }
    }
  });
export type ExamBundle = z.infer<typeof examBundleSchema>;

// ---------- Passage d'un quiz ----------

const answerValueSchema = z.union([
  z.string().max(100),
  z.array(z.string().max(100)).max(20),
  z.boolean(),
  z.number().finite(),
]);

export const saveAnswerSchema = z.object({ answer: answerValueSchema.nullable() });
export type SaveAnswerInput = z.infer<typeof saveAnswerSchema>;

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

/** Tentative en cours, au départ ou à la reprise : réponses déjà enregistrées comprises. */
export interface StartedAttempt {
  attemptId: string;
  kind: AssessmentType;
  title: string;
  /** Heure limite (examens), fixée par le serveur : recharger la page ne redonne pas de temps. */
  expiresAt: string | null;
  questions: AttemptQuestion[];
  answers: Record<string, AnswerValue | null>;
}

/** Résultat par thème (domaine pour le diagnostic), pour le rapport (TEST-01, TEST-04). */
export interface ThemeResult {
  theme: string;
  correct: number;
  total: number;
  percent: number;
  /** Diagnostic seulement (RG-04). */
  level: DiagnosticLevel | null;
}

export interface AttemptReport {
  byTheme: ThemeResult[];
  /** Semaines des questions manquées (examens), dans l'ordre du parcours. */
  weeksToReview: { number: number; title: string }[];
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
  kind: AssessmentType;
  title: string;
  weekNumber: number | null;
  blockNumber: number | null;
  scorePercent: number;
  passed: boolean;
  passThreshold: number;
  submittedAt: string;
  /** Vrai si l'examen a été clos à l'heure limite plutôt qu'envoyé. */
  closedByTimeout: boolean;
  /** Examen échoué : date à partir de laquelle retenter (RG-06). */
  nextAttemptAt: string | null;
  report: AttemptReport;
  questions: QuestionResult[];
}

/** Test de diagnostic pour l'apprenant (TEST-01, RG-04). */
export interface DiagnosticInfo {
  assessmentId: string;
  title: string;
  questionCount: number;
  status: 'NOT_STARTED' | 'IN_PROGRESS' | 'DONE';
  ongoingAttemptId: string | null;
  /** Tentative corrigée (le diagnostic ne se passe qu'une fois). */
  attemptId: string | null;
  profile: ThemeResult[] | null;
}

/** Examen de bilan d'un bloc pour l'apprenant (TEST-02, RG-05, RG-06). */
export interface ExamInfo {
  assessmentId: string;
  title: string;
  blockNumber: number;
  questionCount: number;
  durationMinutes: number;
  passThreshold: number;
  retryDelayHours: number;
  status: 'AVAILABLE' | 'IN_PROGRESS' | 'WAITING' | 'PASSED';
  ongoing: { attemptId: string; expiresAt: string } | null;
  nextAttemptAt: string | null;
  bestScore: number | null;
  attemptCount: number;
  lastAttemptId: string | null;
}

/** Une ligne de l'historique de l'apprenant (PRO-02). */
/** Entrée de l'historique (PRO-02) : tentative corrigée ou version de projet évaluée. */
export interface HistoryEntry {
  /** Identifiant de la tentative, ou du dépôt pour un projet. */
  attemptId: string;
  title: string;
  type: 'QUIZ' | 'DIAGNOSTIC' | 'EXAM' | 'PROJECT';
  /** Page où revoir le résultat. */
  href: string;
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

/** Évaluation vue par l'administration : quiz d'une semaine, diagnostic ou examen d'un bloc. */
export interface AdminAssessment {
  assessmentId: string | null;
  type: AssessmentType;
  title: string;
  passThreshold: number;
  status: 'DRAFT' | 'PUBLISHED';
  durationMinutes: number | null;
  retryDelayHours: number | null;
  drawRules: DrawRule[] | null;
  questions: AdminQuestion[];
  /** Questions disponibles par thème, et nombre à tirer (examens). */
  themes: { theme: string; available: number; required: number }[];
}

/** Ancien nom, gardé pour les écrans du quiz hebdomadaire. */
export type AdminQuiz = AdminAssessment;
