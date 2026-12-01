import type {
  CriterionInput,
  ProjectInput,
  ReviewMode,
  ReviewerQueueItem,
  SubmissionInput,
  SubmissionStatus,
} from '@mia/shared';
import type { NewReview, ProjectRecord, SubmissionRecord } from './projects.types.js';

export interface ProjectReadRepository {
  findProject(id: string): Promise<ProjectRecord | null>;
  /** Mode de correction de la formation du projet (RG-08). */
  reviewMode(courseId: string): Promise<ReviewMode>;
}

export interface SubmissionRepository {
  find(id: string): Promise<SubmissionRecord | null>;
  /** Mes versions d'un projet, la plus récente d'abord. */
  listForUser(projectId: string, userId: string): Promise<SubmissionRecord[]>;
  create(
    projectId: string,
    userId: string,
    version: number,
    input: SubmissionInput,
  ): Promise<string>;
  update(id: string, input: SubmissionInput): Promise<void>;
  setReport(id: string, fileKey: string | null): Promise<void>;
  /**
   * Change le statut si le dépôt est encore dans l'un des statuts attendus ; renvoie false sinon
   * (deux envois ou deux corrections simultanés n'aboutissent qu'une fois).
   */
  transition(
    id: string,
    from: SubmissionStatus[],
    to: SubmissionStatus,
    submittedAt?: Date,
  ): Promise<boolean>;
  /** Auto-évaluation : une seule par dépôt, remplacée tant que le dépôt est en brouillon. */
  saveSelfReview(review: NewReview): Promise<void>;
  addReview(review: NewReview): Promise<void>;
  /** Dépôts déposés ou en correction, hors ceux de `excludeUserId` (RG-09). */
  queue(excludeUserId: string | null): Promise<ReviewerQueueItem[]>;
}

/** Destinataires des e-mails « nouveau dépôt » (NOTIF-02). */
export interface ReviewerDirectory {
  reviewers(): Promise<{ id: string; name: string; email: string }[]>;
}

export interface ProjectAdminRepository {
  findBlock(blockId: string): Promise<{ id: string; number: number } | null>;
  findByBlock(blockId: string): Promise<(ProjectRecord & { submissionCount: number }) | null>;
  findById(id: string): Promise<(ProjectRecord & { submissionCount: number }) | null>;
  upsertForBlock(blockId: string, input: Required<ProjectInput>): Promise<string>;
  /** Critères utilisés dans au moins une correction (ils ne peuvent plus être supprimés). */
  criteriaInUse(projectId: string): Promise<Set<string>>;
  replaceCriteria(projectId: string, criteria: CriterionInput[]): Promise<void>;
  setReviewMode(courseSlug: string, mode: ReviewMode): Promise<void>;
  getReviewMode(courseSlug: string): Promise<ReviewMode>;
}
