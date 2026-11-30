import { buildApp } from './composition-root.js';
import { loadEnv } from './config/env.js';
import { connectDatabase } from './infrastructure/database/client.js';

const env = loadEnv();
const connection = connectDatabase(env.DATABASE_URL);
const app = buildApp(env, connection.db);

const server = app.listen(env.PORT, () => {
  console.info(`[api] À l'écoute sur http://localhost:${env.PORT}/api/v1`);
});

/** Arrêt propre : on termine les requêtes en cours, puis on ferme la base. */
function shutdown(signal: string): void {
  console.info(`[api] ${signal} reçu, arrêt en cours…`);
  server.close(() => {
    connection
      .close()
      .catch((error: unknown) => console.error('[api] Fermeture de la base :', error))
      .finally(() => process.exit(0));
  });
}

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));
