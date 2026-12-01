/** Types des réponses de l'API, partagés avec l'interface. */

export const ROLES = ['LEARNER', 'REVIEWER', 'ADMIN'] as const;
export type Role = (typeof ROLES)[number];

export interface CurrentUser {
  id: string;
  name: string;
  email: string;
  roles: Role[];
  emailVerified: boolean;
}

/** Codes d'erreur stables, utilisés par l'interface pour afficher le bon message. */
export const ERROR_CODES = [
  'VALIDATION_ERROR',
  'UNAUTHENTICATED',
  'FORBIDDEN',
  'NOT_FOUND',
  'CONFLICT',
  'BUSINESS_RULE',
  'RATE_LIMITED',
  'INTERNAL_ERROR',
] as const;
export type ErrorCode = (typeof ERROR_CODES)[number];

/** Format unique des réponses d'erreur (dossier de conception, « Conventions »). */
export interface ApiErrorBody {
  error: {
    code: ErrorCode;
    message: string;
    details?: unknown;
  };
}

/**
 * Réponse à l'inscription : `user` est rempli quand le compte est actif tout de suite (confirmation
 * de l'e-mail désactivée) ; la session est alors déjà ouverte.
 */
export interface RegisterResponse {
  message: string;
  user: CurrentUser | null;
}

export interface MessageResponse {
  message: string;
}
