import { describe, expect, it } from 'vitest';
import { loginSchema, registerSchema } from './auth.js';

describe('registerSchema', () => {
  it('normalise l’e-mail et accepte un mot de passe valide', () => {
    const result = registerSchema.parse({
      name: '  Awa Diop ',
      email: '  Awa@Example.COM ',
      password: 'motdepasse42',
    });
    expect(result).toEqual({
      name: 'Awa Diop',
      email: 'awa@example.com',
      password: 'motdepasse42',
    });
  });

  it('refuse un mot de passe trop court', () => {
    const result = registerSchema.safeParse({ name: 'Awa', email: 'a@b.sn', password: 'court1' });
    expect(result.success).toBe(false);
  });

  it('refuse un mot de passe sans chiffre', () => {
    const result = registerSchema.safeParse({
      name: 'Awa',
      email: 'a@b.sn',
      password: 'sanschiffresici',
    });
    expect(result.success).toBe(false);
  });
});

describe('loginSchema', () => {
  it('refuse une adresse invalide', () => {
    expect(loginSchema.safeParse({ email: 'pas-un-email', password: 'x' }).success).toBe(false);
  });
});
