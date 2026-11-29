import cookieParser from 'cookie-parser';
import cors from 'cors';
import express, { type Express } from 'express';
import { rateLimit } from 'express-rate-limit';
import helmet from 'helmet';
import type { Env } from './config/env.js';
import type { AuthController } from './modules/auth/auth.controller.js';
import { authRoutes } from './modules/auth/auth.routes.js';
import { errorHandler, notFoundHandler } from './shared/http/error-handler.js';
import { originCheck } from './shared/http/origin-check.js';
import { loadSession, type SessionReader } from './shared/http/session.js';
import type { ApiErrorBody } from '@mia/shared';

export interface AppDeps {
  env: Pick<Env, 'WEB_URL' | 'RATE_LIMIT_ENABLED' | 'NODE_ENV'>;
  sessionReader: SessionReader;
  authController: AuthController;
}

/** Construit l'application Express à partir de dépendances déjà assemblées (testable sans serveur). */
export function createApp({ env, sessionReader, authController }: AppDeps): Express {
  const app = express();

  app.disable('x-powered-by');
  if (env.NODE_ENV === 'production') app.set('trust proxy', 1);

  app.use(helmet());
  app.use(cors({ origin: env.WEB_URL, credentials: true }));
  app.use(express.json({ limit: '100kb' }));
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

  app.use('/api/v1', api);
  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
