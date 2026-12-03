import { z } from 'zod';

// ---------- Fiches de révision (FICHE-01, FICHE-02) ----------

export const NOTE_MAX_LENGTH = 20_000;

export const noteInputSchema = z.object({
  contentMarkdown: z.string().max(NOTE_MAX_LENGTH, {
    message: `Fiche trop longue (${NOTE_MAX_LENGTH.toLocaleString('fr-FR')} caractères au plus).`,
  }),
});
export type NoteInput = z.infer<typeof noteInputSchema>;

/** Fiche d'une semaine ; `updatedAt` est nul tant que rien n'a été écrit. */
export interface NoteDto {
  weekId: string;
  contentMarkdown: string;
  updatedAt: string | null;
}

/** Les fiches d'un bloc, semaine par semaine, pour les relire ou les imprimer. */
export interface BlockNotesDto {
  block: { id: string; number: number; title: string };
  learnerName: string;
  weeks: {
    weekId: string;
    number: number;
    title: string;
    contentMarkdown: string | null;
    updatedAt: string | null;
  }[];
}

// ---------- Signalements d'erreurs dans le contenu (PAR-06) ----------

export const CONTENT_REPORT_STATUSES = ['OPEN', 'FIXED', 'REJECTED'] as const;
export type ContentReportStatus = (typeof CONTENT_REPORT_STATUSES)[number];
export const CONTENT_REPORT_STATUS_LABELS: Record<ContentReportStatus, string> = {
  OPEN: 'À traiter',
  FIXED: 'Corrigé',
  REJECTED: 'Rejeté',
};

/** Signalements en attente qu'un apprenant peut avoir en même temps. */
export const MAX_OPEN_REPORTS_PER_USER = 20;

const optionalId = z.uuid({ message: 'Identifiant invalide.' }).optional();

export const contentReportInputSchema = z
  .object({
    weekId: optionalId,
    lessonId: optionalId,
    questionId: optionalId,
    exerciseId: optionalId,
    message: z
      .string()
      .trim()
      .min(10, { message: 'Décrivez l’erreur en quelques mots (10 caractères au moins).' })
      .max(2000, { message: '2000 caractères au plus.' }),
  })
  .refine((input) => input.weekId || input.lessonId || input.questionId || input.exerciseId, {
    message: 'Précisez ce qui est signalé.',
    path: ['weekId'],
  });
export type ContentReportInput = z.infer<typeof contentReportInputSchema>;

export const contentReportResolutionSchema = z.object({
  status: z.enum(['FIXED', 'REJECTED'], { message: 'Choisissez « Corrigé » ou « Rejeté ».' }),
  resolutionNote: z
    .string()
    .trim()
    .max(1000, { message: '1000 caractères au plus.' })
    .nullable()
    .optional(),
});
export type ContentReportResolution = z.infer<typeof contentReportResolutionSchema>;

export type ContentReportTargetKind = 'WEEK' | 'LESSON' | 'QUESTION' | 'EXERCISE';

/** Signalement vu par l'administration, avec de quoi retrouver le contenu en cause. */
export interface ContentReportDto {
  id: string;
  status: ContentReportStatus;
  message: string;
  createdAt: string;
  learnerName: string;
  target: {
    kind: ContentReportTargetKind;
    /** Intitulé lisible : titre de la semaine ou du cours, exercice, début de l'énoncé de la question. */
    label: string;
    weekNumber: number | null;
  };
  resolutionNote: string | null;
  resolvedAt: string | null;
  resolvedByName: string | null;
}
