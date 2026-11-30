import type { CurrentUser } from '@mia/shared';

declare global {
  namespace Express {
    interface Locals {
      /** Utilisateur de la session, renseigné par le middleware `loadSession`. */
      user?: CurrentUser;
      sessionToken?: string;
    }
  }
}

export {};
