import {
  blockUpdateSchema,
  exerciseInputSchema,
  importRequestSchema,
  resourceInputSchema,
  weekCreateSchema,
  weekUpdateSchema,
} from '@mia/shared';
import express, { Router, type RequestHandler } from 'express';
import { z } from 'zod';
import { ValidationError } from '../../shared/errors.js';
import { requireRole } from '../../shared/http/session.js';
import { validateBody } from '../../shared/http/validate.js';
import type { ContentAdminController } from './content-admin.controller.js';

const uuid = z.uuid();

/** Refuse un identifiant mal formé avant d'interroger la base (400 plutôt qu'une erreur SQL). */
const validateIdParam: RequestHandler = (req, _res, next) => {
  if (!uuid.safeParse(req.params.id).success) throw new ValidationError('Identifiant invalide.');
  next();
};

/** Administration du contenu, réservée aux administrateurs (ADM-01, ADM-05, NF-03). */
export function contentAdminRoutes(controller: ContentAdminController): Router {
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

  router.post('/import', validateBody(importRequestSchema), controller.importContent);

  router.get('/audit-logs', controller.auditLogs);
  return router;
}
