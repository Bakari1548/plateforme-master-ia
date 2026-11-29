import type { Role } from '@mia/shared';

export type UserStatus = 'PENDING_VERIFICATION' | 'ACTIVE' | 'DISABLED';
export type AuthTokenType = 'EMAIL_VERIFICATION' | 'PASSWORD_RESET';

/** Vue d'un utilisateur côté authentification (indépendante de l'outil d'accès aux données). */
export interface AuthUser {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  status: UserStatus;
  emailVerifiedAt: Date | null;
  roles: Role[];
}

export interface NewUser {
  name: string;
  email: string;
  passwordHash: string;
  roles: Role[];
}

export interface NewSession {
  id: string; // empreinte du jeton
  userId: string;
  expiresAt: Date;
  userAgent: string | null;
}

export interface StoredSession {
  id: string;
  userId: string;
  expiresAt: Date;
}

export interface NewAuthToken {
  userId: string;
  type: AuthTokenType;
  tokenHash: string;
  expiresAt: Date;
}
