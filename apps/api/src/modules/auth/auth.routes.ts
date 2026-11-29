import {
  forgotPasswordSchema,
  loginSchema,
  registerSchema,
  resetPasswordSchema,
  verifyEmailSchema,
} from '@mia/shared';
import { Router, type RequestHandler } from 'express';
import { requireAuth } from '../../shared/http/session.js';
import { validateBody } from '../../shared/http/validate.js';
import type { AuthController } from './auth.controller.js';

/** Routes du module (dossier de conception, « Routes de l'API » : authentification). */
export function authRoutes(controller: AuthController, sensitiveLimiter: RequestHandler): Router {
  const router = Router();

  router.post('/register', sensitiveLimiter, validateBody(registerSchema), controller.register);
  router.post(
    '/resend-verification',
    sensitiveLimiter,
    validateBody(forgotPasswordSchema),
    controller.resendVerification,
  );
  router.post('/verify-email', validateBody(verifyEmailSchema), controller.verifyEmail);
  router.post('/login', sensitiveLimiter, validateBody(loginSchema), controller.login);
  router.post('/logout', controller.logout);
  router.get('/me', requireAuth, controller.me);
  router.post(
    '/forgot-password',
    sensitiveLimiter,
    validateBody(forgotPasswordSchema),
    controller.forgotPassword,
  );
  router.post('/reset-password', validateBody(resetPasswordSchema), controller.resetPassword);

  return router;
}
