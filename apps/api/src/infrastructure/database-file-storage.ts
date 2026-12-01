import { eq } from 'drizzle-orm';
import type { FileStorage, StoredFile } from '../shared/ports.js';
import type { Database } from './database/client.js';
import { storedFiles } from './database/schema.js';

/**
 * Fichiers stockés dans PostgreSQL. Adapté à de petits volumes (un rapport PDF par version de
 * projet) et inclus d'office dans les sauvegardes de la base.
 */
export class DatabaseFileStorage implements FileStorage {
  constructor(private readonly db: Database) {}

  async put(key: string, file: StoredFile): Promise<void> {
    await this.db
      .insert(storedFiles)
      .values({ key, ...file })
      .onConflictDoUpdate({ target: storedFiles.key, set: { ...file } });
  }

  async get(key: string): Promise<StoredFile | null> {
    const [row] = await this.db
      .select({
        fileName: storedFiles.fileName,
        contentType: storedFiles.contentType,
        size: storedFiles.size,
        data: storedFiles.data,
      })
      .from(storedFiles)
      .where(eq(storedFiles.key, key))
      .limit(1);
    return row ?? null;
  }

  async delete(key: string): Promise<void> {
    await this.db.delete(storedFiles).where(eq(storedFiles.key, key));
  }
}
