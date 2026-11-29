import type { Express } from 'express';
import { createApp } from './app.js';
import type { Env } from './config/env.js';
import { Argon2PasswordHasher } from './infrastructure/argon2-password-hasher.js';
import { ConsoleNotifier } from './infrastructure/console-notifier.js';
import { CryptoTokenService } from './infrastructure/crypto-token-service.js';
import type { Database } from './infrastructure/database/client.js';
import { SystemClock } from './infrastructure/system-clock.js';
import { AuthController } from './modules/auth/auth.controller.js';
import { AuthService } from './modules/auth/auth.service.js';
import {
  DrizzleAuthTokenRepository,
  DrizzleSessionRepository,
  DrizzleUserRepository,
} from './modules/auth/drizzle-auth.repositories.js';
import type { Clock, Notifier, PasswordHasher } from './shared/ports.js';

/** Implémentations remplaçables, par exemple dans les tests (horloge fixe, e-mails enregistrés). */
export interface Overrides {
  clock?: Clock;
  notifier?: Notifier;
  hasher?: PasswordHasher;
}

/**
 * Racine de composition : le seul endroit où les implémentations concrètes sont choisies
 * et injectées dans les services (principe d'inversion des dépendances).
 */
export function buildApp(env: Env, db: Database, overrides: Overrides = {}): Express {
  if (env.NODE_ENV === 'production' && !overrides.notifier) {
    // À remplacer par un service d'e-mails transactionnels au moment du choix de l'hébergement.
    console.warn(
      '[api] ATTENTION : aucun service d’e-mails configuré. Les liens sont écrits dans les journaux du serveur.',
    );
  }
  const authService = new AuthService({
    users: new DrizzleUserRepository(db),
    sessions: new DrizzleSessionRepository(db),
    tokens: new DrizzleAuthTokenRepository(db),
    hasher: overrides.hasher ?? new Argon2PasswordHasher(),
    tokenService: new CryptoTokenService(),
    notifier: overrides.notifier ?? new ConsoleNotifier(),
    clock: overrides.clock ?? new SystemClock(),
    config: { webUrl: env.WEB_URL, sessionTtlDays: env.SESSION_TTL_DAYS },
  });

  return createApp({
    env,
    sessionReader: authService,
    authController: new AuthController(authService, { secure: env.COOKIE_SECURE }),
  });
}
