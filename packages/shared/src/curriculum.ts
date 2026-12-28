import { z } from 'zod';
import { diagnosticBundleSchema, examBundleSchema, quizBundleSchema } from './assessments.js';
import type { SubmissionStatus } from './projects.js';

/** Parcours : types de réponse et schémas d'administration (PAR-01 à PAR-03, ADM-01, ADM-05). */

/** Formation proposée par défaut : la plateforme n'en contient qu'une au départ. */
export const DEFAULT_COURSE_SLUG = 'parcours-master-ia';

export const CONTENT_STATUSES = ['DRAFT', 'PUBLISHED'] as const;
export type ContentStatus = (typeof CONTENT_STATUSES)[number];

export const RESOURCE_TYPES = ['COURSE', 'BOOK', 'VIDEO', 'ARTICLE', 'TOOL', 'OTHER'] as const;
export type ResourceType = (typeof RESOURCE_TYPES)[number];

export type BlockState = 'LOCKED' | 'OPEN';

export interface WeekSummary {
  id: string;
  number: number;
  title: string;
  estimatedHours: number | null;
  status: ContentStatus;
  completed: boolean;
}

export interface BlockSummary {
  id: string;
  number: number;
  title: string;
  objective: string;
  hasProject: boolean;
  status: ContentStatus;
  state: BlockState;
  /** Examen de bilan publié, et réussi par l'apprenant (TEST-02, RG-10). */
  hasExam: boolean;
  examPassed: boolean;
  /** Projet de fin de bloc publié, et statut de mon dernier dépôt (PROJ-01, PROJ-05). */
  project: { id: string; title: string; status: SubmissionStatus | null } | null;
  weeks: WeekSummary[];
}

export interface CourseOverview {
  slug: string;
  title: string;
  description: string;
  /** Test de diagnostic : publié ? déjà passé ? (TEST-01, RG-04). */
  diagnostic: { available: boolean; done: boolean };
  blocks: BlockSummary[];
}

export interface ResourceDto {
  id: string;
  title: string;
  url: string;
  type: ResourceType;
  language: string;
  position: number;
}

export interface ExerciseDto {
  id: string;
  /** Cours après lequel l'exercice s'affiche ; nul : exercice de la semaine. */
  lessonId: string | null;
  position: number;
  statementMarkdown: string;
  solutionMarkdown: string;
  version: number;
}

/** Résumé audio d'un cours : fichier MP3 hébergé (Cloudflare R2), durée et transcription. */
export interface LessonAudio {
  url: string;
  durationSeconds: number;
  transcript: string;
}

/** Vidéo d'introduction d'un cours : MP4 hébergé (Cloudflare R2), durée, taille et sous-titres WebVTT. */
export interface LessonVideo {
  url: string;
  durationSeconds: number;
  sizeBytes: number;
  subtitlesVtt: string;
}

/** Un cours de la semaine (Cours 1, Cours 2…), avec son contenu. */
export interface LessonDto {
  id: string;
  position: number;
  title: string;
  estimatedMinutes: number | null;
  contentMarkdown: string;
  version: number;
  /** Résumé audio, quand il a été généré. */
  audio: LessonAudio | null;
  /** Vidéo d'introduction, quand elle a été générée. */
  video: LessonVideo | null;
  /** Marqué comme terminé par l'apprenant. */
  completed: boolean;
}

/** Avancement de l'apprenant sur une semaine (PAR-04, RG-02). */
export interface WeekProgressDto {
  lessonsCompleted: number;
  lessonsTotal: number;
  labDone: boolean;
  quizPassed: boolean;
  bestQuizScore: number | null;
  completed: boolean;
}

export interface WeekDetail {
  id: string;
  number: number;
  title: string;
  objective: string;
  estimatedHours: number | null;
  /** Les cours, dans l'ordre conseillé ; leurs exercices sont dans `exercises` (lessonId). */
  lessons: LessonDto[];
  labMarkdown: string;
  version: number;
  status: ContentStatus;
  block: { id: string; number: number; title: string };
  resources: ResourceDto[];
  exercises: ExerciseDto[];
  previousWeekNumber: number | null;
  nextWeekNumber: number | null;
  /** Vrai si la semaine a un quiz publié (sinon, le TP suffit pour la terminer). */
  hasQuiz: boolean;
  progress: WeekProgressDto;
}

// ---------- Schémas d'administration ----------

const markdown = z
  .string()
  .max(200_000, { message: 'Contenu trop long (200 000 caractères au plus).' });
const title = z.string().trim().min(2, { message: 'Titre trop court.' }).max(200);

export const blockUpdateSchema = z
  .object({
    title,
    objective: z.string().trim().min(2).max(2000),
    hasProject: z.boolean(),
    status: z.enum(CONTENT_STATUSES),
  })
  .partial();

/** Champs d'une semaine, sans valeurs par défaut (une modification partielle ne doit rien effacer). */
const weekFields = {
  number: z.int().min(1).max(500),
  title,
  objective: z.string().trim().min(2).max(2000),
  estimatedHours: z.int().min(1).max(40).nullable(),
  labMarkdown: markdown,
  status: z.enum(CONTENT_STATUSES),
};

export const weekCreateSchema = z.object({
  blockId: z.uuid(),
  ...weekFields,
  estimatedHours: weekFields.estimatedHours.default(null),
  labMarkdown: weekFields.labMarkdown.default(''),
  status: weekFields.status.default('DRAFT'),
});

export const weekUpdateSchema = z.object(weekFields).partial();

export const resourceInputSchema = z.object({
  title,
  url: z.url({ protocol: /^https?$/, message: 'Adresse web invalide (http ou https).' }),
  type: z.enum(RESOURCE_TYPES),
  language: z.string().trim().min(2).max(8).default('fr'),
});

export const exerciseInputSchema = z.object({
  statementMarkdown: markdown.min(1, { message: 'Énoncé obligatoire.' }),
  solutionMarkdown: markdown.min(1, { message: 'Correction obligatoire.' }),
  /** Cours de la même semaine après lequel l'exercice s'affiche ; nul : exercice de la semaine. */
  lessonId: z.uuid({ message: 'Cours invalide.' }).nullable().default(null),
});

const lessonFields = {
  title,
  estimatedMinutes: z
    .int({ message: 'Durée en minutes, nombre entier.' })
    .min(5, { message: 'Durée entre 5 et 600 minutes.' })
    .max(600, { message: 'Durée entre 5 et 600 minutes.' })
    .nullable()
    .default(null),
  contentMarkdown: markdown.min(1, { message: 'Le contenu du cours est vide.' }),
};

export const lessonInputSchema = z.object(lessonFields);

/** Nouvel ordre des cours d'une semaine : tous ses cours, chacun une fois. */
export const lessonOrderSchema = z.object({
  lessonIds: z
    .array(z.uuid())
    .min(1)
    .max(30)
    .refine((ids) => new Set(ids).size === ids.length, { message: 'Cours en double.' }),
});

/** Exercice tel qu'à l'import : rattaché au cours qui le contient dans le fichier. */
const bundleExerciseSchema = exerciseInputSchema.omit({ lessonId: true });

export const lessonAudioSchema = z.object({
  url: z.url({ protocol: /^https$/, message: 'Adresse audio en https.' }).max(500),
  durationSeconds: z.number().positive().max(3600),
  transcript: z.string().trim().min(1).max(20_000),
});

export const lessonVideoSchema = z.object({
  url: z.url({ protocol: /^https$/, message: 'Adresse vidéo en https.' }).max(500),
  durationSeconds: z.number().positive().max(3600),
  sizeBytes: z.number().int().positive().max(500_000_000),
  subtitlesVtt: z.string().trim().startsWith('WEBVTT').max(50_000),
});

const bundleLessonSchema = z.object({
  ...lessonFields,
  exercises: z.array(bundleExerciseSchema).max(30).default([]),
  audio: lessonAudioSchema.nullable().default(null),
  video: lessonVideoSchema.nullable().default(null),
});

/** Fichier d'import produit par `npm run content:bundle` à partir du dossier content/. */
export const contentBundleSchema = z.object({
  weeks: z
    .array(
      z
        .object({
          blockNumber: z.int().min(0).max(50),
          number: z.int().min(1).max(500),
          title,
          objective: z.string().trim().min(2).max(2000),
          estimatedHours: z.int().min(1).max(40).nullable().default(null),
          lessons: z.array(bundleLessonSchema).max(30).default([]),
          /** Ancien format (une seule leçon) : devient un cours unique, titré comme la semaine. */
          lessonMarkdown: markdown.optional(),
          labMarkdown: markdown.default(''),
          resources: z.array(resourceInputSchema).default([]),
          /** Exercices de la semaine sans cours (en plus de ceux rattachés à un cours). */
          exercises: z.array(bundleExerciseSchema).default([]),
          quiz: quizBundleSchema.optional(),
        })
        .refine((w) => !(w.lessonMarkdown !== undefined && w.lessons.length > 0), {
          message: 'Une semaine a soit des cours, soit une leçon unique, pas les deux.',
        })
        .transform(({ lessonMarkdown, ...week }) => ({
          ...week,
          lessons:
            week.lessons.length > 0 || !lessonMarkdown?.trim()
              ? week.lessons
              : [
                  {
                    title: week.title,
                    estimatedMinutes: null,
                    contentMarkdown: lessonMarkdown,
                    // Les exercices d'un fichier à l'ancien format suivent l'unique cours.
                    exercises: week.exercises,
                    audio: null,
                    video: null,
                  },
                ],
          exercises: week.lessons.length > 0 || !lessonMarkdown?.trim() ? week.exercises : [],
        })),
    )
    .min(1, { message: 'Le fichier ne contient aucune semaine.' })
    .max(100),
  diagnostic: diagnosticBundleSchema.optional(),
  exams: z
    .array(examBundleSchema)
    .max(20)
    .refine((list) => new Set(list.map((e) => e.blockNumber)).size === list.length, {
      message: 'Deux examens pour le même bloc.',
    })
    .default([]),
});

export const importRequestSchema = z.object({
  dryRun: z.boolean().default(true),
  bundle: contentBundleSchema,
});

export type BlockUpdateInput = z.infer<typeof blockUpdateSchema>;
export type WeekCreateInput = z.infer<typeof weekCreateSchema>;
export type WeekUpdateInput = z.infer<typeof weekUpdateSchema>;
export type ResourceInput = z.infer<typeof resourceInputSchema>;
export type ExerciseInput = z.infer<typeof exerciseInputSchema>;
export type ExerciseFormInput = z.input<typeof exerciseInputSchema>;
export type LessonInput = z.infer<typeof lessonInputSchema>;
export type LessonFormInput = z.input<typeof lessonInputSchema>;
export type BundleLesson = z.infer<typeof bundleLessonSchema>;
export type BundleExercise = z.infer<typeof bundleExerciseSchema>;
export type ContentBundle = z.infer<typeof contentBundleSchema>;
export type ContentBundleInput = z.input<typeof contentBundleSchema>;
export type ImportRequest = z.infer<typeof importRequestSchema>;

export type ImportAction = 'CREATE' | 'UPDATE' | 'UNCHANGED';

export interface ImportReport {
  dryRun: boolean;
  weeks: {
    number: number;
    title: string;
    action: ImportAction;
    newWeekVersion: number | null;
    /** Nombre de cours de la semaine dans le fichier. */
    lessons: number;
    quizQuestions: number;
  }[];
  /** Évaluations hors semaines : diagnostic et examens de bilan. */
  assessments: { label: string; action: ImportAction; questions: number }[];
  created: number;
  updated: number;
  unchanged: number;
}

/** Vue d'administration d'une semaine (inclut les brouillons). */
export interface AdminWeekDetail extends WeekDetail {
  updatedAt: string;
}
