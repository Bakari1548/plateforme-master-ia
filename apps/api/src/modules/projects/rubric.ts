import { evaluateRubric, type ReviewInput } from '@mia/shared';
import { ValidationError } from '../../shared/errors.js';
import type { ProjectRecord } from './projects.types.js';

/**
 * Vérifie une notation : une note par critère de la grille, entre 0 et son maximum.
 * Renvoie le résultat RG-07 (note sur 100, validé ou non).
 */
export function gradeWithRubric(project: ProjectRecord, input: ReviewInput) {
  const known = new Map(project.criteria.map((c) => [c.id, c]));
  const seen = new Set<string>();
  for (const score of input.scores) {
    const criterion = known.get(score.criterionId);
    if (!criterion) throw new ValidationError('Critère inconnu dans la notation.');
    if (seen.has(score.criterionId)) throw new ValidationError('Un critère est noté deux fois.');
    if (score.points > criterion.maxPoints) {
      throw new ValidationError(
        `« ${criterion.label} » est noté sur ${criterion.maxPoints} points au plus.`,
      );
    }
    seen.add(score.criterionId);
  }
  const missing = project.criteria.filter((c) => !seen.has(c.id));
  if (missing.length > 0) {
    throw new ValidationError(
      `Notez tous les critères de la grille : ${missing.map((c) => `« ${c.label} »`).join(', ')}.`,
    );
  }
  return evaluateRubric(project.criteria, input.scores, project.passScore);
}
