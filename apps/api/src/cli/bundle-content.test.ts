import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { bundleContent, parseExercises } from './bundle-content.js';

describe('parseExercises', () => {
  it('sépare les exercices et leurs corrections', () => {
    const md =
      '## Exercice 1\nÉnoncé A\n### Correction\nCorrection A\n\n## Exercice 2\nÉnoncé B\n### Correction\nCorrection B';
    expect(parseExercises(md, 'test')).toEqual([
      { statementMarkdown: 'Énoncé A', solutionMarkdown: 'Correction A' },
      { statementMarkdown: 'Énoncé B', solutionMarkdown: 'Correction B' },
    ]);
  });

  it('refuse un exercice sans correction', () => {
    expect(() => parseExercises('## Exercice 1\nÉnoncé seul', 'exercices.md')).toThrow(
      /Correction/,
    );
  });

  it('accepte un fichier vide', () => {
    expect(parseExercises('', 'test')).toEqual([]);
  });
});

describe('bundleContent', () => {
  it('regroupe le contenu du dépôt en un fichier valide', () => {
    const contentDir = fileURLToPath(new URL('../../../../content', import.meta.url));
    const bundle = bundleContent(contentDir);
    const week1 = bundle.weeks.find((w) => w.number === 1);
    expect(week1).toMatchObject({ blockNumber: 0, estimatedHours: 10 });
    expect(week1!.exercises).toHaveLength(3);
    expect(week1!.lessonMarkdown).toContain('## Objectifs de la semaine');
  });
});
