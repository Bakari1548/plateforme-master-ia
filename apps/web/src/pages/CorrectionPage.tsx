import { Link } from 'react-router';
import { Alert } from '../components/ui';
import { StatusBadge } from '../features/projects/SubmissionHistory';
import { useReviewerQueue } from '../features/projects/use-projects';
import { formatDateTime } from '../features/quiz/use-quiz';

/** File des dépôts à corriger (correcteurs et administrateurs), les plus anciens d'abord. */
export function CorrectionPage() {
  const { data: queue, isPending, error } = useReviewerQueue();

  return (
    <main className="mx-auto flex max-w-4xl flex-col gap-6 px-5 py-6 md:px-8 md:py-8">
      <div>
        <h1 className="font-display text-3xl font-semibold">Correction</h1>
        <p className="mt-1 text-muted">Les dépôts envoyés ou en cours de correction.</p>
      </div>
      {isPending ? <p className="text-muted">Chargement…</p> : null}
      {error ? <Alert tone="error">{error.message}</Alert> : null}
      {queue && queue.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-[#c9cad6] p-6 text-center text-muted">
          Rien à corriger pour le moment.
        </p>
      ) : null}
      {queue && queue.length > 0 ? (
        <ul className="flex flex-col divide-y divide-line rounded-2xl border border-line bg-surface">
          {queue.map((item) => (
            <li key={item.submissionId}>
              <Link
                to={`/correction/${item.submissionId}`}
                className="flex min-h-16 flex-wrap items-center gap-x-4 gap-y-1 px-5 py-3 hover:bg-paper"
              >
                <span className="min-w-0 flex-1">
                  <span className="block font-semibold">
                    {item.projectTitle} · version {item.version}
                  </span>
                  <span className="block text-sm text-muted">
                    Bloc {item.blockNumber} · {item.learnerName}
                    {item.submittedAt ? ` · envoyé le ${formatDateTime(item.submittedAt)}` : ''}
                  </span>
                </span>
                <StatusBadge status={item.status} />
              </Link>
            </li>
          ))}
        </ul>
      ) : null}
    </main>
  );
}

export default CorrectionPage;
