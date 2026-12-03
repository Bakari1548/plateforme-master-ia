import type { WeekDetail } from '@mia/shared';
import { useState } from 'react';
import { Link, useLocation, useParams, useSearchParams } from 'react-router';
import { CheckIcon, ChevronLeftIcon, ChevronRightIcon } from '../components/icons';
import { LessonRenderer } from '../components/LessonRenderer';
import { Alert } from '../components/ui';
import { useCourse, useWeek } from '../features/curriculum/use-curriculum';
import { formatScore, useSetLabDone, useWeekQuiz } from '../features/quiz/use-quiz';
import { ExerciseList, groupExercises } from '../features/curriculum/ExerciseList';
import { formatMinutes } from '../features/curriculum/use-lessons';
import { NoteEditor } from '../features/revision/NoteEditor';
import { LessonBadge } from './CoursPage';

const TABS = [
  { id: 'cours', label: 'Cours' },
  { id: 'exercices', label: 'Exercices corrigés' },
  { id: 'tp', label: 'TP guidé' },
  { id: 'ressources', label: 'Ressources' },
  { id: 'quiz', label: 'Quiz' },
  { id: 'fiche', label: 'Ma fiche' },
] as const;
type TabId = (typeof TABS)[number]['id'];

/** Page d'une semaine (PAR-02, PAR-03), en onglets comme les maquettes. */
export function SemainePage() {
  const number = Number(useParams().numero);
  // ?apercu=1 depuis l'administration : brouillons visibles (accordé par l'API aux administrateurs seulement).
  const preview = useSearchParams()[0].get('apercu') === '1';
  const { data: week, isPending, error } = useWeek(number, { preview });
  const { data: course } = useCourse({ preview });
  // Les liens « Modifier » des fiches du bloc ouvrent directement l'onglet « Ma fiche ».
  const requestedTab = (useLocation().state as { tab?: string } | null)?.tab;
  const [tab, setTab] = useState<TabId>(TABS.find((t) => t.id === requestedTab)?.id ?? 'cours');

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
        {preview ? null : <ProgressStrip week={week} />}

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
          <TabContent tab={tab} week={week} preview={preview} />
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

function TabContent({ tab, week, preview }: { tab: TabId; week: WeekDetail; preview: boolean }) {
  switch (tab) {
    case 'cours':
      return <LessonList week={week} preview={preview} />;
    case 'exercices': {
      const groups = groupExercises(week);
      return groups.length === 0 ? (
        <Empty>Pas d’exercice pour cette semaine.</Empty>
      ) : (
        <div className="flex flex-col gap-8">
          {groups.map((group) => (
            <section key={group.lesson?.id ?? 'semaine'} className="flex flex-col gap-4">
              <h2 className="font-display text-lg font-semibold">
                {group.lesson
                  ? `Cours ${group.lesson.position} · ${group.lesson.title}`
                  : 'Exercices de la semaine'}
              </h2>
              <ExerciseList
                exercises={group.exercises}
                firstNumber={group.firstNumber}
                preview={preview}
              />
            </section>
          ))}
        </div>
      );
    }
    case 'tp':
      return (
        <>
          {week.labMarkdown ? (
            <LessonRenderer markdown={week.labMarkdown} />
          ) : (
            <Empty>TP en préparation.</Empty>
          )}
          {preview ? null : <LabToggle week={week} />}
        </>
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
    case 'fiche':
      if (preview) {
        return (
          <Alert tone="info">
            Les fiches sont personnelles : elles s’écrivent depuis la vue apprenant.
          </Alert>
        );
      }
      return <NoteEditor weekId={week.id} blockNumber={week.block.number} />;
    case 'quiz':
      if (preview) {
        return (
          <Alert tone="info">
            En aperçu, le quiz se gère depuis{' '}
            <Link to={`/admin/contenu/semaines/${week.number}`} className="font-semibold underline">
              l’éditeur de la semaine
            </Link>
            . Il se passe depuis la vue apprenant, une fois la semaine publiée.
          </Alert>
        );
      }
      return week.hasQuiz ? (
        <QuizTab week={week} />
      ) : (
        <Empty>
          Pas de quiz cette semaine : la semaine est terminée quand les cours sont lus et le TP
          fait.
        </Empty>
      );
  }
}

/** Sommaire des cours de la semaine, dans l'ordre conseillé. */
function LessonList({ week, preview }: { week: WeekDetail; preview: boolean }) {
  if (week.lessons.length === 0) return <Empty>Cours en préparation.</Empty>;
  const suffix = preview ? '?apercu=1' : '';
  const firstOpen = week.lessons.find((l) => !l.completed);
  return (
    <div className="flex flex-col gap-4">
      <p className="text-[15px] text-muted">
        Suivez les cours dans l’ordre conseillé : chacun se termine par quelques exercices. Viennent
        ensuite le TP et le quiz de la semaine.
      </p>
      <ol className="flex flex-col gap-3">
        {week.lessons.map((lesson) => (
          <li key={lesson.id}>
            <Link
              to={`/semaines/${week.number}/cours/${lesson.position}${suffix}`}
              className="flex min-h-16 items-center gap-3 rounded-2xl border border-line bg-surface px-4 py-3 hover:border-accent"
            >
              <LessonBadge lesson={lesson} />
              <span className="min-w-0 flex-1">
                <span className="block text-xs font-semibold tracking-wide text-muted">
                  COURS {lesson.position}
                  {lesson.estimatedMinutes ? ` · ${formatMinutes(lesson.estimatedMinutes)}` : ''}
                </span>
                <span className="block font-semibold text-ink">{lesson.title}</span>
              </span>
              <ChevronRightIcon />
            </Link>
          </li>
        ))}
      </ol>
      {!preview && firstOpen ? (
        <Link
          to={`/semaines/${week.number}/cours/${firstOpen.position}`}
          className="inline-flex min-h-12 items-center self-start rounded-xl bg-accent px-5 font-semibold text-white hover:bg-accent-hover"
        >
          {week.progress.lessonsCompleted === 0
            ? 'Commencer le cours 1'
            : `Reprendre au cours ${firstOpen.position}`}
        </Link>
      ) : null}
    </div>
  );
}

/** Où en est la semaine (PAR-04, RG-02) : cours, TP, quiz, semaine terminée. */
function ProgressStrip({ week }: { week: WeekDetail }) {
  const { lessonsCompleted, lessonsTotal, labDone, quizPassed, bestQuizScore, completed } =
    week.progress;
  const items = [
    ...(lessonsTotal > 0
      ? [
          {
            done: lessonsCompleted >= lessonsTotal,
            label: `Cours ${lessonsCompleted}/${lessonsTotal}`,
          },
        ]
      : []),
    { done: labDone, label: labDone ? 'TP fait' : 'TP à faire' },
    ...(week.hasQuiz
      ? [
          {
            done: quizPassed,
            label: quizPassed
              ? `Quiz réussi (${formatScore(bestQuizScore ?? 0)})`
              : bestQuizScore !== null
                ? `Quiz : meilleur score ${formatScore(bestQuizScore)}`
                : 'Quiz à passer',
          },
        ]
      : []),
  ];
  return (
    <ul aria-label="Avancement de la semaine" className="mt-3 flex flex-wrap gap-2 text-[13px]">
      {items.map((item) => (
        <li
          key={item.label}
          className={`flex min-h-8 items-center gap-1.5 rounded-full px-3 ${item.done ? 'bg-success-soft font-semibold text-success' : 'bg-[#ececE6] text-muted'}`}
        >
          {item.done ? <CheckIcon /> : null}
          {item.label}
        </li>
      ))}
      {completed ? (
        <li className="flex min-h-8 items-center rounded-full bg-ink px-3 font-semibold text-paper">
          Semaine terminée
        </li>
      ) : null}
    </ul>
  );
}

function LabToggle({ week }: { week: WeekDetail }) {
  const setLab = useSetLabDone(week.id);
  const done = week.progress.labDone;
  return (
    <div className="mt-8 flex flex-col gap-2 rounded-2xl border border-line bg-surface p-5">
      <p className="font-semibold">{done ? 'TP terminé' : 'Vous avez terminé ce TP ?'}</p>
      <p className="text-sm text-muted">
        {week.hasQuiz
          ? 'La semaine sera terminée quand les cours seront lus, le TP fait et le quiz réussi.'
          : 'La semaine sera terminée quand les cours seront lus et le TP fait.'}
      </p>
      <button
        type="button"
        aria-pressed={done}
        disabled={setLab.isPending}
        onClick={() => setLab.mutate(!done)}
        className={`mt-1 inline-flex min-h-12 items-center gap-2 self-start rounded-xl px-5 text-[15px] font-semibold disabled:opacity-60 ${done ? 'border-[1.5px] border-success bg-success-soft text-success' : 'bg-accent text-white hover:bg-accent-hover'}`}
      >
        {done ? (
          <>
            <CheckIcon /> TP fait — annuler
          </>
        ) : (
          'Marquer le TP comme fait'
        )}
      </button>
      {setLab.error ? <Alert tone="error">{setLab.error.message}</Alert> : null}
    </div>
  );
}

function QuizTab({ week }: { week: WeekDetail }) {
  const { data: quiz, isPending, error } = useWeekQuiz(week.id);
  if (isPending) return <p className="text-muted">Chargement…</p>;
  if (error) return <Alert tone="error">{error.message}</Alert>;
  if (!quiz) return <Empty>Le quiz de cette semaine est en préparation.</Empty>;
  return (
    <div className="flex flex-col gap-4 rounded-2xl border border-line bg-surface p-6">
      <h2 className="font-display text-xl font-semibold">{quiz.title}</h2>
      <p className="text-[15px] text-muted">
        {quiz.questionCount} questions, sans limite de temps · réussi à partir de{' '}
        {quiz.passThreshold} % · tentatives illimitées.
      </p>
      {quiz.attemptCount > 0 ? (
        <Alert tone={quiz.passed ? 'success' : 'info'}>
          Meilleur score : {formatScore(quiz.bestScore ?? 0)} en {quiz.attemptCount} tentative
          {quiz.attemptCount > 1 ? 's' : ''}
          {quiz.passed ? ' · quiz réussi' : ''}
        </Alert>
      ) : null}
      <div className="flex flex-wrap items-center gap-3">
        <Link
          to={`/semaines/${week.number}/quiz`}
          className="inline-flex min-h-12 items-center rounded-xl bg-accent px-5 text-[15px] font-semibold text-white hover:bg-accent-hover"
        >
          {quiz.attemptCount > 0 ? 'Recommencer le quiz' : 'Commencer le quiz'}
        </Link>
        {quiz.lastAttemptId ? (
          <Link
            to={`/resultats/${quiz.lastAttemptId}`}
            className="inline-flex min-h-12 items-center px-2 font-semibold text-accent"
          >
            Voir la dernière correction
          </Link>
        ) : null}
      </div>
    </div>
  );
}

function Empty({ children }: { children: string }) {
  return (
    <p className="rounded-2xl border border-dashed border-[#c9cad6] p-6 text-center text-muted">
      {children}
    </p>
  );
}
