import type { StartedAttempt } from '@mia/shared';
import { useState } from 'react';
import { Link, useParams } from 'react-router';
import { ChevronLeftIcon } from '../components/icons';
import { Alert, Button } from '../components/ui';
import { AttemptRunner } from '../features/quiz/AttemptRunner';
import { AttemptShell } from '../features/quiz/AttemptShell';
import { useCourse } from '../features/curriculum/use-curriculum';
import {
  formatDateTime,
  formatScore,
  useExam,
  useResumeAttempt,
  useStartAttempt,
} from '../features/quiz/use-quiz';

/**
 * Examen de bilan d'un bloc (TEST-02, RG-05, RG-06) : chronométré, questions tirées au hasard,
 * nouvelle tentative 48 h après un échec. Le réussir ouvre le bloc suivant (RG-10).
 */
export function ExamPage() {
  const blockNumber = Number(useParams().numero);
  const { data: exam, isPending, error } = useExam(blockNumber);
  const start = useStartAttempt();
  const resume = useResumeAttempt();
  const [attempt, setAttempt] = useState<StartedAttempt | null>(null);
  const { data: course } = useCourse();
  const hasProject = course?.blocks.find((b) => b.number === blockNumber)?.hasProject ?? false;
  const back = (
    <Link
      to="/parcours"
      className="flex min-h-11 items-center gap-1.5 text-sm font-semibold text-[#3d4048]"
    >
      <ChevronLeftIcon /> Parcours
    </Link>
  );

  if (attempt) {
    return (
      <AttemptRunner
        attempt={attempt}
        heading={`Examen · Bloc ${blockNumber}`}
        back={<span className="text-sm font-semibold text-[#3d4048]">Examen en cours</span>}
        persist
      />
    );
  }

  const failure = start.error ?? resume.error;
  return (
    <AttemptShell back={back}>
      {isPending ? <p className="text-muted">Chargement…</p> : null}
      {error ? <Alert tone="error">{error.message}</Alert> : null}
      {exam ? (
        <>
          <p className="text-sm text-muted">Bloc {exam.blockNumber}</p>
          <h1 className="font-display text-3xl font-semibold">{exam.title}</h1>
          <ul className="flex flex-col gap-1.5 text-[15px]">
            <li>
              {exam.questionCount} questions tirées au hasard dans la banque du bloc, en{' '}
              {exam.durationMinutes} minutes.
            </li>
            <li>Réussi à partir de {exam.passThreshold} % de bonnes réponses.</li>
            <li>
              Le temps démarre dès que vous commencez et continue si vous quittez la page ; vos
              réponses sont enregistrées au fur et à mesure. À la fin du temps, l’examen est corrigé
              avec les réponses données.
            </li>
            <li>
              En cas d’échec, nouvelle tentative possible {exam.retryDelayHours} h plus tard ; le
              rapport vous indique les semaines à revoir.
            </li>
          </ul>

          {exam.status === 'PASSED' ? (
            <Alert tone="success">
              Examen réussi{exam.bestScore !== null ? ` avec ${formatScore(exam.bestScore)}` : ''}.{' '}
              {hasProject
                ? 'Le bloc suivant s’ouvrira dès que le projet du bloc sera validé.'
                : 'Le bloc suivant est ouvert.'}
            </Alert>
          ) : null}
          {exam.status === 'WAITING' && exam.nextAttemptAt ? (
            <Alert tone="info">
              Dernier essai : {formatScore(exam.bestScore ?? 0)}. Prenez le temps de revoir les
              semaines indiquées dans le rapport : nouvelle tentative possible à partir du{' '}
              <strong>{formatDateTime(exam.nextAttemptAt)}</strong>.
            </Alert>
          ) : null}
          {exam.status === 'IN_PROGRESS' && exam.ongoing ? (
            <Alert tone="info">
              Un examen est en cours : il se termine le {formatDateTime(exam.ongoing.expiresAt)}.
            </Alert>
          ) : null}
          {failure ? <Alert tone="error">{failure.message}</Alert> : null}

          <div className="flex flex-wrap items-center gap-3">
            {exam.status === 'AVAILABLE' ? (
              <Button
                loading={start.isPending}
                onClick={() => start.mutate(exam.assessmentId, { onSuccess: setAttempt })}
              >
                {exam.attemptCount > 0 ? 'Repasser l’examen' : 'Commencer l’examen'}
              </Button>
            ) : null}
            {exam.status === 'IN_PROGRESS' && exam.ongoing ? (
              <Button
                loading={resume.isPending}
                onClick={() => resume.mutate(exam.ongoing!.attemptId, { onSuccess: setAttempt })}
              >
                Reprendre l’examen
              </Button>
            ) : null}
            {exam.lastAttemptId ? (
              <Link
                to={`/resultats/${exam.lastAttemptId}`}
                className="inline-flex min-h-12 items-center px-2 font-semibold text-accent"
              >
                Voir le dernier rapport
              </Link>
            ) : null}
          </div>
        </>
      ) : null}
    </AttemptShell>
  );
}

export default ExamPage;
