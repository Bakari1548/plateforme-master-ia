import { Router } from 'express';
import { requireAuth } from '../../shared/http/session.js';
import type { CurriculumController } from './curriculum.controller.js';

/** Parcours côté apprenant (PAR-01 à PAR-03). */
export function curriculumRoutes(controller: CurriculumController): Router {
  const router = Router();
  router.use(requireAuth);
  router.get('/:slug', controller.overview);
  router.get('/:slug/weeks/:number', controller.week);
  return router;
}
