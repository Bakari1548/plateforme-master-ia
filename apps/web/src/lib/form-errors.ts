import type { FieldValues, Path, UseFormSetError } from 'react-hook-form';
import { ApiError } from '../services/api-client';

/**
 * Reporte les erreurs de validation renvoyées par l'API sur les champs du formulaire.
 * Renvoie le message général à afficher, ou null si tout est rattaché à un champ.
 */
export function applyServerErrors<T extends FieldValues>(
  error: unknown,
  setError: UseFormSetError<T>,
  fields: readonly Path<T>[],
): string | null {
  if (!(error instanceof ApiError)) return 'Une erreur inattendue est survenue.';
  const fieldErrors = error.fieldErrors;
  let attached = false;
  for (const field of fields) {
    const message = fieldErrors[field];
    if (message) {
      setError(field, { type: 'server', message });
      attached = true;
    }
  }
  return attached && error.code === 'VALIDATION_ERROR' ? null : error.message;
}
