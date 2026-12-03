import type {
  BlockNotesDto,
  ContentReportDto,
  ContentReportStatus,
  ContentReportTargetKind,
} from '@mia/shared';

export interface StoredNote {
  contentMarkdown: string;
  updatedAt: Date;
}

/** Fiches de révision : une par apprenant et par semaine. */
export interface NoteRepository {
  find(userId: string, weekId: string): Promise<StoredNote | null>;
  save(userId: string, weekId: string, contentMarkdown: string, at: Date): Promise<StoredNote>;
  delete(userId: string, weekId: string): Promise<void>;
  /** Semaines publiées d'un bloc, dans l'ordre, avec la fiche de l'apprenant quand il en a une. */
  listForBlock(userId: string, blockId: string): Promise<Omit<BlockNotesDto, 'learnerName'> | null>;
}

export interface NewContentReport {
  userId: string;
  weekId: string | null;
  lessonId: string | null;
  questionId: string | null;
  exerciseId: string | null;
  message: string;
}

export interface ContentReportResolutionRecord {
  status: Exclude<ContentReportStatus, 'OPEN'>;
  resolutionNote: string | null;
  resolvedById: string;
  resolvedAt: Date;
}

/** Signalements d'erreurs dans le contenu (PAR-06). */
export interface ContentReportRepository {
  countOpen(userId: string): Promise<number>;
  create(report: NewContentReport): Promise<string>;
  find(id: string): Promise<ContentReportDto | null>;
  list(status: ContentReportStatus | null, limit: number): Promise<ContentReportDto[]>;
  /** Clôt un signalement encore ouvert ; faux s'il a déjà été traité entre-temps. */
  resolve(id: string, resolution: ContentReportResolutionRecord): Promise<boolean>;
  /** Semaine de rattachement d'un cours, d'une question ou d'un exercice, ou undefined s'il n'existe pas. */
  findTargetWeek(
    kind: Exclude<ContentReportTargetKind, 'WEEK'>,
    id: string,
  ): Promise<string | null | undefined>;
}

export interface AdminDirectory {
  admins(): Promise<{ id: string; name: string; email: string }[]>;
}

export interface UserNameReader {
  nameOf(userId: string): Promise<string>;
}
