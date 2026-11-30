import type { AnswerValue, AttemptQuestion, Choice } from '@mia/shared';
import { useId, useState } from 'react';
import { LessonRenderer } from '../../components/LessonRenderer';

export interface QuestionReview {
  correctAnswer: AnswerValue;
  tolerance: number | null;
  isCorrect: boolean;
}

interface Props {
  question: AttemptQuestion;
  answer: AnswerValue | null;
  onChange?: (answer: AnswerValue | null) => void;
  /** Mode correction : réponses figées, bonnes réponses et choix de l'apprenant signalés. */
  review?: QuestionReview;
}

const TRUE_FALSE: Choice[] = [
  { id: 'true', text: 'Vrai' },
  { id: 'false', text: 'Faux' },
];

/** Champ de réponse d'une question, selon son type (QUIZ-02), en saisie ou en correction. */
export function QuestionView({ question, answer, onChange, review }: Props) {
  if (question.type === 'NUMERIC') {
    return <NumericAnswer answer={answer} onChange={onChange} review={review} />;
  }

  const multiple = question.type === 'MULTIPLE_CHOICE';
  const choices = question.type === 'TRUE_FALSE' ? TRUE_FALSE : (question.choices ?? []);
  // Vrai/faux : les booléens sont ramenés aux identifiants 'true' / 'false' des boutons.
  const toIds = (value: AnswerValue | null | undefined): string[] =>
    value === null || value === undefined ? [] : Array.isArray(value) ? value : [String(value)];
  const picked = toIds(answer);
  const correct = review ? toIds(review.correctAnswer) : [];

  const pick = (id: string) => {
    if (!onChange || review) return;
    if (question.type === 'TRUE_FALSE') onChange(id === 'true');
    else if (!multiple) onChange(id);
    else {
      const next = picked.includes(id) ? picked.filter((p) => p !== id) : [...picked, id];
      onChange(next.length > 0 ? next : null);
    }
  };

  return (
    <fieldset className="grid gap-3 sm:grid-cols-[repeat(auto-fit,minmax(280px,1fr))]">
      <legend className="sr-only">
        {multiple ? 'Réponses possibles (plusieurs choix)' : 'Réponses possibles'}
      </legend>
      {multiple && !review ? (
        <p className="col-span-full -mt-1 text-sm text-muted">Plusieurs réponses possibles.</p>
      ) : null}
      {choices.map((choice, index) => {
        const isPicked = picked.includes(choice.id);
        const isRight = correct.includes(choice.id);
        let tone = 'border-[#d6d7de] bg-surface';
        let mark = '';
        if (!review && isPicked) tone = 'border-accent bg-[#eef0fd]';
        if (review && isRight) {
          tone = 'border-success bg-success-soft';
          mark = isPicked ? 'Votre choix · bonne réponse' : 'Bonne réponse';
        } else if (review && isPicked) {
          tone = 'border-danger bg-danger-soft';
          mark = 'Votre choix';
        }
        return (
          <button
            key={choice.id}
            type="button"
            aria-pressed={isPicked}
            disabled={Boolean(review)}
            onClick={() => pick(choice.id)}
            className={`flex min-h-16 items-center gap-3.5 rounded-2xl border-2 px-4 py-3 text-left text-[17px] font-medium text-ink disabled:cursor-default ${tone}`}
          >
            <span
              aria-hidden="true"
              className={`flex size-8 shrink-0 items-center justify-center border-[1.5px] border-current text-sm font-semibold ${multiple ? 'rounded-md' : 'rounded-full'}`}
            >
              {String.fromCharCode(65 + index)}
            </span>
            <span className="min-w-0 flex-1">
              <LessonRenderer
                markdown={choice.text}
                className="text-[17px] prose-p:my-0 [&_.katex]:whitespace-nowrap [&_.katex-display]:my-1"
              />
              {mark ? (
                <span
                  className={`mt-1 block text-[13px] font-semibold ${isRight ? 'text-success' : 'text-danger'}`}
                >
                  {mark}
                </span>
              ) : null}
            </span>
          </button>
        );
      })}
    </fieldset>
  );
}

const parseDecimal = (raw: string): number | null => {
  const cleaned = raw.trim().replace(/\s/g, '').replace(',', '.');
  if (cleaned === '' || cleaned === '-' || cleaned === '.') return null;
  const value = Number(cleaned);
  return Number.isFinite(value) ? value : null;
};

const formatDecimal = (value: number) =>
  value.toLocaleString('fr-FR', { maximumFractionDigits: 10 });

function NumericAnswer({ answer, onChange, review }: Omit<Props, 'question'>) {
  const id = useId();
  // Texte brut gardé localement : « 2, » doit rester affiché pendant la saisie de « 2,5 ».
  const [raw, setRaw] = useState(typeof answer === 'number' ? formatDecimal(answer) : '');

  if (review) {
    const expected = review.correctAnswer as number;
    return (
      <div
        className={`rounded-2xl border-2 p-4 text-[15px] ${review.isCorrect ? 'border-success bg-success-soft' : 'border-danger bg-danger-soft'}`}
      >
        <p>
          Votre réponse :{' '}
          <strong>{typeof answer === 'number' ? formatDecimal(answer) : 'aucune'}</strong>
        </p>
        <p className="mt-1">
          Réponse attendue : <strong>{formatDecimal(expected)}</strong>
          {review.tolerance ? ` (à ${formatDecimal(review.tolerance)} près)` : ''}
        </p>
      </div>
    );
  }

  const invalid = raw.trim() !== '' && parseDecimal(raw) === null;
  return (
    <div className="flex max-w-xs flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-semibold">
        Votre réponse
      </label>
      <input
        id={id}
        inputMode="decimal"
        autoComplete="off"
        value={raw}
        aria-invalid={invalid || undefined}
        aria-describedby={invalid ? `${id}-erreur` : undefined}
        onChange={(event) => {
          setRaw(event.target.value);
          onChange?.(parseDecimal(event.target.value));
        }}
        className={`h-14 rounded-xl border-[1.5px] bg-surface px-4 text-lg ${invalid ? 'border-danger' : 'border-[#c9cad6] focus:border-accent'}`}
      />
      {invalid ? (
        <p id={`${id}-erreur`} className="text-sm text-danger">
          Saisissez un nombre, par exemple 2,5.
        </p>
      ) : null}
    </div>
  );
}
