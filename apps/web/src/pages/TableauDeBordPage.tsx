import type { HistoryEntry } from '@mia/shared';
import { Link } from 'react-router';
import { useCurrentUser } from '../features/auth/use-auth';
import { nextWeekToStudy, useCourse } from '../features/curriculum/use-curriculum';
import { formatScore, useHistory } from '../features/quiz/use-quiz';

/** Tableau de bord (PRO-01) : la semaine à reprendre, la progression et les derniers résultats. */
export function TableauDeBordPage() {
  const { data: user } = useCurrentUser();
  const { data: course } = useCourse();
  const { data: history } = useHistory();
  const recent = history?.slice(0, 5) ?? [];
  const next = course ? nextWeekToStudy(course) : null;
  const nextBlock = next ? course?.blocks.find((b) => b.weeks.some((w) => w.id === next.id)) : null;
  const totalWeeks = course?.blocks.reduce((n, b) => n + b.weeks.length, 0) ?? 0;
  const doneWeeks =
    course?.blocks.reduce((n, b) => n + b.weeks.filter((w) => w.completed).length, 0) ?? 0;

  return (
    <main className="mx-auto flex max-w-6xl flex-col gap-6 px-5 py-6 md:px-8 md:py-8">
      <div>
        <p className="text-sm text-muted">Bonjour, {user?.name}</p>
        <h1 className="mt-1 font-display text-3xl font-semibold">Votre parcours</h1>
      </div>

      {course?.diagnostic.available && !course.diagnostic.done ? (
        <section
          aria-labelledby="diagnostic"
          className="flex flex-wrap items-center gap-4 rounded-2xl border-2 border-accent bg-accent-soft p-5 md:p-6"
        >
          <div className="min-w-60 flex-1">
            <h2 id="diagnostic" className="font-display text-xl font-semibold">
              Première étape : le test de diagnostic
            </h2>
            <p className="mt-1 text-[15px] text-ink-soft">
              25 questions, sans limite de temps, une seule fois. Il vous dit où concentrer vos
              efforts et ouvre le bloc 1.
            </p>
          </div>
          <Link
            to="/diagnostic"
            className="inline-flex min-h-12 items-center rounded-xl bg-accent px-5 text-[15px] font-semibold text-white hover:bg-accent-hover"
          >
            Passer le test
          </Link>
        </section>
      ) : null}

      <div className="flex flex-wrap items-start gap-6">
        <section className="flex flex-[2_1_480px] flex-col gap-3 rounded-2xl bg-ink p-6 text-paper md:p-7">
          {next && nextBlock ? (
            <>
              <p className="text-xs tracking-wide text-paper/70">
                BLOC {nextBlock.number} · {nextBlock.title.toUpperCase()} · SEMAINE EN COURS
              </p>
              <h2 className="font-display text-2xl font-semibold md:text-3xl">
                Semaine {next.number} — {next.title}
              </h2>
              <Link
                to={`/semaines/${next.number}`}
                className="mt-2 inline-flex min-h-12 items-center justify-center self-start rounded-xl bg-paper px-6 font-semibold text-ink"
              >
                Continuer la semaine
              </Link>
            </>
          ) : (
            <>
              <h2 className="font-display text-2xl font-semibold">Le contenu arrive bientôt</h2>
              <p className="text-[15px] text-paper/85">
                Aucune semaine n’est encore publiée dans vos blocs ouverts.
              </p>
            </>
          )}
        </section>

        <section
          aria-labelledby="progression"
          className="flex flex-[1_1_280px] flex-col gap-3 rounded-2xl border border-line bg-surface p-6"
        >
          <div className="flex items-baseline justify-between">
            <h2 id="progression" className="font-display text-lg font-semibold">
              Progression
            </h2>
            <span className="text-sm text-muted">
              {doneWeeks} / {totalWeeks} semaines
            </span>
          </div>
          <div
            role="progressbar"
            aria-label="Semaines terminées"
            aria-valuemin={0}
            aria-valuemax={totalWeeks || 1}
            aria-valuenow={doneWeeks}
            className="h-2 overflow-hidden rounded bg-neutral-soft"
          >
            <div
              className="h-full bg-amber"
              style={{ width: totalWeeks ? `${(doneWeeks / totalWeeks) * 100}%` : '0%' }}
            />
          </div>
          <ul className="mt-1 flex flex-col text-sm">
            {course?.blocks.map((block) => (
              <li
                key={block.id}
                className={`flex justify-between py-1.5 ${block.state === 'LOCKED' ? 'text-muted' : ''}`}
              >
                <span>
                  {block.number} · {block.title}
                </span>
                <span className={block.state === 'LOCKED' ? '' : 'font-semibold text-amber-ink'}>
                  {block.state === 'LOCKED'
                    ? 'Verrouillé'
                    : block.examPassed
                      ? 'Examen réussi'
                      : 'Ouvert'}
                </span>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <section
        aria-labelledby="derniers-resultats"
        className="flex flex-col gap-3 rounded-2xl border border-line bg-surface p-6"
      >
        <div className="flex items-baseline justify-between gap-3">
          <h2 id="derniers-resultats" className="font-display text-lg font-semibold">
            Derniers résultats
          </h2>
          {recent.length > 0 ? (
            <Link to="/historique" className="text-sm font-semibold text-accent">
              Tout l’historique
            </Link>
          ) : null}
        </div>
        {recent.length === 0 ? (
          <p className="text-[15px] text-muted">
            Vos scores apparaîtront ici après votre première évaluation.
          </p>
        ) : (
          <ul className="flex flex-col divide-y divide-line">
            {recent.map((entry) => (
              <li key={entry.attemptId}>
                <Link
                  to={entry.href}
                  className="flex min-h-12 items-center gap-3 py-2 text-[15px] hover:text-accent"
                >
                  <span className="min-w-0 flex-1 truncate">{entry.title}</span>
                  <span className="font-semibold">{formatScore(entry.scorePercent)}</span>
                  <span
                    className={`w-24 text-right text-sm font-semibold ${entry.passed ? 'text-success' : 'text-amber-ink'}`}
                  >
                    {passedLabel(entry)}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}

function passedLabel(entry: HistoryEntry) {
  if (entry.type === 'PROJECT') return entry.passed ? 'Validé' : 'À corriger';
  return entry.passed ? 'Réussi' : 'À retenter';
}
