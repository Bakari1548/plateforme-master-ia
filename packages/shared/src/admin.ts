import { z } from 'zod';

/** Apprenants vus par l'administration (ADM-04, RG-11). */
export interface LearnerSummary {
  id: string;
  name: string;
  email: string;
  roles: string[];
  status: 'PENDING_VERIFICATION' | 'ACTIVE' | 'DISABLED';
  createdAt: string;
  /** Blocs ouverts, et comment (automatiquement ou par un administrateur). */
  unlockedBlocks: { number: number; reason: 'AUTOMATIC' | 'MANUAL' }[];
  diagnosticDone: boolean;
  passedExamBlocks: number[];
}

/** Ouverture manuelle d'un bloc pour un apprenant (RG-11). */
export const manualUnlockSchema = z.object({ blockNumber: z.int().min(1).max(50) });
export type ManualUnlockInput = z.infer<typeof manualUnlockSchema>;
