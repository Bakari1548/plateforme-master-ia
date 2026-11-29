import type { CurrentUser, Role } from '@mia/shared';
import type { CookieOptions, RequestHandler, Response } from 'express';
import { ForbiddenError, UnauthenticatedError } from '../errors.js';

export const SESSION_COOKIE = 'mia_session';

export interface SessionCookieConfig {
  secure: boolean;
}

/** Ce dont le middleware a besoin pour lire une session (implémenté par AuthService). */
export interface SessionReader {
  getSessionUser(sessionToken: string): Promise<CurrentUser | null>;
}

export function sessionCookieOptions(config: SessionCookieConfig, expiresAt?: Date): CookieOptions {
  return {
    httpOnly: true,
    secure: config.secure,
    sameSite: 'lax',
    path: '/',
    ...(expiresAt ? { expires: expiresAt } : {}),
  };
}

export function setSessionCookie(
  res: Response,
  token: string,
  expiresAt: Date,
  config: SessionCookieConfig,
): void {
  res.cookie(SESSION_COOKIE, token, sessionCookieOptions(config, expiresAt));
}

export function clearSessionCookie(res: Response, config: SessionCookieConfig): void {
  res.clearCookie(SESSION_COOKIE, sessionCookieOptions(config));
}

/** Lit le cookie de session et renseigne `res.locals.user` (sans bloquer si absent). */
export function loadSession(reader: SessionReader): RequestHandler {
  return async (req, res, next) => {
    const token: unknown = req.cookies?.[SESSION_COOKIE];
    if (typeof token === 'string' && token.length > 0) {
      const user = await reader.getSessionUser(token);
      if (user) {
        res.locals.user = user;
        res.locals.sessionToken = token;
      }
    }
    next();
  };
}

/** Exige une session valide (dossier de conception : middleware `requireAuth`). */
export const requireAuth: RequestHandler = (_req, res, next) => {
  if (!res.locals.user) throw new UnauthenticatedError('Connectez-vous pour continuer.');
  next();
};

/** Exige au moins un des rôles donnés ; les droits sont toujours vérifiés côté serveur (NF-02). */
export function requireRole(...roles: Role[]): RequestHandler {
  return (_req, res, next) => {
    const user = res.locals.user;
    if (!user) throw new UnauthenticatedError('Connectez-vous pour continuer.');
    if (!user.roles.some((role) => roles.includes(role))) {
      throw new ForbiddenError('Vous n’avez pas accès à cette ressource.');
    }
    next();
  };
}
