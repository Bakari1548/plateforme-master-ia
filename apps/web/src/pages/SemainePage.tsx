import type { WeekDetail } from '@mia/shared';
import { useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router';
import { ChevronLeftIcon, ChevronRightIcon } from '../components/icons';
import { LessonRenderer } from '../components/LessonRenderer';
import { Alert } from '../components/ui';
import { useCourse, useWeek } from '../features/curriculum/use-curriculum';

const TABS = [
  { id: 'lecon', label: 'Leçon' },
  { id: 'exercices', label: 'Exercices corrigés' },
  { id: 'tp', label: 'TP guidé' },
  { id: 'ressources', label: 'Ressources' },
  { id: 'quiz', label: 'Quiz' },
] as const;
type TabId = (typeof TABS)[number]['id'];

/** Page d'une semaine (PAR-02, PAR-03), en onglets comme les maquettes. */
export function SemainePage() {
  const number = Number(useParams().numero);
  // ?apercu=1 depuis l'administration : brouillons visibles (accordé par l'API aux administrateurs seulement).
  const preview = useSearchParams()[0].get('apercu') === '1';
  const { data: week, isPending, error } = useWeek(number, { preview });
  const { data: course } = useCourse({ preview });
  const [tab, setTab] = useState<TabId>('lecon');

  if (isPending)
    return <p className="mx-auto max-w-6xl px-5 py-8 text-muted md:px-8">Chargement…</p>;
  if (error || !week) {
    return (
      <main className="mx-auto max-w-3xl px-5 py-8 md:px-8">
        <Alert tone="error">{error?.message ?? 'Semaine introuvable.'}</Alert>
        <Link
          to="/parcours"
          className="mt-4 inline-flex min-h-11 items-center font-semibold text-accent"
        >
          Retour au parcours
        </Link>
      </main>
    );
  }

  const blockWeeks = course?.blocks.find((b) => b.id === week.block.id)?.weeks ?? [];

  return (
    <div className="mx-auto flex max-w-7xl flex-wrap items-start gap-7 px-5 py-6 md:px-8">
      <nav
        aria-label={`Semaines du bloc ${week.block.number}`}
        className="hidden w-64 shrink-0 rounded-2xl border border-line bg-surface p-3 lg:block"
      >
        <p className="px-2 pb-2 text-xs font-semibold tracking-wide text-muted">
          BLOC {week.block.number} · {week.block.title.toUpperCase()}
        </p>
        {blockWeeks.map((w) => (
          <Link
            key={w.id}
            to={`/semaines/${w.number}${preview ? '?apercu=1' : ''}`}
            aria-current={w.number === week.number ? 'page' : undefined}
            className={`flex min-h-10 items-center rounded-lg px-2.5 text-sm ${w.number === week.number ? 'bg-accent-soft font-semibold text-accent-hover' : 'text-[#3d4048] hover:bg-paper'}`}
          >
            {w.number} · {w.title}
          </Link>
        ))}
      </nav>

      <main className="min-w-0 flex-[999_1_560px]">
        <p className="text-sm text-muted">
          Bloc {week.block.number} · Semaine {week.number}
          {week.estimatedHours ? ` · ${week.estimatedHours} h` : ''}
          {week.status === 'DRAFT' ? ' · Brouillon (visible des administrateurs)' : ''}
        </p>
        <h1 className="mt-1 font-display text-3xl font-semibold">{week.title}</h1>
        <p className="mt-2 max-w-3xl text-[15px] text-muted">{week.objective}</p>

        <div
          role="tablist"
          aria-label="Contenu de la semaine"
          className="mt-5 flex gap-1 overflow-x-auto border-b border-line"
        >
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              id={`onglet-${t.id}`}
              aria-selected={tab === t.id}
              aria-controls={`panneau-${t.id}`}
              onClick={() => setTab(t.id)}
              className={`min-h-11 shrink-0 border-b-[3px] px-4 text-sm font-semibold ${tab === t.id ? 'border-accent text-accent' : 'border-transparent text-muted'}`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div
          role="tabpanel"
          id={`panneau-${tab}`}
          aria-labelledby={`onglet-${tab}`}
          className="max-w-3xl py-6"
        >
          <TabContent tab={tab} week={week} />
        </div>

        <div className="flex max-w-3xl justify-between gap-3 border-t border-line pt-4">
          {week.previousWeekNumber ? (
            <Link
              to={`/semaines/${week.previousWeekNumber}`}
              className="flex min-h-11 items-center gap-1 text-sm font-semibold text-accent"
            >
              <ChevronLeftIcon /> Semaine {week.previousWeekNumber}
            </Link>
          ) : (
            <span />
          )}
          {week.nextWeekNumber ? (
            <Link
              to={`/semaines/${week.nextWeekNumber}`}
              className="flex min-h-11 items-center gap-1 text-sm font-semibold text-accent"
            >
              Semaine {week.nextWeekNumber} <ChevronRightIcon />
            </Link>
          ) : null}
        </div>
      </main>
    </div>
  );
}

function TabContent({ tab, week }: { tab: TabId; week: WeekDetail }) {
  switch (tab) {
    case 'lecon':
      return week.lessonMarkdown ? (
        <LessonRenderer markdown={week.lessonMarkdown} />
      ) : (
        <Empty>Leçon en préparation.</Empty>
      );
    case 'exercices':
      return week.exercises.length === 0 ? (
        <Empty>Pas d’exercice pour cette semaine.</Empty>
      ) : (
        <ol className="flex flex-col gap-5">
          {week.exercises.map((exercise, index) => (
            <li key={exercise.id} className="rounded-2xl border border-line bg-surface p-5">
              <h2 className="font-display text-lg font-semibold">Exercice {index + 1}</h2>
              <LessonRenderer markdown={exercise.statementMarkdown} className="mt-2" />
              <details className="mt-4 rounded-xl bg-paper p-4">
                <summary className="min-h-8 cursor-pointer font-semibold text-accent">
                  Voir la correction
                </summary>
                <LessonRenderer markdown={exercise.solutionMarkdown} className="mt-3" />
              </details>
            </li>
          ))}
        </ol>
      );
    case 'tp':
      return week.labMarkdown ? (
        <LessonRenderer markdown={week.labMarkdown} />
      ) : (
        <Empty>TP en préparation.</Empty>
      );
    case 'ressources':
      return week.resources.length === 0 ? (
        <Empty>Pas de ressource pour cette semaine.</Empty>
      ) : (
        <ul className="flex flex-col gap-3">
          {week.resources.map((resource) => (
            <li key={resource.id}>
              <a
                href={resource.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex min-h-14 items-center justify-between gap-3 rounded-xl border border-line bg-surface px-4 py-3 hover:border-accent"
              >
                <span className="font-semibold text-ink">{resource.title}</span>
                <span className="shrink-0 text-xs text-muted">
                  {resource.language.toUpperCase()}
                </span>
              </a>
            </li>
          ))}
        </ul>
      );
    case 'quiz':
      return <Empty>Les quiz arrivent avec la prochaine itération.</Empty>;
  }
}

function Empty({ children }: { children: string }) {
  return (
    <p className="rounded-2xl border border-dashed border-[#c9cad6] p-6 text-center text-muted">
      {children}
    </p>
  );
}
