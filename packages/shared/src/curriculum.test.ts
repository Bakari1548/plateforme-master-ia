import { describe, expect, it } from 'vitest';
import { contentBundleSchema, weekCreateSchema, weekUpdateSchema } from './curriculum.js';

describe('weekUpdateSchema', () => {
  it('une modification partielle ne remplit aucun champ absent', () => {
    expect(weekUpdateSchema.parse({ status: 'PUBLISHED' })).toEqual({ status: 'PUBLISHED' });
  });
});

describe('weekCreateSchema', () => {
  it('applique les valeurs par défaut à la création', () => {
    const week = weekCreateSchema.parse({
      blockId: '7d8fafc2-7981-4be4-b669-a28f3b049e3e',
      number: 1,
      title: 'Semaine 1',
      objective: 'Objectif',
    });
    expect(week).toMatchObject({
      labMarkdown: '',
      status: 'DRAFT',
      estimatedHours: null,
    });
  });
});

describe('Fichier d’import : cours', () => {
  const base = { blockNumber: 0, number: 2, title: 'Python scientifique', objective: 'Objectif' };

  it('garde les cours et rattache leurs exercices', () => {
    const bundle = contentBundleSchema.parse({
      weeks: [
        {
          ...base,
          lessons: [
            {
              title: 'Tableaux NumPy',
              estimatedMinutes: 45,
              contentMarkdown: '## Créer un tableau',
              exercises: [{ statementMarkdown: 'Énoncé', solutionMarkdown: 'Correction' }],
            },
          ],
        },
      ],
    });
    expect(bundle.weeks[0]!.lessons).toHaveLength(1);
    expect(bundle.weeks[0]!.lessons[0]!.exercises).toHaveLength(1);
    expect(bundle.weeks[0]!.exercises).toEqual([]);
  });

  it('transforme une leçon unique (ancien format) en un cours, avec ses exercices', () => {
    const bundle = contentBundleSchema.parse({
      weeks: [
        {
          ...base,
          lessonMarkdown: '## Leçon',
          exercises: [{ statementMarkdown: 'Énoncé', solutionMarkdown: 'Correction' }],
        },
      ],
    });
    expect(bundle.weeks[0]!.lessons).toEqual([
      {
        title: 'Python scientifique',
        estimatedMinutes: null,
        contentMarkdown: '## Leçon',
        exercises: [{ statementMarkdown: 'Énoncé', solutionMarkdown: 'Correction' }],
        audio: null,
        video: null,
      },
    ]);
    expect(bundle.weeks[0]!.exercises).toEqual([]);
  });

  it('refuse des cours et une leçon unique ensemble, et un cours vide', () => {
    const lesson = { title: 'Cours', contentMarkdown: 'Contenu' };
    expect(
      contentBundleSchema.safeParse({
        weeks: [{ ...base, lessonMarkdown: 'Leçon', lessons: [lesson] }],
      }).success,
    ).toBe(false);
    expect(
      contentBundleSchema.safeParse({
        weeks: [{ ...base, lessons: [{ ...lesson, contentMarkdown: '' }] }],
      }).success,
    ).toBe(false);
  });
});
