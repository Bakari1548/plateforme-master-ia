import { fileURLToPath } from 'node:url';
import { migrate } from 'drizzle-orm/node-postgres/migrator';
import { connectDatabase } from './client.js';

/** Dossier des migrations SQL versionnées (générées par drizzle-kit). */
export const MIGRATIONS_FOLDER = fileURLToPath(new URL('../../../drizzle', import.meta.url));

/** Applique les migrations en attente. Utilisé au déploiement et par les tests d'intégration. */
export async function runMigrations(databaseUrl: string): Promise<void> {
  const connection = connectDatabase(databaseUrl);
  try {
    await migrate(connection.db, { migrationsFolder: MIGRATIONS_FOLDER });
  } finally {
    await connection.close();
  }
}

// Exécution directe : `npm run db:migrate -w @mia/api`.
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const url = process.env.DATABASE_URL;
  if (!url) {
    console.error('DATABASE_URL est obligatoire.');
    process.exit(1);
  }
  runMigrations(url)
    .then(() => console.info('[db] Migrations appliquées.'))
    .catch((error: unknown) => {
      console.error('[db] Échec des migrations :', error);
      process.exit(1);
    });
}
