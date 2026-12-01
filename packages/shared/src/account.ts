import { z } from 'zod';
import { nameSchema, passwordSchema, PASSWORD_MAX_LENGTH } from './auth.js';
import type { Role } from './api.js';

// ---------- Mon compte : profil, mot de passe, export, suppression ----------

const optionalText = (max: number, label: string) =>
  z
    .string()
    .trim()
    .max(max, { message: `${label} : ${max} caractères au plus.` })
    .nullable()
    .optional()
    .transform((value) => value || null);

export const profileInputSchema = z.object({
  name: nameSchema,
  educationLevel: optionalText(120, 'Niveau d’études'),
  goal: optionalText(500, 'Objectif'),
});
export type ProfileInput = z.input<typeof profileInputSchema>;

export interface ProfileDto {
  id: string;
  name: string;
  email: string;
  roles: Role[];
  educationLevel: string | null;
  goal: string | null;
  createdAt: string;
}

export const passwordChangeSchema = z
  .object({
    currentPassword: z
      .string()
      .min(1, { message: 'Mot de passe actuel requis.' })
      .max(PASSWORD_MAX_LENGTH),
    newPassword: passwordSchema,
  })
  .refine((input) => input.currentPassword !== input.newPassword, {
    message: 'Le nouveau mot de passe doit être différent de l’actuel.',
    path: ['newPassword'],
  });
export type PasswordChangeInput = z.infer<typeof passwordChangeSchema>;

/** Mot à recopier pour confirmer la suppression du compte. */
export const ACCOUNT_DELETION_WORD = 'SUPPRIMER';

export const accountDeletionSchema = z.object({
  password: z.string().min(1, { message: 'Mot de passe requis.' }).max(PASSWORD_MAX_LENGTH),
  confirmation: z.literal(ACCOUNT_DELETION_WORD, {
    message: `Recopiez « ${ACCOUNT_DELETION_WORD} » pour confirmer.`,
  }),
});
export type AccountDeletionInput = z.infer<typeof accountDeletionSchema>;

// ---------- Administration des comptes (ADM-04) ----------

/** Rôles qu'un administrateur attribue ; le rôle apprenant est toujours conservé. */
export const GRANTABLE_ROLES = ['REVIEWER', 'ADMIN'] as const satisfies readonly Role[];
export type GrantableRole = (typeof GRANTABLE_ROLES)[number];
export const ROLE_LABELS: Record<Role, string> = {
  LEARNER: 'Apprenant',
  REVIEWER: 'Correcteur',
  ADMIN: 'Administrateur',
};

export const userAccessSchema = z
  .object({
    roles: z.array(z.enum(GRANTABLE_ROLES)).max(2).optional(),
    status: z.enum(['ACTIVE', 'DISABLED'], { message: 'Statut inconnu.' }).optional(),
  })
  .refine((input) => input.roles !== undefined || input.status !== undefined, {
    message: 'Rien à modifier.',
  });
export type UserAccessInput = z.infer<typeof userAccessSchema>;

// ---------- Vue d'ensemble de l'administration (ADM-06) ----------

export interface AdminStatsDto {
  learners: {
    total: number;
    /** Comptes créés ces 7 derniers jours. */
    newLast7Days: number;
    /** Apprenants ayant passé une évaluation, déposé un projet ou écrit une fiche en 7 jours. */
    activeLast7Days: number;
    disabled: number;
  };
  evaluations: {
    /** Tentatives envoyées ces 30 derniers jours. */
    attemptsLast30Days: number;
    averageScore: number | null;
    passRate: number | null;
  };
  toDo: {
    submissionsToReview: number;
    openReports: number;
  };
  content: { publishedWeeks: number; totalWeeks: number };
  blocks: {
    number: number;
    title: string;
    /** Apprenants pour qui le bloc est ouvert. */
    opened: number;
    examPassed: number;
    projectValidated: number | null;
  }[];
}
