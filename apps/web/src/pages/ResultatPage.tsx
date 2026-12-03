import { QUESTION_TYPE_LABELS, type AttemptResult } from '@mia/shared';
import { Link, useParams } from 'react-router';
import { ChevronLeftIcon } from '../components/icons';
import { LessonRenderer } from '../components/LessonRenderer';
import { Alert } from '../components/ui';
import { QuestionView } from '../features/quiz/QuestionView';
import { formatDateTime, formatScore, useAttemptResult } from '../features/quiz/use-quiz';
import { DiagnosticProfile } from './DiagnosticPage';
import { ReportButton } from '../features/revision/ReportButton';

const dateFormat = new Intl.DateTimeFormat('fr-FR', { dateStyle: 'long', timeStyle: 'short' });

/**
 * Correction d'une tentative (QUIZ-03, TEST-01, TEST-04) : score, rapport (profil par domaine pour
 * le diagnostic ; thèmes et semaines à revoir pour un examen), puis chaque question expliquée.
 */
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
  const back = backLink(result);

  return (
    <main className="mx-auto flex max-w-[880px] flex-col gap-6 px-5 py-6 md:px-8 md:py-8">
      <Link
        to={back.to}
        className="flex min-h-11 items-center gap-1.5 self-start text-sm font-semibold text-[#3d4048]"
      >
        <ChevronLeftIcon /> {back.label}
      </Link>

      {result.kind === 'DIAGNOSTIC' ? (
        <section aria-labelledby="score" className="flex flex-col gap-4">
          <div>
            <p className="text-sm text-muted">
              {result.title} · {dateFormat.format(new Date(result.submittedAt))}
            </p>
            <h1 id="score" className="font-display text-3xl font-semibold">
              Votre profil par domaine
            </h1>
            <p className="mt-1 text-[15px] text-muted">
              {correct} bonne{correct > 1 ? 's' : ''} réponse{correct > 1 ? 's' : ''} sur{' '}
              {result.questions.length}. Le bloc 1 est ouvert : passez plus vite sur les domaines
              maîtrisés et prévoyez plus de temps pour ceux « à apprendre ».
            </p>
          </div>
          <DiagnosticProfile profile={result.report.byTheme} />
        </section>
      ) : (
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
              {result.passed
                ? result.kind === 'EXAM'
                  ? 'Examen réussi'
                  : 'Quiz réussi'
                : `Pas encore : il faut ${result.passThreshold} %`}
            </p>
            <p>
              {correct} bonne{correct > 1 ? 's' : ''} réponse{correct > 1 ? 's' : ''} sur{' '}
              {result.questions.length} · {dateFormat.format(new Date(result.submittedAt))}
            </p>
            {result.closedByTimeout ? (
              <p className="text-muted">
                Temps écoulé : l’examen a été corrigé avec les réponses enregistrées.
              </p>
            ) : null}
            {!result.passed && result.kind === 'QUIZ' ? (
              <p className="text-muted">
                Relisez les explications ci-dessous, revoyez les cours, puis retentez : seul le
                meilleur score compte.
              </p>
            ) : null}
            {result.nextAttemptAt ? (
              <p className="text-muted">
                Nouvelle tentative possible à partir du {formatDateTime(result.nextAttemptAt)}.
              </p>
            ) : null}
          </div>
          {result.kind === 'QUIZ' && result.weekNumber ? (
            <Link
              to={`/semaines/${result.weekNumber}/quiz`}
              className="inline-flex min-h-12 items-center rounded-xl border-[1.5px] border-[#c9cad6] bg-surface px-5 font-semibold text-ink hover:bg-paper"
            >
              Recommencer le quiz
            </Link>
          ) : null}
        </section>
      )}

      {result.kind === 'EXAM' ? <ExamReport result={result} /> : null}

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
            <ReportButton
              target={{ questionId: q.questionId }}
              label="Signaler une erreur dans cette question"
            />
          </li>
        ))}
      </ol>
    </main>
  );
}

function backLink(result: AttemptResult): { to: string; label: string } {
  if (result.kind === 'EXAM' && result.blockNumber !== null) {
    return {
      to: `/blocs/${result.blockNumber}/examen`,
      label: `Examen du bloc ${result.blockNumber}`,
    };
  }
  if (result.kind === 'DIAGNOSTIC') return { to: '/diagnostic', label: 'Test de diagnostic' };
  if (result.weekNumber)
    return { to: `/semaines/${result.weekNumber}`, label: `Semaine ${result.weekNumber}` };
  return { to: '/historique', label: 'Historique' };
}

/** Rapport d'examen (TEST-04) : score par thème et semaines à revoir. */
function ExamReport({ result }: { result: AttemptResult }) {
  const { byTheme, weeksToReview } = result.report;
  return (
    <section
      aria-labelledby="rapport"
      className="flex flex-col gap-4 rounded-2xl border border-line bg-surface p-5 md:p-6"
    >
      <h2 id="rapport" className="font-display text-xl font-semibold">
        Rapport par thème
      </h2>
      <ul className="flex flex-col gap-3">
        {byTheme.map((theme) => (
          <li key={theme.theme} className="flex flex-col gap-1.5">
            <div className="flex justify-between gap-3 text-sm">
              <span className="font-semibold">{theme.theme}</span>
              <span className="text-muted">
                {theme.correct} / {theme.total} · {formatScore(theme.percent)}
              </span>
            </div>
            <div
              role="progressbar"
              aria-label={`${theme.theme} : ${formatScore(theme.percent)}`}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={theme.percent}
              className="h-2 overflow-hidden rounded bg-line"
            >
              <div
                className={`h-full ${theme.percent >= result.passThreshold ? 'bg-success' : 'bg-amber'}`}
                style={{ width: `${theme.percent}%` }}
              />
            </div>
          </li>
        ))}
      </ul>
      {weeksToReview.length > 0 ? (
        <div>
          <h3 className="font-semibold">Semaines à revoir</h3>
          <ul className="mt-2 flex flex-wrap gap-2">
            {weeksToReview.map((week) => (
              <li key={week.number}>
                <Link
                  to={`/semaines/${week.number}`}
                  className="inline-flex min-h-10 items-center rounded-full border border-[#c9cad6] bg-surface px-3.5 text-sm font-semibold text-accent hover:border-accent"
                >
                  S{week.number} · {week.title}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </section>
  );
}

export default ResultatPage;
