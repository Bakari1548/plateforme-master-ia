import type { ErrorCode } from '@mia/shared';

/**
 * Erreur métier typée. Les services lèvent ces erreurs sans rien savoir de HTTP ;
 * le gestionnaire d'erreurs central les traduit en code HTTP (dossier de conception, « Conventions »).
 */
export abstract class AppError extends Error {
  abstract readonly code: ErrorCode;
  abstract readonly httpStatus: number;

  constructor(
    message: string,
    readonly details?: unknown,
  ) {
    super(message);
    this.name = new.target.name;
  }
}

export class ValidationError extends AppError {
  readonly code = 'VALIDATION_ERROR';
  readonly httpStatus = 400;
}

export class UnauthenticatedError extends AppError {
  readonly code = 'UNAUTHENTICATED';
  readonly httpStatus = 401;
}

export class ForbiddenError extends AppError {
  readonly code = 'FORBIDDEN';
  readonly httpStatus = 403;
}

export class NotFoundError extends AppError {
  readonly code = 'NOT_FOUND';
  readonly httpStatus = 404;
}

export class ConflictError extends AppError {
  readonly code = 'CONFLICT';
  readonly httpStatus = 409;
}

/** Règle métier non respectée (lien expiré, délai de 48 h…). */
export class BusinessRuleError extends AppError {
  readonly code = 'BUSINESS_RULE';
  readonly httpStatus = 422;
}
