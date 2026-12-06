import type { LessonDto, WeekDetail } from '@mia/shared';
import { Link, useParams, useSearchParams } from 'react-router';
import { CheckIcon, ChevronLeftIcon, ChevronRightIcon } from '../components/icons';
import { LessonRenderer } from '../components/LessonRenderer';
import { Alert } from '../components/ui';
import { ExerciseList, groupExercises } from '../features/curriculum/ExerciseList';
import { useWeek } from '../features/curriculum/use-curriculum';
import { LessonAudio } from '../features/curriculum/LessonAudio';
import { formatMinutes, useSetLessonDone } from '../features/curriculum/use-lessons';
import { ReportButton } from '../features/revision/ReportButton';

/** Un cours de la semaine : contenu, exercices pour s'entraîner, « J'ai terminé ce cours ». */
export function CoursPage() {
  const params = useParams();
  const number = Number(params.numero);
  const position = Number(params.position);
  const preview = useSearchParams()[0].get('apercu') === '1';
  const suffix = preview ? '?apercu=1' : '';
  const { data: week, isPending, error } = useWeek(number, { preview });

  if (isPending) {
    return <p className="mx-auto max-w-6xl px-5 py-8 text-muted md:px-8">Chargement…</p>;
  }
  const lesson = week?.lessons.find((l) => l.position === position);
  if (error || !week || !lesson) {
    return (
      <main className="mx-auto max-w-3xl px-5 py-8 md:px-8">
        <Alert tone="error">{error?.message ?? 'Cours introuvable.'}</Alert>
        <Link
          to={week ? `/semaines/${week.number}${suffix}` : '/parcours'}
          className="mt-4 inline-flex min-h-11 items-center font-semibold text-accent"
        >
          {week ? `Retour à la semaine ${week.number}` : 'Retour au parcours'}
        </Link>
      </main>
    );
  }

  const group = groupExercises(week).find((g) => g.lesson?.id === lesson.id);
  const previous = week.lessons.find((l) => l.position === position - 1);
  const next = week.lessons.find((l) => l.position === position + 1);

  return (
    <div className="mx-auto flex max-w-7xl flex-wrap items-start gap-7 px-5 py-6 md:px-8">
      <nav
        aria-label={`Cours de la semaine ${week.number}`}
        className="hidden w-64 shrink-0 rounded-2xl border border-line bg-surface p-3 lg:sticky lg:top-4 lg:block"
      >
        <Link
          to={`/semaines/${week.number}${suffix}`}
          className="block px-2 pb-2 text-xs font-semibold tracking-wide text-muted hover:text-accent"
        >
          SEMAINE {week.number} · {week.title.toUpperCase()}
        </Link>
        <LessonLinks week={week} current={lesson.id} suffix={suffix} />
      </nav>

      <main className="min-w-0 flex-[999_1_560px]">
        <Link
          to={`/semaines/${week.number}${suffix}`}
          className="flex min-h-11 items-center gap-1.5 self-start text-sm font-semibold text-ink-soft"
        >
          <ChevronLeftIcon /> Semaine {week.number} · {week.title}
        </Link>
        <p className="text-sm text-muted">
          Cours {lesson.position} sur {week.lessons.length}
          {lesson.estimatedMinutes ? ` · ${formatMinutes(lesson.estimatedMinutes)}` : ''}
        </p>
        <h1 className="mt-1 font-display text-3xl font-semibold">{lesson.title}</h1>
        {lesson.audio ? <LessonAudio audio={lesson.audio} /> : null}

        <article className="max-w-3xl py-6">
          <LessonRenderer markdown={lesson.contentMarkdown} />
        </article>

        {group ? (
          <section aria-labelledby="cours-exercices" className="flex max-w-3xl flex-col gap-4 pb-6">
            <h2 id="cours-exercices" className="font-display text-xl font-semibold">
              Pour s’entraîner
            </h2>
            <p className="text-sm text-muted">
              Cherchez chaque exercice avant d’ouvrir la correction : c’est là que l’on apprend.
            </p>
            <ExerciseList
              exercises={group.exercises}
              firstNumber={group.firstNumber}
              preview={preview}
            />
          </section>
        ) : null}

        <div className="flex max-w-3xl flex-col gap-3 border-t border-line py-5">
          {preview ? null : <CompleteButton week={week} lesson={lesson} />}
          {preview ? null : (
            <ReportButton
              target={{ lessonId: lesson.id }}
              label="Signaler une erreur dans ce cours"
            />
          )}
        </div>

        <div className="flex max-w-3xl flex-wrap justify-between gap-3 border-t border-line pt-4">
          {previous ? (
            <Link
              to={`/semaines/${week.number}/cours/${previous.position}${suffix}`}
              className="flex min-h-11 items-center gap-1 text-sm font-semibold text-accent"
            >
              <ChevronLeftIcon /> Cours {previous.position}
            </Link>
          ) : (
            <span />
          )}
          {next ? (
            <Link
              to={`/semaines/${week.number}/cours/${next.position}${suffix}`}
              className="flex min-h-11 items-center gap-1 text-sm font-semibold text-accent"
            >
              Cours {next.position} · {next.title} <ChevronRightIcon />
            </Link>
          ) : (
            <Link
              to={`/semaines/${week.number}${suffix}`}
              state={{ tab: 'tp' }}
              className="flex min-h-11 items-center gap-1 text-sm font-semibold text-accent"
            >
              Passer au TP de la semaine <ChevronRightIcon />
            </Link>
          )}
        </div>
      </main>
    </div>
  );
}

/** Liste des cours de la semaine, avec leur coche. */
export function LessonLinks({
  week,
  current,
  suffix,
}: {
  week: WeekDetail;
  current?: string;
  suffix: string;
}) {
  return (
    <ol className="flex flex-col gap-0.5">
      {week.lessons.map((l) => (
        <li key={l.id}>
          <Link
            to={`/semaines/${week.number}/cours/${l.position}${suffix}`}
            aria-current={l.id === current ? 'page' : undefined}
            className={`flex min-h-10 items-center gap-2 rounded-lg px-2.5 text-sm ${l.id === current ? 'bg-accent-soft font-semibold text-accent-hover' : 'text-ink-soft hover:bg-paper'}`}
          >
            <LessonBadge lesson={l} />
            <span className="min-w-0">{l.title}</span>
          </Link>
        </li>
      ))}
    </ol>
  );
}

/** Pastille du numéro du cours, remplacée par une coche quand il est terminé. */
export function LessonBadge({ lesson }: { lesson: LessonDto }) {
  return (
    <span
      className={`flex size-7 shrink-0 items-center justify-center rounded-full text-xs font-semibold ${lesson.completed ? 'bg-success text-white' : 'bg-neutral-soft text-muted'}`}
    >
      {lesson.completed ? <CheckIcon /> : lesson.position}
      <span className="sr-only">{lesson.completed ? ' (terminé)' : ''}</span>
    </span>
  );
}

function CompleteButton({ week, lesson }: { week: WeekDetail; lesson: LessonDto }) {
  const setDone = useSetLessonDone(week, lesson.id);
  const done = lesson.completed;
  return (
    <div className="flex flex-col gap-2">
      <button
        type="button"
        aria-pressed={done}
        disabled={setDone.isPending}
        onClick={() => setDone.mutate(!done)}
        className={`inline-flex min-h-12 items-center gap-2 self-start rounded-xl px-5 text-[15px] font-semibold disabled:opacity-60 ${done ? 'border-[1.5px] border-success bg-success-soft text-success' : 'bg-accent text-white hover:bg-accent-hover'}`}
      >
        {done ? (
          <>
            <CheckIcon /> Cours terminé — annuler
          </>
        ) : (
          'J’ai terminé ce cours'
        )}
      </button>
      <p className="text-sm text-muted">
        {week.progress.lessonsCompleted} cours terminé
        {week.progress.lessonsCompleted > 1 ? 's' : ''} sur {week.progress.lessonsTotal}.
      </p>
      {setDone.error ? <Alert tone="error">{setDone.error.message}</Alert> : null}
    </div>
  );
}

export default CoursPage;
