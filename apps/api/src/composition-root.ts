import type { Express } from 'express';
import { createApp } from './app.js';
import type { Env } from './config/env.js';
import { Argon2PasswordHasher } from './infrastructure/argon2-password-hasher.js';
import { ConsoleNotifier } from './infrastructure/console-notifier.js';
import { CryptoTokenService } from './infrastructure/crypto-token-service.js';
import type { Database } from './infrastructure/database/client.js';
import { InMemoryEventBus } from './infrastructure/in-memory-event-bus.js';
import { SystemClock } from './infrastructure/system-clock.js';
import { DrizzleAuditLog } from './modules/audit/drizzle-audit-log.js';
import { AuthController } from './modules/auth/auth.controller.js';
import { AuthService } from './modules/auth/auth.service.js';
import {
  DrizzleAuthTokenRepository,
  DrizzleSessionRepository,
  DrizzleUserRepository,
} from './modules/auth/drizzle-auth.repositories.js';
import { ContentAdminController } from './modules/content-admin/content-admin.controller.js';
import { ContentAdminService } from './modules/content-admin/content-admin.service.js';
import { DrizzleContentAdminRepository } from './modules/content-admin/drizzle-content-admin.repository.js';
import { CurriculumController } from './modules/curriculum/curriculum.controller.js';
import { CurriculumService } from './modules/curriculum/curriculum.service.js';
import {
  DrizzleCourseReadRepository,
  DrizzleEnrollmentRepository,
  DrizzleLearnerProgressReader,
} from './modules/curriculum/drizzle-curriculum.repositories.js';
import { registerEnrollmentListener } from './modules/curriculum/enrollment.listener.js';
import { DEFAULT_COURSE_SLUG } from './config/constants.js';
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
  const events = new InMemoryEventBus();
  registerEnrollmentListener(events, new DrizzleEnrollmentRepository(db));

  const authService = new AuthService({
    users: new DrizzleUserRepository(db),
    sessions: new DrizzleSessionRepository(db),
    tokens: new DrizzleAuthTokenRepository(db),
    hasher: overrides.hasher ?? new Argon2PasswordHasher(),
    tokenService: new CryptoTokenService(),
    notifier: overrides.notifier ?? new ConsoleNotifier(),
    clock: overrides.clock ?? new SystemClock(),
    events,
    config: { webUrl: env.WEB_URL, sessionTtlDays: env.SESSION_TTL_DAYS },
  });

  const curriculumService = new CurriculumService(
    new DrizzleCourseReadRepository(db),
    new DrizzleLearnerProgressReader(db),
  );
  const auditLog = new DrizzleAuditLog(db);
  const contentAdminService = new ContentAdminService(
    new DrizzleContentAdminRepository(db),
    auditLog,
    DEFAULT_COURSE_SLUG,
  );

  return createApp({
    env,
    sessionReader: authService,
    authController: new AuthController(authService, { secure: env.COOKIE_SECURE }),
    curriculumController: new CurriculumController(curriculumService),
    contentAdminController: new ContentAdminController(contentAdminService, auditLog),
  });
}
