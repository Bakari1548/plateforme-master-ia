import {
  assessmentSettingsSchema,
  courseSettingsSchema,
  criteriaInputSchema,
  projectInputSchema,
  blockUpdateSchema,
  exerciseInputSchema,
  lessonInputSchema,
  lessonOrderSchema,
  importRequestSchema,
  manualUnlockSchema,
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
import {
  blockExamTarget,
  diagnosticTarget,
  weekQuizTarget,
  type EvaluationAdminController,
} from '../assessments/evaluation-admin.controller.js';
import type { ProjectAdminController } from '../projects/projects.controller.js';
import type { LearnersAdminController } from '../unlocking/learners-admin.controller.js';
import type { ContentAdminController } from './content-admin.controller.js';

/**
 * Administration, réservée aux administrateurs : contenu, évaluations, import, journal,
 * apprenants (ADM-01, ADM-02, ADM-05, NF-03, RG-11).
 */
export function contentAdminRoutes(
  controller: ContentAdminController,
  evaluations: EvaluationAdminController,
  learners: LearnersAdminController,
  projects: ProjectAdminController,
): Router {
  const router = Router();
  router.use(requireRole('ADMIN'));
  // Leçons complètes et fichiers d'import : limite plus haute que le reste de l'API, administrateurs seulement.
  router.use(express.json({ limit: '15mb' }));
  router.param('id', (req, res, next) => validateIdParam(req, res, next));

  router.patch('/blocks/:id', validateBody(blockUpdateSchema), controller.updateBlock);

  router.post('/weeks', validateBody(weekCreateSchema), controller.createWeek);
  router.patch('/weeks/:id', validateBody(weekUpdateSchema), controller.updateWeek);
  router.delete('/weeks/:id', controller.deleteWeek);

  router.post('/weeks/:id/resources', validateBody(resourceInputSchema), controller.addResource);
  router.patch('/resources/:id', validateBody(resourceInputSchema), controller.updateResource);
  router.delete('/resources/:id', controller.deleteResource);

  router.post('/weeks/:id/lessons', validateBody(lessonInputSchema), controller.addLesson);
  router.put(
    '/weeks/:id/lessons/order',
    validateBody(lessonOrderSchema),
    controller.reorderLessons,
  );
  router.patch('/lessons/:id', validateBody(lessonInputSchema), controller.updateLesson);
  router.delete('/lessons/:id', controller.deleteLesson);
  router.post('/weeks/:id/exercises', validateBody(exerciseInputSchema), controller.addExercise);
  router.patch('/exercises/:id', validateBody(exerciseInputSchema), controller.updateExercise);
  router.delete('/exercises/:id', controller.deleteExercise);

  const question = validateBody(questionInputSchema);
  for (const [path, target, settings] of [
    ['/weeks/:id/quiz', weekQuizTarget, quizSettingsSchema],
    ['/diagnostic', diagnosticTarget, assessmentSettingsSchema],
    ['/blocks/:id/exam', blockExamTarget, assessmentSettingsSchema],
  ] as const) {
    router.get(path, evaluations.get(target));
    router.patch(path, validateBody(settings), evaluations.updateSettings(target));
    router.post(`${path}/questions`, question, evaluations.addQuestion(target));
  }
  router.patch('/questions/:id', question, evaluations.updateQuestion);
  router.delete('/questions/:id', evaluations.removeQuestion);

  router.get('/blocks/:id/project', projects.getForBlock);
  router.put('/blocks/:id/project', validateBody(projectInputSchema), projects.saveForBlock);
  router.put('/projects/:id/criteria', validateBody(criteriaInputSchema), projects.replaceCriteria);
  router.get('/settings', projects.getSettings);
  router.patch('/settings', validateBody(courseSettingsSchema), projects.updateSettings);

  router.get('/learners', learners.list);
  router.post('/users/:id/unlocks', validateBody(manualUnlockSchema), learners.unlock);

  router.post('/import', validateBody(importRequestSchema), controller.importContent);

  router.get('/audit-logs', controller.auditLogs);
  return router;
}
