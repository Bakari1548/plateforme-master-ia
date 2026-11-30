import { QUESTION_TYPE_LABELS, type AnswerValue, type StartedAttempt } from '@mia/shared';
import { useQueryClient } from '@tanstack/react-query';
import { type ReactNode, useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router';
import { LessonRenderer } from '../../components/LessonRenderer';
import { Alert, Button } from '../../components/ui';
import { learningApi } from '../../services/learning-api';
import { AttemptShell } from './AttemptShell';
import { QuestionView } from './QuestionView';
import { useSubmitAttempt } from './use-quiz';

type SaveState = 'idle' | 'saving' | 'saved' | 'error';

/**
 * Passage d'une évaluation, une question à la fois (quiz, diagnostic, examen).
 * - `persist` : chaque réponse est enregistrée sur le serveur (reprise possible, examen chronométré) ;
 * - si la tentative a une heure limite, un minuteur l'affiche et la tentative est envoyée à zéro.
 *   L'heure limite vient du serveur : recharger la page ne redonne pas de temps.
 */
export function AttemptRunner({
  attempt,
  heading,
  back,
  persist,
}: {
  attempt: StartedAttempt;
  heading: string;
  back: ReactNode;
  persist: boolean;
}) {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const submit = useSubmitAttempt();
  const total = attempt.questions.length;
  const [index, setIndex] = useState(() => {
    // À la reprise, on revient à la première question sans réponse.
    const first = attempt.questions.findIndex(
      (q) => (attempt.answers[q.questionId] ?? null) === null,
    );
    return first === -1 ? 0 : first;
  });
  const [answers, setAnswers] = useState<Record<string, AnswerValue | null>>(attempt.answers);
  const [saveState, setSaveState] = useState<SaveState>('idle');
  const pending = useRef(new Map<string, ReturnType<typeof setTimeout>>());
  const latest = useRef(answers);
  latest.current = answers;

  const question = attempt.questions[index]!;
  const isLast = index === total - 1;
  const unanswered = attempt.questions.filter(
    (q) => (answers[q.questionId] ?? null) === null,
  ).length;

  const save = useCallback(
    async (questionId: string) => {
      pending.current.delete(questionId);
      setSaveState('saving');
      try {
        await learningApi.saveAnswer(
          attempt.attemptId,
          questionId,
          latest.current[questionId] ?? null,
        );
        setSaveState(pending.current.size > 0 ? 'saving' : 'saved');
      } catch {
        setSaveState('error');
      }
    },
    [attempt.attemptId],
  );

  const onChange = (answer: AnswerValue | null) => {
    const questionId = question.questionId;
    setAnswers((current) => ({ ...current, [questionId]: answer }));
    if (!persist) return;
    // Petit délai : une réponse numérique en cours de frappe n'est envoyée qu'une fois.
    clearTimeout(pending.current.get(questionId));
    pending.current.set(
      questionId,
      setTimeout(() => void save(questionId), 500),
    );
    setSaveState('saving');
  };

  const finished = useRef(false);
  const finish = useCallback(() => {
    if (finished.current) return;
    finished.current = true;
    for (const timer of pending.current.values()) clearTimeout(timer);
    pending.current.clear();
    submit.mutate(
      {
        attemptId: attempt.attemptId,
        answers: attempt.questions.map((q) => ({
          questionId: q.questionId,
          answer: latest.current[q.questionId] ?? null,
        })),
      },
      {
        onSuccess: (result) => {
          queryClient.setQueryData(['quiz', 'attempt', result.attemptId], result);
          navigate(`/resultats/${result.attemptId}`, { replace: true });
        },
        onError: () => {
          finished.current = false;
        },
      },
    );
  }, [attempt, navigate, queryClient, submit]);

  return (
    <AttemptShell
      back={back}
      bar={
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
          {attempt.expiresAt ? (
            <Countdown expiresAt={attempt.expiresAt} onElapsed={finish} />
          ) : null}
        </div>
      }
    >
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-[13px] text-muted">{heading}</span>
        <span className="rounded-full bg-accent-soft px-2.5 py-1 text-xs font-semibold text-accent">
          {QUESTION_TYPE_LABELS[question.type]}
        </span>
        {persist ? <SaveStatus state={saveState} /> : null}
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
        onChange={onChange}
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

      {total > 5 ? (
        <nav aria-label="Aller à une question" className="border-t border-line pt-4">
          <p className="mb-2 text-sm text-muted">
            {total - unanswered} réponse{total - unanswered > 1 ? 's' : ''} sur {total}
          </p>
          <ol className="flex flex-wrap gap-2">
            {attempt.questions.map((q, i) => {
              const answered = (answers[q.questionId] ?? null) !== null;
              return (
                <li key={q.questionId}>
                  <button
                    type="button"
                    onClick={() => setIndex(i)}
                    aria-current={i === index ? 'step' : undefined}
                    aria-label={`Question ${i + 1}${answered ? ', répondue' : ''}`}
                    className={`size-10 rounded-lg text-sm font-semibold ${i === index ? 'ring-2 ring-accent ring-offset-1' : ''} ${answered ? 'bg-accent text-white' : 'border border-[#c9cad6] bg-surface text-ink'}`}
                  >
                    {i + 1}
                  </button>
                </li>
              );
            })}
          </ol>
        </nav>
      ) : null}
    </AttemptShell>
  );
}

function SaveStatus({ state }: { state: SaveState }) {
  if (state === 'idle') return null;
  const text = {
    saving: 'Enregistrement…',
    saved: 'Réponses enregistrées',
    error: 'Échec de l’enregistrement : vérifiez votre connexion',
  }[state];
  return (
    <span
      aria-live="polite"
      className={`ml-auto text-xs ${state === 'error' ? 'font-semibold text-danger' : 'text-muted'}`}
    >
      {text}
    </span>
  );
}

const pad = (n: number) => String(n).padStart(2, '0');

/** Temps restant jusqu'à l'heure limite fixée par le serveur ; appelle `onElapsed` à zéro. */
export function Countdown({ expiresAt, onElapsed }: { expiresAt: string; onElapsed: () => void }) {
  const deadline = new Date(expiresAt).getTime();
  const [now, setNow] = useState(() => Date.now());
  const remaining = Math.max(0, Math.round((deadline - now) / 1000));

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);
  useEffect(() => {
    if (remaining === 0) onElapsed();
  }, [remaining, onElapsed]);

  const hours = Math.floor(remaining / 3600);
  const minutes = Math.floor((remaining % 3600) / 60);
  const seconds = remaining % 60;
  const label =
    hours > 0 ? `${hours}:${pad(minutes)}:${pad(seconds)}` : `${pad(minutes)}:${pad(seconds)}`;
  const urgent = remaining <= 300;
  return (
    <span
      role="timer"
      aria-label={`Temps restant : ${hours > 0 ? `${hours} h ` : ''}${minutes} min`}
      className={`rounded-lg px-2.5 py-1 font-mono text-sm font-semibold tabular-nums ${urgent ? 'bg-danger-soft text-danger' : 'bg-paper text-ink'}`}
    >
      {label}
    </span>
  );
}
