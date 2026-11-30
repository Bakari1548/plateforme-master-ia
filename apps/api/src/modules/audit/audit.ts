/** Journal des actions d'administration (NF-03). */

export interface AuditEntry {
  actorId: string;
  action: string;
  entityType: string;
  entityId: string;
  details?: Record<string, unknown>;
}

export interface AuditLogView extends AuditEntry {
  id: string;
  createdAt: Date;
}

export interface AuditLog {
  record(entry: AuditEntry): Promise<void>;
  latest(limit: number): Promise<AuditLogView[]>;
}
