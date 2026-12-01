import type {
  AuthTokenRepository,
  SessionRepository,
  UserRepository,
} from '../src/modules/auth/auth.repositories.js';
import type {
  AuthTokenType,
  AuthUser,
  NewAuthToken,
  NewSession,
  NewUser,
  StoredSession,
} from '../src/modules/auth/auth.types.js';
import type {
  Clock,
  EmailVerificationMessage,
  Notifier,
  PasswordHasher,
  PasswordResetMessage,
  Mailer,
  OutgoingMail,
  RandomSource,
  TokenService,
} from '../src/shared/ports.js';

/** Doublures de test : mêmes contrats que les vraies implémentations, en mémoire. */

export class FixedClock implements Clock {
  constructor(private current: Date = new Date('2026-12-01T10:00:00Z')) {}
  now(): Date {
    return new Date(this.current);
  }
  advance(ms: number): void {
    this.current = new Date(this.current.getTime() + ms);
  }
}

/** Hachage lisible et rapide, suffisant pour tester la logique (pas la cryptographie). */
export class FakePasswordHasher implements PasswordHasher {
  async hash(plain: string): Promise<string> {
    return `hashed:${plain}`;
  }
  async verify(hash: string, plain: string): Promise<boolean> {
    return hash === `hashed:${plain}`;
  }
}

export class SequentialTokenService implements TokenService {
  private counter = 0;
  generate(): string {
    this.counter += 1;
    return `token-${String(this.counter).padStart(24, '0')}`;
  }
  fingerprint(token: string): string {
    return `fp:${token}`;
  }
}

export class RecordingNotifier implements Notifier {
  readonly verifications: EmailVerificationMessage[] = [];
  readonly resets: PasswordResetMessage[] = [];
  async sendEmailVerification(message: EmailVerificationMessage): Promise<void> {
    this.verifications.push(message);
  }
  async sendPasswordReset(message: PasswordResetMessage): Promise<void> {
    this.resets.push(message);
  }
  /** Extrait le jeton du dernier lien envoyé. */
  static tokenFrom(link: string): string {
    const token = new URL(link).searchParams.get('token');
    if (!token) throw new Error(`Aucun jeton dans ${link}`);
    return token;
  }
}

export class InMemoryUserRepository implements UserRepository {
  readonly users = new Map<string, AuthUser>();
  private nextId = 1;

  async findByEmail(email: string): Promise<AuthUser | null> {
    return [...this.users.values()].find((u) => u.email === email) ?? null;
  }
  async findById(id: string): Promise<AuthUser | null> {
    return this.users.get(id) ?? null;
  }
  async create(user: NewUser): Promise<AuthUser> {
    const created: AuthUser = {
      ...user,
      id: `user-${this.nextId++}`,
      status: 'PENDING_VERIFICATION',
      emailVerifiedAt: null,
    };
    this.users.set(created.id, created);
    return created;
  }
  async markEmailVerified(userId: string, at: Date): Promise<void> {
    const user = this.users.get(userId);
    if (user) this.users.set(userId, { ...user, emailVerifiedAt: at, status: 'ACTIVE' });
  }
  async updatePasswordHash(userId: string, passwordHash: string): Promise<void> {
    const user = this.users.get(userId);
    if (user) this.users.set(userId, { ...user, passwordHash });
  }
}

export class InMemorySessionRepository implements SessionRepository {
  readonly sessions = new Map<string, StoredSession>();
  async create(session: NewSession): Promise<void> {
    this.sessions.set(session.id, {
      id: session.id,
      userId: session.userId,
      expiresAt: session.expiresAt,
    });
  }
  async findById(id: string): Promise<StoredSession | null> {
    return this.sessions.get(id) ?? null;
  }
  async delete(id: string): Promise<void> {
    this.sessions.delete(id);
  }
  async deleteAllForUser(userId: string): Promise<void> {
    for (const [id, s] of this.sessions) if (s.userId === userId) this.sessions.delete(id);
  }
}

interface StoredToken extends NewAuthToken {
  usedAt: Date | null;
}

export class InMemoryAuthTokenRepository implements AuthTokenRepository {
  readonly tokens: StoredToken[] = [];
  async create(token: NewAuthToken): Promise<void> {
    this.tokens.push({ ...token, usedAt: null });
  }
  async consume(tokenHash: string, type: AuthTokenType, now: Date): Promise<string | null> {
    const token = this.tokens.find(
      (t) => t.tokenHash === tokenHash && t.type === type && t.usedAt === null && t.expiresAt > now,
    );
    if (!token) return null;
    token.usedAt = now;
    return token.userId;
  }
  async invalidateAllForUser(userId: string, type: AuthTokenType, now: Date): Promise<void> {
    for (const t of this.tokens) {
      if (t.userId === userId && t.type === type && t.usedAt === null) t.usedAt = now;
    }
  }
}

/** Aléatoire déterministe : renvoie l'ordre reçu, ou l'ordre inverse. */
export class FixedRandom implements RandomSource {
  constructor(private readonly reverse = false) {}
  shuffle<T>(items: readonly T[]): T[] {
    return this.reverse ? [...items].reverse() : [...items];
  }
}

/** Garde les e-mails « envoyés » pour les vérifier. */
export class RecordingMailer implements Mailer {
  readonly sent: OutgoingMail[] = [];
  async send(mail: OutgoingMail): Promise<void> {
    this.sent.push(mail);
  }
}
