import { describe, expect, it } from 'vitest';
import { PROGRAMME, programmeTotals } from './programme.js';

describe('PROGRAMME', () => {
  it('compte 7 blocs et 50 semaines numérotées sans trou', () => {
    expect(PROGRAMME.map((b) => b.number)).toEqual([0, 1, 2, 3, 4, 5, 6]);
    const numbers = PROGRAMME.flatMap((b) => b.weeks.map((w) => w.number));
    expect(numbers).toEqual(Array.from({ length: 50 }, (_, i) => i + 1));
  });

  it('donne à chaque semaine un objectif et entre 2 et 8 cours distincts', () => {
    for (const week of PROGRAMME.flatMap((b) => b.weeks)) {
      expect(week.objective.length).toBeGreaterThan(10);
      expect(week.lessons.length).toBeGreaterThanOrEqual(2);
      expect(week.lessons.length).toBeLessThanOrEqual(8);
      expect(new Set(week.lessons).size).toBe(week.lessons.length);
    }
  });

  it('totalise 213 cours', () => {
    expect(programmeTotals()).toEqual({ blocks: 7, weeks: 50, lessons: 213 });
  });
});
