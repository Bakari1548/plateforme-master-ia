import { sql } from 'drizzle-orm';
import type { Express } from 'express';
import { buildApp } from '../../src/composition-root.js';
import { loadEnv } from '../../src/config/env.js';
import {
  connectDatabase,
  type DatabaseConnection,
} from '../../src/infrastructure/database/client.js';
import { ALL_TABLES_SQL } from '../../src/infrastructure/database/schema.js';
import { FakePasswordHasher, FixedClock, RecordingNotifier } from '../fakes.js';

export const WEB_URL = 'http://localhost:5173';

export interface TestContext {
  app: Express;
  connection: DatabaseConnection;
  notifier: RecordingNotifier;
  clock: FixedClock;
}

/** Application complète branchée sur la vraie base de test ; e-mails et horloge simulés. */
export function createTestContext(): TestContext {
  const url = process.env.TEST_DATABASE_URL!;
  const env = loadEnv({
    NODE_ENV: 'test',
    DATABASE_URL: url,
    WEB_URL,
    RATE_LIMIT_ENABLED: 'false',
  });
  const connection = connectDatabase(url);
  const notifier = new RecordingNotifier();
  const clock = new FixedClock(new Date());
  const app = buildApp(env, connection.db, {
    notifier,
    clock,
    // Hachage rapide : la vraie implémentation Argon2 est testée séparément.
    hasher: new FakePasswordHasher(),
  });
  return { app, connection, notifier, clock };
}

export async function resetDatabase(connection: DatabaseConnection): Promise<void> {
  await connection.db.execute(sql`TRUNCATE ${ALL_TABLES_SQL} RESTART IDENTITY CASCADE`);
}
