import { diagnosticLevel, type AssessmentType, type AttemptReport } from '@mia/shared';
import type { StoredAnswer } from './assessments.types.js';

/**
 * Rapport d'une tentative corrigée (TEST-01, TEST-04) : résultat par thème (avec le classement
 * « maîtrisé / à revoir / à apprendre » pour le diagnostic) et semaines des questions manquées.
 * Calculé à partir des copies figées : il ne change pas si les questions sont modifiées (RG-12).
 */
export function buildReport(kind: AssessmentType, answers: StoredAnswer[]): AttemptReport {
  const themes = new Map<string, { correct: number; total: number }>();
  const weeks = new Map<number, string>();
  for (const a of answers) {
    const entry = themes.get(a.snapshot.theme) ?? { correct: 0, total: 0 };
    entry.total += 1;
    if (a.isCorrect) entry.correct += 1;
    themes.set(a.snapshot.theme, entry);
    const { weekNumber, weekTitle } = a.snapshot;
    if (!a.isCorrect && weekNumber) weeks.set(weekNumber, weekTitle ?? `Semaine ${weekNumber}`);
  }
  return {
    byTheme: [...themes].map(([theme, { correct, total }]) => ({
      theme,
      correct,
      total,
      percent: Math.round((correct / total) * 1000) / 10,
      level: kind === 'DIAGNOSTIC' ? diagnosticLevel(correct, total) : null,
    })),
    weeksToReview:
      kind === 'EXAM'
        ? [...weeks].sort(([a], [b]) => a - b).map(([number, title]) => ({ number, title }))
        : [],
  };
}
