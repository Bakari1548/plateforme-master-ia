import { submitAttemptSchema } from '@mia/shared';
import { Router } from 'express';
import { validateIdParam } from '../../shared/http/params.js';
import { requireAuth } from '../../shared/http/session.js';
import { validateBody } from '../../shared/http/validate.js';
import { labSchema, type ProgressController } from '../progress/progress.controller.js';
import type { QuizController } from './quiz.controller.js';

/** Travail de l'apprenant : quiz, tentatives, TP, historique (QUIZ-01 à 05, PAR-04, PRO-02). */
export function learningRoutes(quiz: QuizController, progress: ProgressController): Router {
  const router = Router();
  // Monté à la racine de l'API : la session est exigée route par route, pour que les
  // chemins inconnus répondent toujours 404 et non 401.
  router.param('id', (req, res, next) => validateIdParam(req, res, next));

  router.get('/weeks/:id/quiz', requireAuth, quiz.weekQuiz);
  router.put('/weeks/:id/lab', requireAuth, validateBody(labSchema), progress.setLab);

  router.post('/assessments/:id/attempts', requireAuth, quiz.start);
  router.post('/attempts/:id/submit', requireAuth, validateBody(submitAttemptSchema), quiz.submit);
  router.get('/attempts/:id', requireAuth, quiz.result);
  router.get('/me/history', requireAuth, quiz.history);
  return router;
}
