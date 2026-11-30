import type { StartedAttempt } from '@mia/shared';
import { useState } from 'react';
import { Link, useParams } from 'react-router';
import { ChevronLeftIcon } from '../components/icons';
import { Alert, Button } from '../components/ui';
import { useWeek } from '../features/curriculum/use-curriculum';
import { AttemptRunner } from '../features/quiz/AttemptRunner';
import { AttemptShell } from '../features/quiz/AttemptShell';
import { formatScore, useStartAttempt, useWeekQuiz } from '../features/quiz/use-quiz';

/**
 * Passage du quiz d'une semaine (QUIZ-01 à QUIZ-04) : une question à la fois, sans limite de
 * temps ; la correction et les explications arrivent à la fin, sur la page de résultat.
 */
export function QuizPage() {
  const number = Number(useParams().numero);
  const { data: week, error: weekError } = useWeek(number);
  const { data: quiz, isPending, error } = useWeekQuiz(week?.id);
  const start = useStartAttempt();
  const [attempt, setAttempt] = useState<StartedAttempt | null>(null);

  const backLink = (
    <Link
      to={`/semaines/${number}`}
      className="flex min-h-11 items-center gap-1.5 text-sm font-semibold text-[#3d4048]"
    >
      <ChevronLeftIcon /> {attempt ? 'Quitter le quiz' : `Semaine ${number}`}
    </Link>
  );

  if (weekError || error) {
    return (
      <AttemptShell back={backLink}>
        <Alert tone="error">{(weekError ?? error)!.message}</Alert>
      </AttemptShell>
    );
  }
  if (!week || isPending) {
    return (
      <AttemptShell back={backLink}>
        <p className="text-muted">Chargement…</p>
      </AttemptShell>
    );
  }
  if (!quiz) {
    return (
      <AttemptShell back={backLink}>
        <Alert tone="info">Cette semaine n’a pas encore de quiz.</Alert>
      </AttemptShell>
    );
  }

  if (attempt) {
    return (
      <AttemptRunner
        attempt={attempt}
        heading={`Quiz · Semaine ${number}`}
        back={backLink}
        persist={false}
      />
    );
  }

  return (
    <AttemptShell back={backLink}>
      <p className="text-sm text-muted">Semaine {number}</p>
      <h1 className="font-display text-3xl font-semibold">{quiz.title}</h1>
      <ul className="flex flex-col gap-1.5 text-[15px]">
        <li>
          {quiz.questionCount} question{quiz.questionCount > 1 ? 's' : ''}, sans limite de temps.
        </li>
        <li>Réussi à partir de {quiz.passThreshold} % de bonnes réponses.</li>
        <li>Tentatives illimitées : votre meilleur score est conservé.</li>
      </ul>
      {quiz.attemptCount > 0 ? (
        <Alert tone={quiz.passed ? 'success' : 'info'}>
          {quiz.attemptCount} tentative{quiz.attemptCount > 1 ? 's' : ''} · meilleur score{' '}
          {formatScore(quiz.bestScore ?? 0)}
          {quiz.passed ? ' · quiz réussi' : ''}
        </Alert>
      ) : null}
      {start.error ? <Alert tone="error">{start.error.message}</Alert> : null}
      <div className="flex flex-wrap gap-3">
        <Button
          loading={start.isPending}
          onClick={() => start.mutate(quiz.assessmentId, { onSuccess: setAttempt })}
        >
          {quiz.attemptCount > 0 ? 'Recommencer le quiz' : 'Commencer le quiz'}
        </Button>
        {quiz.lastAttemptId ? (
          <Link
            to={`/resultats/${quiz.lastAttemptId}`}
            className="inline-flex min-h-12 items-center px-2 font-semibold text-accent"
          >
            Voir la dernière correction
          </Link>
        ) : null}
      </div>
    </AttemptShell>
  );
}

export default QuizPage;
