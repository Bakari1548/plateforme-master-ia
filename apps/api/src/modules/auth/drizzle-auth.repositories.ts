import type { Role } from '@mia/shared';
import { and, eq, gt, isNull } from 'drizzle-orm';
import type { Database } from '../../infrastructure/database/client.js';
import { ConflictError } from '../../shared/errors.js';
import { authTokens, sessions, userRoles, users } from '../../infrastructure/database/schema.js';
import type {
  AuthTokenRepository,
  SessionRepository,
  UserRepository,
} from './auth.repositories.js';
import type {
  AuthTokenType,
  AuthUser,
  NewAuthToken,
  NewSession,
  NewUser,
  StoredSession,
} from './auth.types.js';

/** Implémentations PostgreSQL (Drizzle) des dépôts d'authentification. */

export class DrizzleUserRepository implements UserRepository {
  constructor(private readonly db: Database) {}

  async findByEmail(email: string): Promise<AuthUser | null> {
    return this.findOne(eq(users.email, email));
  }

  async findById(id: string): Promise<AuthUser | null> {
    return this.findOne(eq(users.id, id));
  }

  async create(user: NewUser): Promise<AuthUser> {
    try {
      return await this.db.transaction(async (tx) => {
        const [created] = await tx
          .insert(users)
          .values({ name: user.name, email: user.email, passwordHash: user.passwordHash })
          .returning();
        if (!created) throw new Error('Insertion de l’utilisateur impossible.');
        await tx.insert(userRoles).values(user.roles.map((role) => ({ userId: created.id, role })));
        return toAuthUser(created, user.roles);
      });
    } catch (error) {
      // Deux inscriptions simultanées avec la même adresse : la contrainte d'unicité tranche.
      if (isUniqueViolation(error)) {
        throw new ConflictError('Un compte existe déjà avec cette adresse e-mail.');
      }
      throw error;
    }
  }

  async markEmailVerified(userId: string, at: Date): Promise<void> {
    await this.db
      .update(users)
      .set({ emailVerifiedAt: at, status: 'ACTIVE' })
      .where(and(eq(users.id, userId), eq(users.status, 'PENDING_VERIFICATION')));
  }

  async updatePasswordHash(userId: string, passwordHash: string): Promise<void> {
    await this.db.update(users).set({ passwordHash }).where(eq(users.id, userId));
  }

  private async findOne(where: ReturnType<typeof eq>): Promise<AuthUser | null> {
    const row = await this.db.query.users.findFirst({
      where,
      with: { roles: { columns: { role: true } } },
    });
    if (!row) return null;
    return toAuthUser(
      row,
      row.roles.map((r) => r.role),
    );
  }
}

export class DrizzleSessionRepository implements SessionRepository {
  constructor(private readonly db: Database) {}

  async create(session: NewSession): Promise<void> {
    await this.db.insert(sessions).values(session);
  }

  async findById(id: string): Promise<StoredSession | null> {
    const [row] = await this.db
      .select({ id: sessions.id, userId: sessions.userId, expiresAt: sessions.expiresAt })
      .from(sessions)
      .where(eq(sessions.id, id))
      .limit(1);
    return row ?? null;
  }

  async delete(id: string): Promise<void> {
    await this.db.delete(sessions).where(eq(sessions.id, id));
  }

  async deleteAllForUser(userId: string): Promise<void> {
    await this.db.delete(sessions).where(eq(sessions.userId, userId));
  }
}

export class DrizzleAuthTokenRepository implements AuthTokenRepository {
  constructor(private readonly db: Database) {}

  async create(token: NewAuthToken): Promise<void> {
    await this.db.insert(authTokens).values(token);
  }

  /** Une seule requête UPDATE … RETURNING : deux utilisations simultanées du même lien sont impossibles. */
  async consume(tokenHash: string, type: AuthTokenType, now: Date): Promise<string | null> {
    const [row] = await this.db
      .update(authTokens)
      .set({ usedAt: now })
      .where(
        and(
          eq(authTokens.tokenHash, tokenHash),
          eq(authTokens.type, type),
          isNull(authTokens.usedAt),
          gt(authTokens.expiresAt, now),
        ),
      )
      .returning({ userId: authTokens.userId });
    return row?.userId ?? null;
  }

  async invalidateAllForUser(userId: string, type: AuthTokenType, now: Date): Promise<void> {
    await this.db
      .update(authTokens)
      .set({ usedAt: now })
      .where(
        and(eq(authTokens.userId, userId), eq(authTokens.type, type), isNull(authTokens.usedAt)),
      );
  }
}

/** Code PostgreSQL 23505 (violation d'unicité), éventuellement enveloppé par Drizzle. */
function isUniqueViolation(error: unknown): boolean {
  for (let current: unknown = error; current; current = (current as { cause?: unknown }).cause) {
    if ((current as { code?: unknown }).code === '23505') return true;
  }
  return false;
}

function toAuthUser(row: typeof users.$inferSelect, roles: Role[]): AuthUser {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    passwordHash: row.passwordHash,
    status: row.status,
    emailVerifiedAt: row.emailVerifiedAt,
    roles,
  };
}
