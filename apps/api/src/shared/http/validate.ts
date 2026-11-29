import type { RequestHandler } from 'express';
import type { ZodType } from 'zod';
import { ValidationError } from '../errors.js';

/** Valide le corps de la requête avec un schéma Zod partagé ; remplace le corps par la valeur nettoyée. */
export function validateBody(schema: ZodType): RequestHandler {
  return (req, _res, next) => {
    const result = schema.safeParse(req.body ?? {});
    if (!result.success) {
      const fields: Record<string, string> = {};
      for (const issue of result.error.issues) {
        const key = issue.path.join('.') || '_';
        fields[key] ??= issue.message;
      }
      throw new ValidationError('Certaines informations sont invalides.', { fields });
    }
    req.body = result.data;
    next();
  };
}
