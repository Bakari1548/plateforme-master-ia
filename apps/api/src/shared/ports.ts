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

/** Un e-mail à envoyer : texte brut obligatoire, HTML facultatif. */
export interface OutgoingMail {
  to: string;
  toName?: string;
  subject: string;
  text: string;
  html?: string;
}

/** Envoi effectif d'un e-mail (service transactionnel en production, console en développement). */
export interface Mailer {
  send(mail: OutgoingMail): Promise<void>;
}

export interface StoredFile {
  fileName: string;
  contentType: string;
  size: number;
  data: Buffer;
}

/** Stockage des fichiers envoyés (rapports PDF), remplaçable sans toucher au métier. */
export interface FileStorage {
  put(key: string, file: StoredFile): Promise<void>;
  get(key: string): Promise<StoredFile | null>;
  delete(key: string): Promise<void>;
}
