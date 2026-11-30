import { desc } from 'drizzle-orm';
import type { Database } from '../../infrastructure/database/client.js';
import { auditLogs } from '../../infrastructure/database/schema.js';
import type { AuditEntry, AuditLog, AuditLogView } from './audit.js';

export class DrizzleAuditLog implements AuditLog {
  constructor(private readonly db: Database) {}

  async record(entry: AuditEntry): Promise<void> {
    await this.db.insert(auditLogs).values({ ...entry, details: entry.details ?? null });
  }

  async latest(limit: number): Promise<AuditLogView[]> {
    const rows = await this.db
      .select()
      .from(auditLogs)
      .orderBy(desc(auditLogs.createdAt))
      .limit(limit);
    return rows.map((row) => ({
      id: row.id,
      actorId: row.actorId,
      action: row.action,
      entityType: row.entityType,
      entityId: row.entityId,
      details: (row.details as Record<string, unknown> | null) ?? undefined,
      createdAt: row.createdAt,
    }));
  }
}
