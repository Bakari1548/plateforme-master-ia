import { randomInt } from 'node:crypto';
import type { RandomSource } from '../shared/ports.js';

/** Mélange de Fisher-Yates avec un hasard cryptographique (ordre imprévisible). */
export class CryptoRandom implements RandomSource {
  shuffle<T>(items: readonly T[]): T[] {
    const result = [...items];
    for (let i = result.length - 1; i > 0; i -= 1) {
      const j = randomInt(i + 1);
      [result[i], result[j]] = [result[j]!, result[i]!];
    }
    return result;
  }
}
