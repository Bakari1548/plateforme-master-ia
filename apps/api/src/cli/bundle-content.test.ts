import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterEach, describe, expect, it } from 'vitest';
import {
  bundleContent,
  parseExam,
  parseExercises,
  parseLessons,
  parseQuiz,
} from './bundle-content.js';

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

describe('parseQuiz', () => {
  const md = [
    'Seuil : 80',
    '## Question 1',
    'Type : choix unique',
    'Thème : Dérivées',
    'Difficulté : facile',
    '',
    'Dérivée de $x^2$ ?',
    '- [ ] $x$',
    '- [x] $2x$',
    '### Explication',
    'Règle de la puissance.',
    '## Question 2',
    'Type : numérique',
    'Thème : Calcul',
    'Réponse : 2,5',
    'Tolérance : 0,01',
    'Combien vaut 5/2 ?',
    '### Explication',
    'Division.',
    '## Question 3',
    'Type : vrai ou faux',
    'Thème : Matrices',
    'Réponse : faux',
    'Le produit matriciel est commutatif.',
    '### Explication',
    'Contre-exemple dans la leçon.',
  ].join('\n');

  it('lit le seuil, les choix, la réponse et la tolérance', () => {
    const quiz = parseQuiz(md, 'quiz.md')!;
    expect(quiz.passThreshold).toBe(80);
    expect(quiz.questions).toEqual([
      {
        type: 'SINGLE_CHOICE',
        theme: 'Dérivées',
        difficulty: 'EASY',
        prompt: 'Dérivée de $x^2$ ?',
        explanation: 'Règle de la puissance.',
        choices: [
          { id: 'a', text: '$x$' },
          { id: 'b', text: '$2x$' },
        ],
        correctAnswer: 'b',
      },
      {
        type: 'NUMERIC',
        theme: 'Calcul',
        difficulty: 'MEDIUM',
        prompt: 'Combien vaut 5/2 ?',
        explanation: 'Division.',
        correctAnswer: 2.5,
        tolerance: 0.01,
      },
      {
        type: 'TRUE_FALSE',
        theme: 'Matrices',
        difficulty: 'MEDIUM',
        prompt: 'Le produit matriciel est commutatif.',
        explanation: 'Contre-exemple dans la leçon.',
        correctAnswer: false,
      },
    ]);
  });

  it('signale une question mal formée avec sa position', () => {
    expect(() =>
      parseQuiz(
        '## Q\nType : choix unique\nThème : X\nÉnoncé\n- [ ] a\n- [ ] b\n### Explication\nE',
        'quiz.md',
      ),
    ).toThrow(/question 1 : cochez exactement un choix/);
    expect(() =>
      parseQuiz('## Q\nType : dissertation\nÉnoncé\n### Explication\nE', 'quiz.md'),
    ).toThrow(/Type/);
    expect(() => parseQuiz('## Q\nType : vrai ou faux\nÉnoncé', 'quiz.md')).toThrow(/Explication/);
  });

  it('renvoie undefined sans fichier', () => {
    expect(parseQuiz('', 'quiz.md')).toBeUndefined();
  });
});

describe('parseExam', () => {
  it('lit les réglages, la répartition et la semaine de chaque question', () => {
    const md = [
      'Seuil : 86',
      'Durée : 45',
      'Délai : 48',
      'Tirage : Vecteurs = 2',
      'Tirage : Matrices = 1',
      '## Question 1',
      'Type : vrai ou faux',
      'Thème : Vecteurs',
      'Semaine : 3',
      'Réponse : vrai',
      'Énoncé.',
      '### Explication',
      'Parce que.',
    ].join('\n');
    expect(parseExam(md, 1, 'examen.md')).toEqual({
      blockNumber: 1,
      passThreshold: 86,
      durationMinutes: 45,
      retryDelayHours: 48,
      drawRules: [
        { theme: 'Vecteurs', count: 2 },
        { theme: 'Matrices', count: 1 },
      ],
      questions: [
        {
          type: 'TRUE_FALSE',
          theme: 'Vecteurs',
          difficulty: 'MEDIUM',
          prompt: 'Énoncé.',
          explanation: 'Parce que.',
          weekNumber: 3,
          correctAnswer: true,
        },
      ],
    });
  });

  it('signale une répartition mal écrite', () => {
    expect(() => parseExam('Tirage : Vecteurs deux\n', 1, 'examen.md')).toThrow(/Thème = 3/);
  });
});

describe('parseLessons', () => {
  let dir = '';
  const write = (files: Record<string, string>) => {
    dir = mkdtempSync(join(tmpdir(), 'cours-'));
    for (const [name, text] of Object.entries(files)) writeFileSync(join(dir, name), text);
  };
  afterEach(() => {
    if (dir) rmSync(dir, { recursive: true, force: true });
  });

  it('lit les cours dans l’ordre des fichiers, avec leur durée et leurs exercices', () => {
    write({
      '02-integrales.md': '# Intégrales\n\nContenu B',
      '01-derivees.md': '# Dérivées\nDurée : 45 min\n\nContenu A',
      '01-derivees.exercices.md': '## Exercice 1\nÉnoncé\n### Correction\nSolution',
    });
    expect(parseLessons(dir, 'cours')).toEqual([
      {
        title: 'Dérivées',
        estimatedMinutes: 45,
        contentMarkdown: 'Contenu A',
        exercises: [{ statementMarkdown: 'Énoncé', solutionMarkdown: 'Solution' }],
      },
      { title: 'Intégrales', estimatedMinutes: null, contentMarkdown: 'Contenu B', exercises: [] },
    ]);
  });

  it('refuse un cours sans titre, un cours vide et des exercices orphelins', () => {
    write({ '01-a.md': 'Pas de titre' });
    expect(() => parseLessons(dir, 'cours')).toThrow(/# Titre du cours/);
    rmSync(dir, { recursive: true });
    write({ '01-a.md': '# Titre\nDurée : 30 min\n' });
    expect(() => parseLessons(dir, 'cours')).toThrow(/vide/);
    rmSync(dir, { recursive: true });
    write({
      '01-a.md': '# Titre\n\nContenu',
      '01-b.exercices.md': '## Exercice 1\nÉ\n### Correction\nC',
    });
    expect(() => parseLessons(dir, 'cours')).toThrow(/aucun cours ne porte ce nom/);
  });
});

describe('bundleContent', () => {
  it('regroupe le contenu du dépôt en un fichier valide', () => {
    const contentDir = fileURLToPath(new URL('../../../../content', import.meta.url));
    const bundle = bundleContent(contentDir);
    for (const number of [1, 2]) {
      const week = bundle.weeks.find((w) => w.number === number)!;
      expect(week.lessons.length).toBeGreaterThanOrEqual(3);
      expect(week.exercises).toHaveLength(0);
      for (const lesson of week.lessons) {
        expect(lesson.estimatedMinutes).not.toBeNull();
        expect(lesson.contentMarkdown).toContain('## Objectifs du cours');
        expect(lesson.contentMarkdown).toContain('## À retenir');
      }
    }
    const week1 = bundle.weeks.find((w) => w.number === 1)!;
    expect(week1).toMatchObject({ blockNumber: 0, estimatedHours: 10 });
    expect(week1.lessons[0]!.title).toBe('Le parcours et vos outils');
    expect(week1.lessons.flatMap((l) => l.exercises).length).toBeGreaterThanOrEqual(3);
    expect(week1.quiz?.questions).toHaveLength(10);
    expect(week1.quiz?.passThreshold).toBe(70);
    expect(bundle.diagnostic?.questions.length).toBeGreaterThanOrEqual(20);
  });
});
