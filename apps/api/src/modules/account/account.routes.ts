import { accountDeletionSchema, passwordChangeSchema, profileInputSchema } from '@mia/shared';
import { Router, type RequestHandler } from 'express';
import { requireAuth } from '../../shared/http/session.js';
import { validateBody } from '../../shared/http/validate.js';
import type { AccountController } from './account.controller.js';

/** « Mon compte », monté sous /me. */
export function accountRoutes(controller: AccountController, sensitive: RequestHandler): Router {
  const router = Router();
  router.use(requireAuth);
  router.get('/profile', controller.profile);
  router.patch('/profile', validateBody(profileInputSchema), controller.updateProfile);
  router.post(
    '/password',
    sensitive,
    validateBody(passwordChangeSchema),
    controller.changePassword,
  );
  router.get('/export', controller.export);
  router.post('/delete', sensitive, validateBody(accountDeletionSchema), controller.delete);
  return router;
}
