import {
  contentReportInputSchema,
  contentReportResolutionSchema,
  noteInputSchema,
} from '@mia/shared';
import express, { Router } from 'express';
import { validateIdParam } from '../../shared/http/params.js';
import { requireAuth, requireRole } from '../../shared/http/session.js';
import { validateBody } from '../../shared/http/validate.js';
import type { ContentReportsController, NotesController } from './revision.controller.js';

/**
 * Fiches de révision (FICHE-01, FICHE-02) et signalements (PAR-06). Monté à la racine de l'API :
 * la session est exigée route par route, pour que les chemins inconnus répondent toujours 404.
 */
export function revisionRoutes(notes: NotesController, reports: ContentReportsController): Router {
  const router = Router();
  router.param('id', (req, res, next) => validateIdParam(req, res, next));
  const admin = [requireRole('ADMIN'), express.json({ limit: '100kb' })];

  router.get('/weeks/:id/note', requireAuth, notes.get);
  router.put('/weeks/:id/note', requireAuth, validateBody(noteInputSchema), notes.save);
  router.get('/courses/:slug/blocks/:number/notes', requireAuth, notes.forBlock);

  router.post('/reports', requireAuth, validateBody(contentReportInputSchema), reports.create);
  router.get('/admin/reports', ...admin, reports.list);
  router.patch(
    '/admin/reports/:id',
    ...admin,
    validateBody(contentReportResolutionSchema),
    reports.resolve,
  );
  return router;
}
