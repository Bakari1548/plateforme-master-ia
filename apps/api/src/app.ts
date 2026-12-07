import type { ApiErrorBody } from '@mia/shared';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import { join, resolve } from 'node:path';
import express, { type Express } from 'express';
import { rateLimit } from 'express-rate-limit';
import helmet from 'helmet';
import type { Env } from './config/env.js';
import { learningRoutes } from './modules/assessments/learning.routes.js';
import type { EvaluationAdminController } from './modules/assessments/evaluation-admin.controller.js';
import type { LearningController } from './modules/assessments/learning.controller.js';
import type { AuthController } from './modules/auth/auth.controller.js';
import { authRoutes } from './modules/auth/auth.routes.js';
import type { ContentAdminController } from './modules/content-admin/content-admin.controller.js';
import { contentAdminRoutes } from './modules/content-admin/content-admin.routes.js';
import type { CurriculumController } from './modules/curriculum/curriculum.controller.js';
import { curriculumRoutes } from './modules/curriculum/curriculum.routes.js';
import { errorHandler, notFoundHandler } from './shared/http/error-handler.js';
import type { ProgressController } from './modules/progress/progress.controller.js';
import type { AccountController } from './modules/account/account.controller.js';
import { accountRoutes } from './modules/account/account.routes.js';
import type { UserAdminController } from './modules/user-admin/user-admin.controller.js';
import { userAdminRoutes } from './modules/user-admin/user-admin.routes.js';
import type {
  ContentReportsController,
  NotesController,
} from './modules/revision/revision.controller.js';
import { revisionRoutes } from './modules/revision/revision.routes.js';
import type {
  ProjectAdminController,
  ProjectsController,
  ReviewsController,
} from './modules/projects/projects.controller.js';
import { projectRoutes } from './modules/projects/projects.routes.js';
import type { LearnersAdminController } from './modules/unlocking/learners-admin.controller.js';
import { originCheck } from './shared/http/origin-check.js';
import { loadSession, type SessionReader } from './shared/http/session.js';

export interface AppDeps {
  env: Pick<Env, 'WEB_URL' | 'RATE_LIMIT_ENABLED' | 'NODE_ENV' | 'WEB_DIST_DIR'> &
    Partial<Pick<Env, 'MEDIA_ORIGINS'>>;
  sessionReader: SessionReader;
  authController: AuthController;
  curriculumController: CurriculumController;
  contentAdminController: ContentAdminController;
  learningController: LearningController;
  evaluationAdminController: EvaluationAdminController;
  learnersAdminController: LearnersAdminController;
  progressController: ProgressController;
  projectsController: ProjectsController;
  reviewsController: ReviewsController;
  projectAdminController: ProjectAdminController;
  notesController: NotesController;
  contentReportsController: ContentReportsController;
  accountController: AccountController;
  userAdminController: UserAdminController;
}

const ADMIN_PREFIX = '/api/v1/admin';

/** Construit l'application Express à partir de dépendances déjà assemblées (testable sans serveur). */
export function createApp({
  env,
  sessionReader,
  authController,
  curriculumController,
  contentAdminController,
  learningController,
  evaluationAdminController,
  learnersAdminController,
  progressController,
  projectsController,
  reviewsController,
  projectAdminController,
  notesController,
  contentReportsController,
  accountController,
  userAdminController,
}: AppDeps): Express {
  const app = express();

  app.disable('x-powered-by');
  if (env.NODE_ENV === 'production') app.set('trust proxy', 1);

  // Politique par défaut de Helmet, plus les audios et vidéos des cours hébergés sur R2
  // (blob: pour les sous-titres, servis depuis la page).
  app.use(
    helmet({
      contentSecurityPolicy: {
        directives: {
          mediaSrc: ["'self'", 'blob:', ...(env.MEDIA_ORIGINS ?? ['https://*.r2.dev'])],
        },
      },
    }),
  );
  app.use(cors({ origin: env.WEB_URL, credentials: true }));
  // 100 Ko suffisent partout, sauf à l'administration (leçons, import) qui lit elle-même ses corps.
  const smallJson = express.json({ limit: '100kb' });
  app.use((req, res, next) =>
    req.path.startsWith(ADMIN_PREFIX) ? next() : smallJson(req, res, next),
  );
  app.use(cookieParser());
  app.use(originCheck([env.WEB_URL]));

  const sensitiveLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 20,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    skip: () => !env.RATE_LIMIT_ENABLED,
    handler: (_req, res) => {
      const body: ApiErrorBody = {
        error: {
          code: 'RATE_LIMITED',
          message: 'Trop de tentatives. Réessayez dans quelques minutes.',
        },
      };
      res.status(429).json(body);
    },
  });

  const api = express.Router();
  api.get('/health', (_req, res) => {
    res.json({ status: 'ok' });
  });
  api.use(loadSession(sessionReader));
  api.use('/auth', authRoutes(authController, sensitiveLimiter));
  api.use('/courses', curriculumRoutes(curriculumController));
  // Avant l'administration du contenu : /admin/reports a ses propres gardes.
  api.use(revisionRoutes(notesController, contentReportsController));
  api.use(userAdminRoutes(userAdminController));
  api.use('/me', accountRoutes(accountController, sensitiveLimiter));
  api.use(
    '/admin',
    contentAdminRoutes(
      contentAdminController,
      evaluationAdminController,
      learnersAdminController,
      projectAdminController,
    ),
  );
  api.use(learningRoutes(learningController, progressController));
  api.use(projectRoutes(projectsController, reviewsController));

  app.use('/api/v1', api);
  if (env.WEB_DIST_DIR) serveWebApp(app, env.WEB_DIST_DIR);
  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}

/**
 * Sert l'interface construite par Vite. Les fichiers de /assets ont un nom unique : cache long.
 * Toute autre adresse hors /api renvoie index.html, et le routeur React affiche la bonne page.
 */
function serveWebApp(app: Express, dir: string): void {
  const root = resolve(dir);
  app.use(
    '/assets',
    express.static(join(root, 'assets'), { immutable: true, maxAge: '1y', fallthrough: false }),
  );
  app.use(express.static(root, { index: false }));
  app.get(/^(?!\/api\/).*/, (req, res, next) => {
    if (!req.accepts('html')) return next();
    res.setHeader('Cache-Control', 'no-cache');
    res.sendFile(join(root, 'index.html'));
  });
}
