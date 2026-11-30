import { describe, expect, it } from 'vitest';
import { assessmentSettingsSchema, diagnosticLevel, examBundleSchema } from './assessments.js';

const question = (theme: string) => ({
  type: 'TRUE_FALSE' as const,
  theme,
  prompt: 'Énoncé',
  explanation: 'Explication',
  correctAnswer: true,
});

describe('diagnosticLevel (RG-04)', () => {
  it('tout juste = maîtrisé ; au moins la moitié = à revoir ; sinon à apprendre', () => {
    expect(diagnosticLevel(5, 5)).toBe('MASTERED');
    expect(diagnosticLevel(4, 5)).toBe('TO_REVIEW');
    expect(diagnosticLevel(2, 4)).toBe('TO_REVIEW');
    expect(diagnosticLevel(2, 5)).toBe('TO_LEARN');
    expect(diagnosticLevel(0, 5)).toBe('TO_LEARN');
  });
});

describe('examBundleSchema (RG-05)', () => {
  it('applique les valeurs par défaut', () => {
    const exam = examBundleSchema.parse({
      blockNumber: 2,
      drawRules: [{ theme: 'Vecteurs', count: 1 }],
      questions: [question('Vecteurs')],
    });
    expect(exam).toMatchObject({ passThreshold: 70, durationMinutes: 60, retryDelayHours: 48 });
  });

  it('refuse une répartition que la banque ne permet pas', () => {
    const result = examBundleSchema.safeParse({
      blockNumber: 1,
      drawRules: [{ theme: 'Vecteurs', count: 2 }],
      questions: [question('Vecteurs')],
    });
    expect(result.success).toBe(false);
    expect(result.error?.issues[0]?.message).toContain('2 question(s) « Vecteurs »');
  });

  it('refuse un thème en double dans la répartition', () => {
    const result = assessmentSettingsSchema.safeParse({
      drawRules: [
        { theme: 'Vecteurs', count: 1 },
        { theme: 'Vecteurs', count: 2 },
      ],
    });
    expect(result.success).toBe(false);
  });
});
