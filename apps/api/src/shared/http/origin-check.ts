import type { RequestHandler } from 'express';
import { ForbiddenError } from '../errors.js';

const SAFE_METHODS = new Set(['GET', 'HEAD', 'OPTIONS']);

/**
 * Protection CSRF, en complément des cookies `SameSite=Lax` : une requête qui modifie des données
 * et qui annonce une origine doit venir de l'interface autorisée.
 */
export function originCheck(allowedOrigins: string[]): RequestHandler {
  const allowed = new Set(allowedOrigins.map((origin) => new URL(origin).origin));
  return (req, _res, next) => {
    if (SAFE_METHODS.has(req.method)) return next();
    const origin = req.get('origin');
    if (origin && !allowed.has(origin)) {
      throw new ForbiddenError('Origine de la requête non autorisée.');
    }
    next();
  };
}
