import type { RequestHandler } from 'express';
import { z } from 'zod';
import { ValidationError } from '../errors.js';

const uuid = z.uuid();

/** Refuse un identifiant mal formé avant d'interroger la base (400 plutôt qu'une erreur SQL). */
export const validateIdParam: RequestHandler = (req, _res, next) => {
  if (!uuid.safeParse(req.params.id).success) throw new ValidationError('Identifiant invalide.');
  next();
};
