import { MAX_REPORT_BYTES, reviewInputSchema, submissionInputSchema } from '@mia/shared';
import express, { Router } from 'express';
import { validateIdParam } from '../../shared/http/params.js';
import { requireAuth, requireRole } from '../../shared/http/session.js';
import { validateBody } from '../../shared/http/validate.js';
import type { ProjectsController, ReviewsController } from './projects.controller.js';

/**
 * Projets (PROJ-01 à PROJ-05). Monté à la racine de l'API : la session est exigée route par
 * route, pour que les chemins inconnus répondent toujours 404.
 */
export function projectRoutes(projects: ProjectsController, reviews: ReviewsController): Router {
  const router = Router();
  router.param('id', (req, res, next) => validateIdParam(req, res, next));
  const reviewer = [requireAuth, requireRole('REVIEWER', 'ADMIN')];
  const pdf = express.raw({ type: 'application/pdf', limit: MAX_REPORT_BYTES + 1024 });

  router.get('/projects/:id', requireAuth, projects.get);
  router.post(
    '/projects/:id/submissions',
    requireAuth,
    validateBody(submissionInputSchema),
    projects.createSubmission,
  );
  router.patch(
    '/submissions/:id',
    requireAuth,
    validateBody(submissionInputSchema),
    projects.updateSubmission,
  );
  router.put('/submissions/:id/report', requireAuth, pdf, projects.uploadReport);
  router.get('/submissions/:id/report', requireAuth, projects.downloadReport);
  router.post(
    '/submissions/:id/self-review',
    requireAuth,
    validateBody(reviewInputSchema),
    projects.saveSelfReview,
  );
  router.post('/submissions/:id/submit', requireAuth, projects.submit);

  router.get('/reviewer/submissions', ...reviewer, reviews.queue);
  router.get('/reviewer/submissions/:id', ...reviewer, reviews.get);
  router.post('/submissions/:id/claim', ...reviewer, reviews.claim);
  router.post(
    '/submissions/:id/reviews',
    ...reviewer,
    validateBody(reviewInputSchema),
    reviews.review,
  );
  return router;
}
