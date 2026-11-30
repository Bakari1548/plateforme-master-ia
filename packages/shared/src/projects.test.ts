import { describe, expect, it } from 'vitest';
import { evaluateRubric, submissionInputSchema } from './projects.js';

const criteria = [
  { id: 'a', maxPoints: 40, required: true },
  { id: 'b', maxPoints: 40, required: false },
  { id: 'c', maxPoints: 20, required: false },
];

describe('evaluateRubric (RG-07)', () => {
  it('valide à partir de la note minimale, ramenée sur 100', () => {
    expect(
      evaluateRubric(
        criteria,
        [
          { criterionId: 'a', points: 30 },
          { criterionId: 'b', points: 20 },
          { criterionId: 'c', points: 10 },
        ],
        60,
      ),
    ).toEqual({
      totalPoints: 60,
      maxPoints: 100,
      scorePercent: 60,
      passed: true,
    });
    expect(
      evaluateRubric(
        criteria,
        [
          { criterionId: 'a', points: 29 },
          { criterionId: 'b', points: 20 },
          { criterionId: 'c', points: 10 },
        ],
        60,
      ).passed,
    ).toBe(false);
  });

  it('un critère obligatoire à zéro empêche la validation', () => {
    const result = evaluateRubric(
      criteria,
      [
        { criterionId: 'a', points: 0 },
        { criterionId: 'b', points: 40 },
        { criterionId: 'c', points: 20 },
      ],
      60,
    );
    expect(result).toMatchObject({ scorePercent: 60, passed: false });
  });
});

describe('submissionInputSchema (PROJ-02)', () => {
  it('exige un dépôt GitHub et accepte un lien de démo facultatif', () => {
    expect(
      submissionInputSchema.safeParse({ githubUrl: 'https://github.com/awa/projet' }).success,
    ).toBe(true);
    expect(submissionInputSchema.safeParse({ githubUrl: 'https://github.com/awa' }).success).toBe(
      false,
    );
    expect(
      submissionInputSchema.safeParse({ githubUrl: 'https://github.com/a/b', demoUrl: 'ftp://x' })
        .success,
    ).toBe(false);
  });
});
