import { runMigrations } from '../../src/infrastructure/database/migrate.js';

/**
 * Prépare la base de test une fois avant tous les tests d'intégration.
 * TEST_DATABASE_URL doit pointer vers une base dédiée : elle est vidée entre les tests.
 */
export default async function setup(): Promise<void> {
  const url = process.env.TEST_DATABASE_URL;
  if (!url) {
    throw new Error(
      'TEST_DATABASE_URL est obligatoire pour les tests d’intégration (base PostgreSQL dédiée).',
    );
  }
  await runMigrations(url);
}
