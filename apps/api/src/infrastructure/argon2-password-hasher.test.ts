import { describe, expect, it } from 'vitest';
import { Argon2PasswordHasher } from './argon2-password-hasher.js';

describe('Argon2PasswordHasher', () => {
  const hasher = new Argon2PasswordHasher();

  it('produit une empreinte Argon2id vérifiable', async () => {
    const hash = await hasher.hash('motdepasse42');
    expect(hash.startsWith('$argon2id$')).toBe(true);
    expect(await hasher.verify(hash, 'motdepasse42')).toBe(true);
    expect(await hasher.verify(hash, 'mauvais')).toBe(false);
  });

  it('renvoie false pour une empreinte invalide au lieu de planter', async () => {
    expect(await hasher.verify('pas-une-empreinte', 'x')).toBe(false);
  });
});
