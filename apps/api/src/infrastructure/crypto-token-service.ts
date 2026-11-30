import { createHash, randomBytes } from 'node:crypto';
import type { TokenService } from '../shared/ports.js';

/** Jetons de 256 bits ; l'empreinte SHA-256 est la seule valeur conservée en base. */
export class CryptoTokenService implements TokenService {
  generate(): string {
    return randomBytes(32).toString('base64url');
  }

  fingerprint(token: string): string {
    return createHash('sha256').update(token).digest('hex');
  }
}
