import { eq, sql } from 'drizzle-orm';
import request from 'supertest';
import type { Express } from 'express';
import { buildApp } from '../../src/composition-root.js';
import { loadEnv } from '../../src/config/env.js';
import {
  connectDatabase,
  type DatabaseConnection,
} from '../../src/infrastructure/database/client.js';
import { ALL_TABLES_SQL, userRoles, users } from '../../src/infrastructure/database/schema.js';
import { seedCurriculum } from '../../src/infrastructure/database/seed.js';
import { FakePasswordHasher, FixedClock, RecordingMailer, RecordingNotifier } from '../fakes.js';

export const PASSWORD = 'motdepasse42';

export const WEB_URL = 'http://localhost:5173';

export interface TestContext {
  app: Express;
  connection: DatabaseConnection;
  notifier: RecordingNotifier;
  mailer: RecordingMailer;
  clock: FixedClock;
}

/** Application complète branchée sur la vraie base de test ; e-mails et horloge simulés. */
export function createTestContext(extraEnv: Record<string, string> = {}): TestContext {
  const url = process.env.TEST_DATABASE_URL!;
  const env = loadEnv({
    NODE_ENV: 'test',
    DATABASE_URL: url,
    WEB_URL,
    RATE_LIMIT_ENABLED: 'false',
    EMAIL_VERIFICATION_REQUIRED: 'true',
    ...extraEnv,
  });
  const connection = connectDatabase(url);
  const notifier = new RecordingNotifier();
  const mailer = new RecordingMailer();
  const clock = new FixedClock(new Date());
  const app = buildApp(env, connection.db, {
    notifier,
    clock,
    mailer,
    // Hachage rapide : la vraie implémentation Argon2 est testée séparément.
    hasher: new FakePasswordHasher(),
  });
  return { app, connection, notifier, mailer, clock };
}

export async function resetDatabase(connection: DatabaseConnection): Promise<void> {
  await connection.db.execute(sql`TRUNCATE ${ALL_TABLES_SQL} RESTART IDENTITY CASCADE`);
}

/** Base vide + formation et 7 blocs (comme `npm run db:seed -w @mia/api`). */
export async function resetWithCurriculum(connection: DatabaseConnection): Promise<void> {
  await resetDatabase(connection);
  await seedCurriculum(connection.db);
}

/** Inscrit, confirme et connecte un utilisateur ; renvoie un agent qui garde le cookie de session. */
export async function signedInAgent(
  ctx: TestContext,
  email: string,
  options: { admin?: boolean; reviewer?: boolean; name?: string } = {},
) {
  await request(ctx.app)
    .post('/api/v1/auth/register')
    .send({ name: options.name ?? 'Test', email, password: PASSWORD })
    .expect(201);
  const token = RecordingNotifier.tokenFrom(ctx.notifier.verifications.at(-1)!.link);
  await request(ctx.app).post('/api/v1/auth/verify-email').send({ token }).expect(200);
  if (options.admin || options.reviewer) {
    const [user] = await ctx.connection.db
      .select({ id: users.id })
      .from(users)
      .where(eq(users.email, email));
    await ctx.connection.db
      .insert(userRoles)
      .values({ userId: user!.id, role: options.admin ? 'ADMIN' : 'REVIEWER' });
  }
  const agent = request.agent(ctx.app);
  await agent.post('/api/v1/auth/login').send({ email, password: PASSWORD }).expect(200);
  return agent;
}
