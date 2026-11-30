import { QUESTION_TYPE_LABELS, type AnswerValue, type StartedAttempt } from '@mia/shared';
import { useQueryClient } from '@tanstack/react-query';
import { type ReactNode, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { ChevronLeftIcon } from '../components/icons';
import { LessonRenderer } from '../components/LessonRenderer';
import { Alert, Button } from '../components/ui';
import { useWeek } from '../features/curriculum/use-curriculum';
import { QuestionView } from '../features/quiz/QuestionView';
import {
  formatScore,
  useStartAttempt,
  useSubmitAttempt,
  useWeekQuiz,
} from '../features/quiz/use-quiz';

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
      <Shell back={backLink}>
        <Alert tone="error">{(weekError ?? error)!.message}</Alert>
      </Shell>
    );
  }
  if (!week || isPending) {
    return (
      <Shell back={backLink}>
        <p className="text-muted">Chargement…</p>
      </Shell>
    );
  }
  if (!quiz) {
    return (
      <Shell back={backLink}>
        <Alert tone="info">Cette semaine n’a pas encore de quiz.</Alert>
      </Shell>
    );
  }

  if (attempt) {
    return <RunningQuiz attempt={attempt} weekNumber={number} back={backLink} />;
  }

  return (
    <Shell back={backLink}>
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
    </Shell>
  );
}

function RunningQuiz({
  attempt,
  weekNumber,
  back,
}: {
  attempt: StartedAttempt;
  weekNumber: number;
  back: ReactNode;
}) {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const submit = useSubmitAttempt();
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, AnswerValue | null>>({});
  const total = attempt.questions.length;
  const question = attempt.questions[index]!;
  const isLast = index === total - 1;
  const unanswered = attempt.questions.filter(
    (q) => (answers[q.questionId] ?? null) === null,
  ).length;

  const finish = () =>
    submit.mutate(
      {
        attemptId: attempt.attemptId,
        answers: attempt.questions.map((q) => ({
          questionId: q.questionId,
          answer: answers[q.questionId] ?? null,
        })),
      },
      {
        onSuccess: (result) => {
          queryClient.setQueryData(['quiz', 'attempt', result.attemptId], result);
          navigate(`/resultats/${result.attemptId}`, { replace: true });
        },
      },
    );

  return (
    <Shell
      back={back}
      progress={
        <div className="flex min-w-48 flex-1 items-center gap-3.5">
          <div
            role="progressbar"
            aria-label={`Question ${index + 1} sur ${total}`}
            aria-valuemin={0}
            aria-valuemax={total}
            aria-valuenow={index + 1}
            className="h-2 flex-1 overflow-hidden rounded bg-line"
          >
            <div
              className="h-full bg-accent transition-[width]"
              style={{ width: `${((index + 1) / total) * 100}%` }}
            />
          </div>
          <span className="text-sm whitespace-nowrap text-muted">
            Question {index + 1} sur {total}
          </span>
        </div>
      }
    >
      <div className="flex flex-wrap gap-2">
        <span className="text-[13px] text-muted">Quiz · Semaine {weekNumber}</span>
        <span className="rounded-full bg-accent-soft px-2.5 py-1 text-xs font-semibold text-accent">
          {QUESTION_TYPE_LABELS[question.type]}
        </span>
      </div>
      <h1 className="sr-only">{attempt.title}</h1>
      <LessonRenderer
        markdown={question.prompt}
        className="text-xl font-medium md:text-2xl prose-p:leading-snug"
      />
      <QuestionView
        key={question.questionId}
        question={question}
        answer={answers[question.questionId] ?? null}
        onChange={(answer) =>
          setAnswers((current) => ({ ...current, [question.questionId]: answer }))
        }
      />

      {submit.error ? <Alert tone="error">{submit.error.message}</Alert> : null}
      {isLast && unanswered > 0 ? (
        <p className="text-sm text-amber-ink" role="status">
          {unanswered === 1
            ? 'Une question est sans réponse : elle sera comptée fausse.'
            : `${unanswered} questions sont sans réponse : elles seront comptées fausses.`}
        </p>
      ) : null}
      <div className="flex flex-wrap justify-between gap-3">
        <Button
          variant="secondary"
          disabled={index === 0}
          onClick={() => setIndex((i) => i - 1)}
          className={index === 0 ? 'invisible' : ''}
        >
          Question précédente
        </Button>
        {isLast ? (
          <Button loading={submit.isPending} onClick={finish}>
            Terminer et corriger
          </Button>
        ) : (
          <Button onClick={() => setIndex((i) => i + 1)}>Question suivante</Button>
        )}
      </div>
    </Shell>
  );
}

function Shell({
  back,
  progress,
  children,
}: {
  back: ReactNode;
  progress?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div>
      <div className="border-b border-line bg-surface">
        <div className="mx-auto flex max-w-[880px] flex-wrap items-center gap-x-6 gap-y-2 px-5 py-2 md:px-8">
          {back}
          {progress}
        </div>
      </div>
      <main className="mx-auto flex max-w-[880px] flex-col gap-5 px-5 py-7 md:px-8 md:py-10">
        {children}
      </main>
    </div>
  );
}

export default QuizPage;
