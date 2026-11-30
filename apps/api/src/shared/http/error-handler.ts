import type { ApiErrorBody } from '@mia/shared';
import type { ErrorRequestHandler, RequestHandler } from 'express';
import { AppError } from '../errors.js';

/** Route inconnue : même format d'erreur que le reste de l'API. */
export const notFoundHandler: RequestHandler = (_req, res) => {
  const body: ApiErrorBody = { error: { code: 'NOT_FOUND', message: 'Ressource introuvable.' } };
  res.status(404).json(body);
};

/** Gestionnaire central : traduit les erreurs métier en code HTTP, masque les erreurs internes. */
export const errorHandler: ErrorRequestHandler = (err: unknown, _req, res, _next) => {
  if (err instanceof AppError) {
    const body: ApiErrorBody = {
      error: {
        code: err.code,
        message: err.message,
        ...(err.details ? { details: err.details } : {}),
      },
    };
    res.status(err.httpStatus).json(body);
    return;
  }

  // Corps JSON mal formé ou trop volumineux (erreurs levées par express.json()).
  if (isHttpClientError(err)) {
    const body: ApiErrorBody = {
      error: {
        code: 'VALIDATION_ERROR',
        message: err.status === 413 ? 'Fichier ou requête trop volumineux.' : 'Requête invalide.',
      },
    };
    res.status(err.status).json(body);
    return;
  }

  console.error('[api] Erreur inattendue :', err);
  const body: ApiErrorBody = {
    error: { code: 'INTERNAL_ERROR', message: 'Une erreur inattendue est survenue.' },
  };
  res.status(500).json(body);
};

function isHttpClientError(err: unknown): err is { status: number } {
  if (typeof err !== 'object' || err === null || !('status' in err)) return false;
  const status = (err as { status: unknown }).status;
  return typeof status === 'number' && status >= 400 && status < 500;
}
