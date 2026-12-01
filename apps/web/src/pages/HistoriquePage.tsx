import type { HistoryEntry } from '@mia/shared';
import { Link } from 'react-router';
import { Alert } from '../components/ui';
import { formatScore, useHistory } from '../features/quiz/use-quiz';

const dateFormat = new Intl.DateTimeFormat('fr-FR', { dateStyle: 'medium', timeStyle: 'short' });

/** Historique des tentatives (PRO-02), les plus récentes d'abord. */
export function HistoriquePage() {
  const { data: history, isPending, error } = useHistory();

  return (
    <main className="mx-auto flex max-w-4xl flex-col gap-5 px-5 py-6 md:px-8 md:py-8">
      <div>
        <h1 className="font-display text-3xl font-semibold">Historique</h1>
        <p className="mt-1 text-[15px] text-muted">
          Vos quiz, test de diagnostic, examens et projets corrigés. Ouvrez-en un pour revoir la
          correction.
        </p>
      </div>
      {isPending ? <p className="text-muted">Chargement…</p> : null}
      {error ? <Alert tone="error">{error.message}</Alert> : null}
      {history && history.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-[#c9cad6] p-6 text-center text-muted">
          Aucune évaluation passée pour l’instant. Commencez par le test de diagnostic.
        </p>
      ) : null}
      {history && history.length > 0 ? (
        <ul className="flex flex-col divide-y divide-line rounded-2xl border border-line bg-surface">
          {history.map((entry) => (
            <li key={entry.attemptId}>
              <Link
                to={entry.href}
                className="flex min-h-16 flex-wrap items-center gap-x-4 gap-y-1 px-5 py-3 hover:bg-paper"
              >
                <span className="min-w-0 flex-1">
                  <span className="block font-semibold text-ink">{entry.title}</span>
                  <span className="block text-sm text-muted">
                    {dateFormat.format(new Date(entry.submittedAt))}
                  </span>
                </span>
                <span className="font-display text-lg font-semibold">
                  {formatScore(entry.scorePercent)}
                </span>
                <span
                  className={`rounded-full px-2.5 py-1 text-xs font-semibold ${entry.passed ? 'bg-success-soft text-success' : 'bg-amber-soft text-amber-ink'}`}
                >
                  {passedLabel(entry)}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      ) : null}
    </main>
  );
}

export default HistoriquePage;

function passedLabel(entry: HistoryEntry) {
  if (entry.type === 'PROJECT') return entry.passed ? 'Validé' : 'À corriger';
  return entry.passed ? 'Réussi' : 'À retenter';
}
