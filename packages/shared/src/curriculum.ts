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
  position: number;
  statementMarkdown: string;
  solutionMarkdown: string;
  version: number;
}

/** Avancement de l'apprenant sur une semaine (PAR-04, RG-02). */
export interface WeekProgressDto {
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
  lessonMarkdown: string;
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
  lessonMarkdown: markdown,
  labMarkdown: markdown,
  status: z.enum(CONTENT_STATUSES),
};

export const weekCreateSchema = z.object({
  blockId: z.uuid(),
  ...weekFields,
  estimatedHours: weekFields.estimatedHours.default(null),
  lessonMarkdown: weekFields.lessonMarkdown.default(''),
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
});

/** Fichier d'import produit par `pnpm content:bundle` à partir du dossier content/. */
export const contentBundleSchema = z.object({
  weeks: z
    .array(
      z.object({
        blockNumber: z.int().min(0).max(50),
        number: z.int().min(1).max(500),
        title,
        objective: z.string().trim().min(2).max(2000),
        estimatedHours: z.int().min(1).max(40).nullable().default(null),
        lessonMarkdown: markdown,
        labMarkdown: markdown.default(''),
        resources: z.array(resourceInputSchema).default([]),
        exercises: z.array(exerciseInputSchema).default([]),
        quiz: quizBundleSchema.optional(),
      }),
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
