import type { ProfileDto } from '@mia/shared';

export interface ProfileUpdate {
  name: string;
  educationLevel: string | null;
  goal: string | null;
}

/** Données personnelles d'un compte, telles qu'exportées (droit d'accès et de portabilité). */
export type AccountExport = Record<string, unknown>;

export interface AccountRepository {
  profile(userId: string): Promise<ProfileDto | null>;
  updateProfile(userId: string, update: ProfileUpdate): Promise<void>;
  /** Ferme toutes les sessions du compte sauf celle donnée (après un changement de mot de passe). */
  deleteOtherSessions(userId: string, keepSessionId: string): Promise<void>;
  /** Administrateurs actifs autres que ce compte. */
  countOtherActiveAdmins(userId: string): Promise<number>;
  /** Clés des fichiers stockés pour ce compte (rapports de projet), à effacer avec lui. */
  fileKeys(userId: string): Promise<string[]>;
  /** Supprime le compte ; ses données suivent par cascade. */
  delete(userId: string): Promise<void>;
  export(userId: string): Promise<AccountExport>;
}
