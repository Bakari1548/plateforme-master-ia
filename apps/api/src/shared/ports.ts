/**
 * Interfaces transverses (principe d'inversion des dépendances) : les services en dépendent,
 * les implémentations concrètes vivent dans `infrastructure/` et sont injectées par la racine de composition.
 */

export interface Clock {
  now(): Date;
}

/** Hasard injecté : mélange des questions et des choix, remplaçable par un ordre fixe dans les tests. */
export interface RandomSource {
  shuffle<T>(items: readonly T[]): T[];
}

export interface PasswordHasher {
  hash(plain: string): Promise<string>;
  verify(hash: string, plain: string): Promise<boolean>;
}

/** Jetons secrets (session, confirmation d'e-mail, réinitialisation) : seule l'empreinte est stockée. */
export interface TokenService {
  generate(): string;
  fingerprint(token: string): string;
}

export interface EmailVerificationMessage {
  to: string;
  name: string;
  link: string;
}

export interface PasswordResetMessage {
  to: string;
  name: string;
  link: string;
}

export interface Notifier {
  sendEmailVerification(message: EmailVerificationMessage): Promise<void>;
  sendPasswordReset(message: PasswordResetMessage): Promise<void>;
}
