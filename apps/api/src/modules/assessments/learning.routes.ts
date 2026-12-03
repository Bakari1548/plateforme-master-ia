import { saveAnswerSchema, submitAttemptSchema } from '@mia/shared';
import { Router } from 'express';
import { validateIdParam, validateUuidParam } from '../../shared/http/params.js';
import { requireAuth } from '../../shared/http/session.js';
import { validateBody } from '../../shared/http/validate.js';
import { labSchema, type ProgressController } from '../progress/progress.controller.js';
import type { LearningController } from './learning.controller.js';

/**
 * Travail de l'apprenant : quiz, diagnostic, examens, tentatives, TP, historique
 * (QUIZ-01 à 05, TEST-01 à 04, PAR-04, PRO-02).
 */
export function learningRoutes(learning: LearningController, progress: ProgressController): Router {
  const router = Router();
  // Monté à la racine de l'API : la session est exigée route par route, pour que les
  // chemins inconnus répondent toujours 404 et non 401.
  router.param('id', (req, res, next) => validateIdParam(req, res, next));
  router.param('questionId', (req, res, next) => validateUuidParam('questionId')(req, res, next));

  router.get('/weeks/:id/quiz', requireAuth, learning.weekQuiz);
  router.put('/weeks/:id/lab', requireAuth, validateBody(labSchema), progress.setLab);
  router.put('/lessons/:id/progress', requireAuth, validateBody(labSchema), progress.setLesson);
  router.get('/courses/:slug/diagnostic', requireAuth, learning.diagnostic);
  router.get('/courses/:slug/blocks/:number/exam', requireAuth, learning.exam);

  router.post('/assessments/:id/attempts', requireAuth, learning.start);
  router.get('/attempts/:id/questions', requireAuth, learning.resume);
  router.put(
    '/attempts/:id/answers/:questionId',
    requireAuth,
    validateBody(saveAnswerSchema),
    learning.saveAnswer,
  );
  router.post(
    '/attempts/:id/submit',
    requireAuth,
    validateBody(submitAttemptSchema),
    learning.submit,
  );
  router.get('/attempts/:id', requireAuth, learning.result);
  router.get('/me/history', requireAuth, learning.history);
  return router;
}
