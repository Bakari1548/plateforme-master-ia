import { desc, eq } from 'drizzle-orm';
import type { Database } from '../../infrastructure/database/client.js';
import { auditLogs, users } from '../../infrastructure/database/schema.js';
import type { AuditEntry, AuditLog, AuditLogView } from './audit.js';

export class DrizzleAuditLog implements AuditLog {
  constructor(private readonly db: Database) {}

  async record(entry: AuditEntry): Promise<void> {
    await this.db.insert(auditLogs).values({ ...entry, details: entry.details ?? null });
  }

  async latest(limit: number): Promise<AuditLogView[]> {
    const rows = await this.db
      .select({
        id: auditLogs.id,
        actorId: auditLogs.actorId,
        actorName: users.name,
        action: auditLogs.action,
        entityType: auditLogs.entityType,
        entityId: auditLogs.entityId,
        details: auditLogs.details,
        createdAt: auditLogs.createdAt,
      })
      .from(auditLogs)
      .leftJoin(users, eq(users.id, auditLogs.actorId))
      .orderBy(desc(auditLogs.createdAt))
      .limit(limit);
    return rows.map((row) => ({
      id: row.id,
      actorId: row.actorId,
      actorName: row.actorName,
      action: row.action,
      entityType: row.entityType,
      entityId: row.entityId,
      details: (row.details as Record<string, unknown> | null) ?? undefined,
      createdAt: row.createdAt,
    }));
  }
}
