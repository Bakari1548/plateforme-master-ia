import { QUESTION_TYPE_LABELS } from '@mia/shared';
import { Link, useParams } from 'react-router';
import { ChevronLeftIcon } from '../components/icons';
import { LessonRenderer } from '../components/LessonRenderer';
import { Alert } from '../components/ui';
import { QuestionView } from '../features/quiz/QuestionView';
import { formatScore, useAttemptResult } from '../features/quiz/use-quiz';

const dateFormat = new Intl.DateTimeFormat('fr-FR', { dateStyle: 'long', timeStyle: 'short' });

/** Correction d'une tentative (QUIZ-03) : score, bonnes réponses et explication de chaque question. */
export function ResultatPage() {
  const { attemptId } = useParams();
  const { data: result, isPending, error } = useAttemptResult(attemptId);

  if (isPending) return <p className="mx-auto max-w-[880px] px-5 py-8 text-muted">Chargement…</p>;
  if (error || !result) {
    return (
      <main className="mx-auto max-w-[880px] px-5 py-8 md:px-8">
        <Alert tone="error">{error?.message ?? 'Résultat introuvable.'}</Alert>
        <Link
          to="/historique"
          className="mt-4 inline-flex min-h-11 items-center font-semibold text-accent"
        >
          Voir l’historique
        </Link>
      </main>
    );
  }

  const correct = result.questions.filter((q) => q.isCorrect).length;
  const weekLink = result.weekNumber ? `/semaines/${result.weekNumber}` : '/historique';

  return (
    <main className="mx-auto flex max-w-[880px] flex-col gap-6 px-5 py-6 md:px-8 md:py-8">
      <Link
        to={weekLink}
        className="flex min-h-11 items-center gap-1.5 self-start text-sm font-semibold text-[#3d4048]"
      >
        <ChevronLeftIcon /> {result.weekNumber ? `Semaine ${result.weekNumber}` : 'Historique'}
      </Link>

      <section
        aria-labelledby="score"
        className={`flex flex-wrap items-center gap-x-8 gap-y-4 rounded-2xl p-6 md:p-7 ${result.passed ? 'bg-success-soft' : 'bg-amber-soft'}`}
      >
        <div>
          <p className="text-sm text-muted">{result.title}</p>
          <h1 id="score" className="font-display text-5xl font-semibold">
            {formatScore(result.scorePercent)}
          </h1>
        </div>
        <div className="flex min-w-60 flex-1 flex-col gap-1 text-[15px]">
          <p className={`font-semibold ${result.passed ? 'text-success' : 'text-amber-ink'}`}>
            {result.passed ? 'Quiz réussi' : `Pas encore : il faut ${result.passThreshold} %`}
          </p>
          <p>
            {correct} bonne{correct > 1 ? 's' : ''} réponse{correct > 1 ? 's' : ''} sur{' '}
            {result.questions.length} · {dateFormat.format(new Date(result.submittedAt))}
          </p>
          {!result.passed ? (
            <p className="text-muted">
              Relisez les explications ci-dessous, revoyez la leçon, puis retentez : seul le
              meilleur score compte.
            </p>
          ) : null}
        </div>
        {result.weekNumber ? (
          <Link
            to={`/semaines/${result.weekNumber}/quiz`}
            className="inline-flex min-h-12 items-center rounded-xl border-[1.5px] border-[#c9cad6] bg-surface px-5 font-semibold text-ink hover:bg-paper"
          >
            Recommencer le quiz
          </Link>
        ) : null}
      </section>

      <ol className="flex flex-col gap-5">
        {result.questions.map((q, index) => (
          <li
            key={q.questionId}
            className="flex flex-col gap-4 rounded-2xl border border-line bg-surface p-5 md:p-6"
          >
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[13px] font-semibold">Question {index + 1}</span>
              <span className="rounded-full bg-[#ececE6] px-2.5 py-1 text-xs text-muted">
                {QUESTION_TYPE_LABELS[q.type]}
              </span>
              <span
                className={`ml-auto text-sm font-semibold ${q.isCorrect ? 'text-success' : 'text-danger'}`}
              >
                {q.isCorrect ? 'Juste' : q.answer === null ? 'Sans réponse' : 'Faux'}
              </span>
            </div>
            <LessonRenderer markdown={q.prompt} className="text-lg font-medium" />
            <QuestionView
              question={q}
              answer={q.answer}
              review={{
                correctAnswer: q.correctAnswer,
                tolerance: q.tolerance,
                isCorrect: q.isCorrect,
              }}
            />
            <div className={`rounded-xl p-4 ${q.isCorrect ? 'bg-success-soft' : 'bg-danger-soft'}`}>
              <p className={`font-semibold ${q.isCorrect ? 'text-success' : 'text-danger'}`}>
                {q.isCorrect ? 'Bonne réponse' : 'Pas tout à fait'}
              </p>
              <LessonRenderer markdown={q.explanation} className="mt-1 text-[15px] prose-p:my-1" />
            </div>
          </li>
        ))}
      </ol>
    </main>
  );
}

export default ResultatPage;
