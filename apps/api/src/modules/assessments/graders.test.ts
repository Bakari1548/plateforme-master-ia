import { describe, expect, it } from 'vitest';
import { defaultGraders, type GradableQuestion } from './graders.js';

const graders = defaultGraders();
const choices = [
  { id: 'a', text: '4 et 2' },
  { id: 'b', text: '6 et 0' },
  { id: 'c', text: '8 et 1' },
];

describe('correcteurs de questions', () => {
  it('choix unique : seule la bonne réponse est juste', () => {
    const q: GradableQuestion = {
      type: 'SINGLE_CHOICE',
      choices,
      correctAnswer: 'a',
      tolerance: null,
    };
    expect(graders.isCorrect(q, 'a')).toBe(true);
    expect(graders.isCorrect(q, 'b')).toBe(false);
    expect(graders.isCorrect(q, null)).toBe(false);
    expect(graders.isCorrect(q, ['a'])).toBe(false);
  });

  it('choix multiples : il faut toutes les bonnes réponses et aucune mauvaise, dans n’importe quel ordre', () => {
    const q: GradableQuestion = {
      type: 'MULTIPLE_CHOICE',
      choices,
      correctAnswer: ['a', 'c'],
      tolerance: null,
    };
    expect(graders.isCorrect(q, ['c', 'a'])).toBe(true);
    expect(graders.isCorrect(q, ['a'])).toBe(false);
    expect(graders.isCorrect(q, ['a', 'b', 'c'])).toBe(false);
    expect(graders.isCorrect(q, 'a')).toBe(false);
  });

  it('vrai ou faux', () => {
    const q: GradableQuestion = {
      type: 'TRUE_FALSE',
      choices: null,
      correctAnswer: false,
      tolerance: null,
    };
    expect(graders.isCorrect(q, false)).toBe(true);
    expect(graders.isCorrect(q, true)).toBe(false);
    expect(graders.isCorrect(q, 'false')).toBe(false);
  });

  it('numérique : accepte les réponses dans la tolérance', () => {
    const q: GradableQuestion = {
      type: 'NUMERIC',
      choices: null,
      correctAnswer: 0.3,
      tolerance: 0.01,
    };
    expect(graders.isCorrect(q, 0.1 + 0.2)).toBe(true);
    expect(graders.isCorrect(q, 0.305)).toBe(true);
    expect(graders.isCorrect(q, 0.32)).toBe(false);
    expect(graders.isCorrect(q, Number.NaN)).toBe(false);
  });

  it('numérique sans tolérance : valeur exacte (aux erreurs d’arrondi près)', () => {
    const q: GradableQuestion = { type: 'NUMERIC', choices: null, correctAnswer: 8, tolerance: 0 };
    expect(graders.isCorrect(q, 8)).toBe(true);
    expect(graders.isCorrect(q, 8.001)).toBe(false);
  });
});
