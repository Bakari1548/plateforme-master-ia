import type { ReviewMode, RubricCriterionDto, SubmissionStatus } from '@mia/shared';

export interface ProjectRecord {
  id: string;
  blockId: string;
  blockNumber: number;
  blockTitle: string;
  courseId: string;
  title: string;
  statementMarkdown: string;
  deliverablesMarkdown: string;
  passScore: number;
  status: 'DRAFT' | 'PUBLISHED';
  criteria: RubricCriterionDto[];
}

export interface ReviewRecord {
  id: string;
  type: 'SELF' | 'REVIEWER';
  /** Nul quand le compte du correcteur a été supprimé. */
  authorId: string | null;
  authorName: string;
  comment: string | null;
  totalScore: number;
  createdAt: Date;
  scores: { criterionId: string; points: number }[];
}

export interface SubmissionRecord {
  id: string;
  projectId: string;
  userId: string;
  userName: string;
  userEmail: string;
  version: number;
  githubUrl: string;
  demoUrl: string | null;
  reportFileKey: string | null;
  report: { name: string; size: number } | null;
  status: SubmissionStatus;
  submittedAt: Date | null;
  createdAt: Date;
  reviews: ReviewRecord[];
}

export interface NewReview {
  submissionId: string;
  authorId: string;
  type: 'SELF' | 'REVIEWER';
  comment: string | null;
  totalScore: number;
  scores: { criterionId: string; points: number }[];
}

export type { ReviewMode };
