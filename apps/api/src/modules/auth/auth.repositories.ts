import type {
  AuthTokenType,
  AuthUser,
  NewAuthToken,
  NewSession,
  NewUser,
  StoredSession,
} from './auth.types.js';

/**
 * Interfaces des dépôts, petites et ciblées (principe de ségrégation des interfaces).
 * Les implémentations concrètes (base PostgreSQL, mémoire pour les tests) sont interchangeables (Liskov).
 */

export interface UserRepository {
  findByEmail(email: string): Promise<AuthUser | null>;
  findById(id: string): Promise<AuthUser | null>;
  create(user: NewUser): Promise<AuthUser>;
  /** Enregistre la confirmation de l'adresse et active le compte (statut ACTIVE). */
  markEmailVerified(userId: string, at: Date): Promise<void>;
  updatePasswordHash(userId: string, passwordHash: string): Promise<void>;
}

export interface SessionRepository {
  create(session: NewSession): Promise<void>;
  findById(id: string): Promise<StoredSession | null>;
  delete(id: string): Promise<void>;
  deleteAllForUser(userId: string): Promise<void>;
}

export interface AuthTokenRepository {
  create(token: NewAuthToken): Promise<void>;
  /**
   * Consomme un jeton de façon atomique : il doit exister, être du bon type, ne pas être expiré
   * ni déjà utilisé. Renvoie l'identifiant de l'utilisateur, ou null. Un jeton ne sert qu'une fois.
   */
  consume(tokenHash: string, type: AuthTokenType, now: Date): Promise<string | null>;
  /** Invalide les jetons encore valides d'un utilisateur (par exemple avant d'en émettre un nouveau). */
  invalidateAllForUser(userId: string, type: AuthTokenType, now: Date): Promise<void>;
}
