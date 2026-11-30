import type { RequestHandler } from 'express';
import { z } from 'zod';
import { ValidationError } from '../errors.js';

const uuid = z.uuid();

/** Refuse un identifiant mal formé avant d'interroger la base (400 plutôt qu'une erreur SQL). */
export const validateIdParam: RequestHandler = (req, _res, next) => {
  if (!uuid.safeParse(req.params.id).success) throw new ValidationError('Identifiant invalide.');
  next();
};

/** Même vérification pour un autre paramètre d'identifiant (par exemple `:questionId`). */
export const validateUuidParam =
  (name: string): RequestHandler =>
  (req, _res, next) => {
    if (!uuid.safeParse(req.params[name]).success)
      throw new ValidationError('Identifiant invalide.');
    next();
  };

/** Numéro entier positif ou nul dans l'adresse (numéro de bloc, de semaine). */
export function intParam(value: unknown, min = 0): number {
  const number = Number(value);
  if (!Number.isInteger(number) || number < min || number > 10_000) {
    throw new ValidationError('Numéro invalide.');
  }
  return number;
}
