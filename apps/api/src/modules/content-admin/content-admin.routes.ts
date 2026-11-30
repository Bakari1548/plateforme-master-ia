import {
  blockUpdateSchema,
  exerciseInputSchema,
  importRequestSchema,
  questionInputSchema,
  quizSettingsSchema,
  resourceInputSchema,
  weekCreateSchema,
  weekUpdateSchema,
} from '@mia/shared';
import express, { Router } from 'express';
import { validateIdParam } from '../../shared/http/params.js';
import { requireRole } from '../../shared/http/session.js';
import { validateBody } from '../../shared/http/validate.js';
import type { QuizAdminController } from '../assessments/quiz-admin.controller.js';
import type { ContentAdminController } from './content-admin.controller.js';

/** Administration du contenu, réservée aux administrateurs (ADM-01, ADM-05, NF-03). */
export function contentAdminRoutes(
  controller: ContentAdminController,
  quiz: QuizAdminController,
): Router {
  const router = Router();
  router.use(requireRole('ADMIN'));
  // Leçons complètes et fichiers d'import : limite plus haute que le reste de l'API, administrateurs seulement.
  router.use(express.json({ limit: '5mb' }));
  router.param('id', (req, res, next) => validateIdParam(req, res, next));

  router.patch('/blocks/:id', validateBody(blockUpdateSchema), controller.updateBlock);

  router.post('/weeks', validateBody(weekCreateSchema), controller.createWeek);
  router.patch('/weeks/:id', validateBody(weekUpdateSchema), controller.updateWeek);
  router.delete('/weeks/:id', controller.deleteWeek);

  router.post('/weeks/:id/resources', validateBody(resourceInputSchema), controller.addResource);
  router.patch('/resources/:id', validateBody(resourceInputSchema), controller.updateResource);
  router.delete('/resources/:id', controller.deleteResource);

  router.post('/weeks/:id/exercises', validateBody(exerciseInputSchema), controller.addExercise);
  router.patch('/exercises/:id', validateBody(exerciseInputSchema), controller.updateExercise);
  router.delete('/exercises/:id', controller.deleteExercise);

  router.get('/weeks/:id/quiz', quiz.get);
  router.patch('/weeks/:id/quiz', validateBody(quizSettingsSchema), quiz.updateSettings);
  router.post('/weeks/:id/quiz/questions', validateBody(questionInputSchema), quiz.addQuestion);
  router.patch('/questions/:id', validateBody(questionInputSchema), quiz.updateQuestion);
  router.delete('/questions/:id', quiz.removeQuestion);

  router.post('/import', validateBody(importRequestSchema), controller.importContent);

  router.get('/audit-logs', controller.auditLogs);
  return router;
}
