import { describe, expect, it } from 'vitest';
import { weekCreateSchema, weekUpdateSchema } from './curriculum.js';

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
      lessonMarkdown: '',
      labMarkdown: '',
      status: 'DRAFT',
      estimatedHours: null,
    });
  });
});
