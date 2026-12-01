import { z } from 'zod';

/** Statuts d'un dépôt de projet (PROJ-05). */
export const SUBMISSION_STATUSES = [
  'DRAFT',
  'SUBMITTED',
  'IN_REVIEW',
  'CHANGES_REQUESTED',
  'VALIDATED',
] as const;
export type SubmissionStatus = (typeof SUBMISSION_STATUSES)[number];
export const SUBMISSION_STATUS_LABELS: Record<SubmissionStatus, string> = {
  DRAFT: 'Brouillon',
  SUBMITTED: 'Déposé',
  IN_REVIEW: 'En correction',
  CHANGES_REQUESTED: 'À corriger',
  VALIDATED: 'Validé',
};

/** Mode de correction de la formation (RG-08). */
export const REVIEW_MODES = ['SOLO', 'REVIEWER_REQUIRED'] as const;
export type ReviewMode = (typeof REVIEW_MODES)[number];
export const REVIEW_MODE_LABELS: Record<ReviewMode, string> = {
  SOLO: 'Mode solo : l’auto-évaluation suffit',
  REVIEWER_REQUIRED: 'Correcteur obligatoire',
};

/** Note minimale par défaut, sur 100 (RG-07). */
export const DEFAULT_PROJECT_PASS_SCORE = 60;
/** Taille maximale du rapport PDF. */
export const MAX_REPORT_BYTES = 5 * 1024 * 1024;

const httpUrl = (message: string) =>
  z
    .string()
    .trim()
    .max(500)
    .refine((value) => /^https?:\/\/[^\s]+$/i.test(value), { message });

/** Dépôt (PROJ-02) : lien GitHub obligatoire, lien de démo facultatif. Le rapport PDF s'envoie à part. */
export const submissionInputSchema = z.object({
  githubUrl: z
    .string()
    .trim()
    .max(500)
    .refine((value) => /^https:\/\/github\.com\/[\w.-]+\/[\w.-]+\/?$/i.test(value), {
      message: 'Lien attendu : https://github.com/utilisateur/depot',
    }),
  demoUrl: httpUrl('Lien attendu : https://…').nullable().optional(),
});
export type SubmissionInput = z.infer<typeof submissionInputSchema>;

/** Notes par critère de la grille (auto-évaluation PROJ-03, correction PROJ-04). */
export const reviewInputSchema = z.object({
  scores: z
    .array(z.object({ criterionId: z.uuid(), points: z.number().min(0).max(1000) }))
    .min(1)
    .max(50),
  comment: z.string().trim().max(10_000).optional(),
});
export type ReviewInput = z.infer<typeof reviewInputSchema>;

export interface RubricCriterionDto {
  id: string;
  label: string;
  description: string | null;
  maxPoints: number;
  required: boolean;
  position: number;
}

export interface ReviewDto {
  id: string;
  type: 'SELF' | 'REVIEWER';
  authorName: string;
  comment: string | null;
  totalPoints: number;
  maxPoints: number;
  /** Note ramenée sur 100. */
  scorePercent: number;
  /** RG-07 : note suffisante et aucun critère obligatoire à zéro. */
  passed: boolean;
  scores: { criterionId: string; points: number }[];
  createdAt: string;
}

export interface SubmissionDto {
  id: string;
  version: number;
  status: SubmissionStatus;
  githubUrl: string;
  demoUrl: string | null;
  report: { name: string; size: number } | null;
  submittedAt: string | null;
  createdAt: string;
  selfReview: ReviewDto | null;
  /** Corrections d'un correcteur. */
  reviews: ReviewDto[];
}

/** Projet de fin de bloc vu par l'apprenant (PROJ-01). */
export interface ProjectDto {
  id: string;
  blockNumber: number;
  blockTitle: string;
  title: string;
  statementMarkdown: string;
  deliverablesMarkdown: string;
  passScore: number;
  criteria: RubricCriterionDto[];
  reviewMode: ReviewMode;
  /** Mes versions, la plus récente d'abord. */
  submissions: SubmissionDto[];
  /** Une nouvelle version est possible (aucun dépôt, ou dernier dépôt « à corriger »). */
  canCreateVersion: boolean;
}

/** File des dépôts à corriger (PROJ-04). */
export interface ReviewerQueueItem {
  submissionId: string;
  projectTitle: string;
  blockNumber: number;
  learnerName: string;
  version: number;
  status: SubmissionStatus;
  submittedAt: string | null;
}

export interface ReviewerSubmissionDto {
  submission: SubmissionDto;
  project: Pick<ProjectDto, 'id' | 'title' | 'blockNumber' | 'passScore' | 'criteria'> & {
    deliverablesMarkdown: string;
  };
  learnerName: string;
  /** Le correcteur peut noter ce dépôt (déposé ou en correction, et pas le sien hors mode solo). */
  canReview: boolean;
}

// ---------- Administration ----------

export const projectInputSchema = z.object({
  title: z
    .string()
    .trim()
    .min(3, { message: 'Titre de 3 caractères au moins.' })
    .max(200, { message: 'Titre de 200 caractères au plus.' }),
  statementMarkdown: z.string().trim().min(1, { message: 'Énoncé obligatoire.' }).max(100_000),
  deliverablesMarkdown: z
    .string()
    .trim()
    .min(1, { message: 'Livrables obligatoires.' })
    .max(20_000),
  passScore: z
    .int({ message: 'Nombre entier attendu.' })
    .min(1, { message: 'Seuil entre 1 et 100.' })
    .max(100, { message: 'Seuil entre 1 et 100.' })
    .default(DEFAULT_PROJECT_PASS_SCORE),
  status: z.enum(['DRAFT', 'PUBLISHED']).default('DRAFT'),
});
export type ProjectInput = z.input<typeof projectInputSchema>;

export const criterionInputSchema = z.object({
  /** Absent pour un nouveau critère. */
  id: z.uuid().optional(),
  label: z
    .string()
    .trim()
    .min(2, { message: 'Intitulé obligatoire.' })
    .max(200, { message: 'Intitulé de 200 caractères au plus.' }),
  description: z
    .string()
    .trim()
    .max(2000, { message: 'Description de 2000 caractères au plus.' })
    .nullable()
    .optional(),
  maxPoints: z
    .int({ message: 'Points : nombre entier attendu.' })
    .min(1, { message: 'Points entre 1 et 100.' })
    .max(100, { message: 'Points entre 1 et 100.' }),
  required: z.boolean().default(false),
});
export type CriterionInput = z.input<typeof criterionInputSchema>;

export const criteriaInputSchema = z.object({
  criteria: z
    .array(criterionInputSchema)
    .min(1, { message: 'Au moins un critère.' })
    .max(30, { message: '30 critères au plus.' }),
});

export interface AdminProject {
  id: string;
  blockId: string;
  blockNumber: number;
  title: string;
  statementMarkdown: string;
  deliverablesMarkdown: string;
  passScore: number;
  status: 'DRAFT' | 'PUBLISHED';
  criteria: RubricCriterionDto[];
  submissionCount: number;
}

export const courseSettingsSchema = z.object({ reviewMode: z.enum(REVIEW_MODES) });
export type CourseSettingsInput = z.infer<typeof courseSettingsSchema>;

/**
 * RG-07 : un projet est validé si sa note, ramenée sur 100, atteint la note minimale et
 * qu'aucun critère obligatoire n'est à zéro.
 */
export function evaluateRubric(
  criteria: Pick<RubricCriterionDto, 'id' | 'maxPoints' | 'required'>[],
  scores: { criterionId: string; points: number }[],
  passScore: number,
): { totalPoints: number; maxPoints: number; scorePercent: number; passed: boolean } {
  const byId = new Map(scores.map((s) => [s.criterionId, s.points]));
  const maxPoints = criteria.reduce((sum, c) => sum + c.maxPoints, 0);
  const totalPoints = criteria.reduce((sum, c) => sum + (byId.get(c.id) ?? 0), 0);
  const scorePercent = maxPoints ? Math.round((totalPoints / maxPoints) * 1000) / 10 : 0;
  const requiredZero = criteria.some((c) => c.required && (byId.get(c.id) ?? 0) === 0);
  return {
    totalPoints,
    maxPoints,
    scorePercent,
    passed: scorePercent >= passScore && !requiredZero,
  };
}
