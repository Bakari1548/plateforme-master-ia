import { userAccessSchema } from '@mia/shared';
import express, { Router } from 'express';
import { validateIdParam } from '../../shared/http/params.js';
import { requireRole } from '../../shared/http/session.js';
import { validateBody } from '../../shared/http/validate.js';
import type { UserAdminController } from './user-admin.controller.js';

/** Vue d'ensemble (ADM-06) et rôles des comptes (ADM-04), réservés aux administrateurs. */
export function userAdminRoutes(controller: UserAdminController): Router {
  const router = Router();
  router.param('id', (req, res, next) => validateIdParam(req, res, next));
  const admin = [requireRole('ADMIN'), express.json({ limit: '20kb' })];
  router.get('/admin/stats', ...admin, controller.stats);
  router.patch(
    '/admin/users/:id',
    ...admin,
    validateBody(userAccessSchema),
    controller.updateAccess,
  );
  return router;
}
