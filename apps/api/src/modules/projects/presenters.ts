import { evaluateRubric, type ReviewDto, type SubmissionDto } from '@mia/shared';
import type { ProjectRecord, ReviewRecord, SubmissionRecord } from './projects.types.js';

export function toReviewDto(review: ReviewRecord, project: ProjectRecord): ReviewDto {
  const result = evaluateRubric(project.criteria, review.scores, project.passScore);
  return {
    id: review.id,
    type: review.type,
    authorName: review.authorName,
    comment: review.comment,
    totalPoints: result.totalPoints,
    maxPoints: result.maxPoints,
    // Note enregistrée au moment de la correction : elle ne bouge pas si la grille évolue.
    scorePercent: review.totalScore,
    passed: result.passed,
    scores: review.scores,
    createdAt: review.createdAt.toISOString(),
  };
}

export function toSubmissionDto(record: SubmissionRecord, project: ProjectRecord): SubmissionDto {
  const self = record.reviews.find((r) => r.type === 'SELF');
  return {
    id: record.id,
    version: record.version,
    status: record.status,
    githubUrl: record.githubUrl,
    demoUrl: record.demoUrl,
    report: record.report,
    submittedAt: record.submittedAt?.toISOString() ?? null,
    createdAt: record.createdAt.toISOString(),
    selfReview: self ? toReviewDto(self, project) : null,
    reviews: record.reviews
      .filter((r) => r.type === 'REVIEWER')
      .map((r) => toReviewDto(r, project)),
  };
}
