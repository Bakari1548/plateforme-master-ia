import {
  SUBMISSION_STATUS_LABELS,
  type RubricCriterionDto,
  type SubmissionDto,
  type SubmissionStatus,
} from '@mia/shared';
import { formatDateTime } from '../quiz/use-quiz';
import { RubricScores } from './RubricForm';
import { formatSize } from './use-projects';

const STATUS_STYLES: Record<SubmissionStatus, string> = {
  DRAFT: 'bg-neutral-soft text-muted',
  SUBMITTED: 'bg-accent-soft text-accent-hover',
  IN_REVIEW: 'bg-accent-soft text-accent-hover',
  CHANGES_REQUESTED: 'bg-amber-soft text-amber-ink',
  VALIDATED: 'bg-success-soft text-success',
};

export function StatusBadge({ status }: { status: SubmissionStatus }) {
  return (
    <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${STATUS_STYLES[status]}`}>
      {SUBMISSION_STATUS_LABELS[status]}
    </span>
  );
}

const formatScore = (score: number) =>
  `${score.toLocaleString('fr-FR', { maximumFractionDigits: 1 })} / 100`;

/** Une version de dépôt : liens, rapport, auto-évaluation et retours du correcteur. */
export function SubmissionCard({
  submission,
  criteria,
  reportUrl,
  selfReviewLabel = 'Mon auto-évaluation',
}: {
  submission: SubmissionDto;
  criteria: RubricCriterionDto[];
  reportUrl: string;
  /** « Mon auto-évaluation » pour l'apprenant, « Auto-évaluation de … » pour le correcteur. */
  selfReviewLabel?: string;
}) {
  return (
    <article className="flex flex-col gap-3 rounded-2xl border border-line bg-surface p-5">
      <div className="flex flex-wrap items-center gap-3">
        <h3 className="font-display text-lg font-semibold">Version {submission.version}</h3>
        <StatusBadge status={submission.status} />
        <span className="text-sm text-muted">
          {submission.submittedAt
            ? `Envoyée le ${formatDateTime(submission.submittedAt)}`
            : `Commencée le ${formatDateTime(submission.createdAt)}`}
        </span>
      </div>
      <ul className="flex flex-col gap-1 text-sm">
        <li>
          Code :{' '}
          <a
            href={submission.githubUrl}
            target="_blank"
            rel="noreferrer"
            className="font-semibold text-accent underline"
          >
            {submission.githubUrl.replace('https://', '')}
          </a>
        </li>
        {submission.demoUrl ? (
          <li>
            Démo :{' '}
            <a
              href={submission.demoUrl}
              target="_blank"
              rel="noreferrer"
              className="font-semibold text-accent underline"
            >
              {submission.demoUrl.replace(/^https?:\/\//, '')}
            </a>
          </li>
        ) : null}
        <li>
          Rapport :{' '}
          {submission.report ? (
            <a
              href={reportUrl}
              target="_blank"
              rel="noreferrer"
              className="font-semibold text-accent underline"
            >
              {submission.report.name} ({formatSize(submission.report.size)})
            </a>
          ) : (
            <span className="text-muted">pas encore envoyé</span>
          )}
        </li>
      </ul>

      {submission.reviews.map((review) => (
        <section
          key={review.id}
          aria-label={`Correction de ${review.authorName}`}
          className={`flex flex-col gap-2 rounded-xl p-4 ${review.passed ? 'bg-success-soft' : 'bg-amber-soft'}`}
        >
          <p className="font-semibold">
            Correction de {review.authorName} · {formatScore(review.scorePercent)}
          </p>
          {review.comment ? (
            <p className="whitespace-pre-line text-[15px]">{review.comment}</p>
          ) : null}
          <RubricScores criteria={criteria} scores={review.scores} />
        </section>
      ))}

      {submission.selfReview ? (
        <details className="rounded-xl bg-paper p-4">
          <summary className="cursor-pointer font-semibold">
            {selfReviewLabel} · {formatScore(submission.selfReview.scorePercent)}
          </summary>
          <div className="mt-2 flex flex-col gap-2">
            {submission.selfReview.comment ? (
              <p className="whitespace-pre-line text-sm">{submission.selfReview.comment}</p>
            ) : null}
            <RubricScores criteria={criteria} scores={submission.selfReview.scores} />
          </div>
        </details>
      ) : null}
    </article>
  );
}
