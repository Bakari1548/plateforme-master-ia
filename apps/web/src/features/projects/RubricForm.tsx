import { evaluateRubric, type ReviewInput, type RubricCriterionDto } from '@mia/shared';
import { type FormEvent, useId, useState } from 'react';
import { Alert, Button, TextArea } from '../../components/ui';

const parsePoints = (raw: string): number | null => {
  const cleaned = raw.trim().replace(',', '.');
  if (cleaned === '') return null;
  const value = Number(cleaned);
  return Number.isFinite(value) ? value : null;
};

const formatPoints = (value: number) => value.toLocaleString('fr-FR', { maximumFractionDigits: 1 });

/**
 * Notation avec la grille (auto-évaluation PROJ-03, correction PROJ-04) : une note par critère,
 * le total et la décision RG-07 se mettent à jour pendant la saisie.
 */
export function RubricForm({
  criteria,
  passScore,
  initial,
  commentLabel,
  commentRequired,
  submitLabel,
  pending,
  error,
  onSubmit,
}: {
  criteria: RubricCriterionDto[];
  passScore: number;
  initial?: { scores: { criterionId: string; points: number }[]; comment: string | null } | null;
  commentLabel: string;
  commentRequired: boolean;
  submitLabel: string;
  pending: boolean;
  error?: string | null;
  onSubmit: (input: ReviewInput) => void;
}) {
  const formId = useId();
  const [points, setPoints] = useState<Record<string, string>>(() =>
    Object.fromEntries(
      criteria.map((c) => {
        const found = initial?.scores.find((s) => s.criterionId === c.id);
        return [c.id, found ? formatPoints(found.points) : ''];
      }),
    ),
  );
  const [comment, setComment] = useState(initial?.comment ?? '');
  const [showErrors, setShowErrors] = useState(false);

  const parsed = criteria.map((c) => ({ criterion: c, value: parsePoints(points[c.id] ?? '') }));
  const invalid = (c: RubricCriterionDto, value: number | null) =>
    value === null || value < 0 || value > c.maxPoints;
  const hasErrors =
    parsed.some(({ criterion, value }) => invalid(criterion, value)) ||
    (commentRequired && comment.trim().length < 10);
  const scores = parsed.map(({ criterion, value }) => ({
    criterionId: criterion.id,
    points: value ?? 0,
  }));
  const result = evaluateRubric(criteria, scores, passScore);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (hasErrors) {
      setShowErrors(true);
      return;
    }
    onSubmit({ scores, comment: comment.trim() || undefined });
  };

  return (
    <form noValidate onSubmit={submit} className="flex flex-col gap-4">
      <ul className="flex flex-col divide-y divide-line rounded-xl border border-line">
        {parsed.map(({ criterion, value }) => {
          const inputId = `${formId}-${criterion.id}`;
          const bad = showErrors && invalid(criterion, value);
          return (
            <li key={criterion.id} className="flex flex-wrap items-center gap-x-4 gap-y-2 p-3.5">
              <label htmlFor={inputId} className="min-w-52 flex-1">
                <span className="font-semibold">{criterion.label}</span>
                {criterion.required ? (
                  <span className="ml-2 rounded-full bg-danger-soft px-2 py-0.5 text-xs font-semibold text-danger">
                    obligatoire
                  </span>
                ) : null}
                {criterion.description ? (
                  <span className="mt-0.5 block text-sm text-muted">{criterion.description}</span>
                ) : null}
              </label>
              <span className="flex items-center gap-2">
                <input
                  id={inputId}
                  inputMode="decimal"
                  autoComplete="off"
                  value={points[criterion.id] ?? ''}
                  onChange={(event) =>
                    setPoints((current) => ({ ...current, [criterion.id]: event.target.value }))
                  }
                  aria-invalid={bad || undefined}
                  aria-describedby={bad ? `${inputId}-erreur` : undefined}
                  className={`h-11 w-20 rounded-lg border-[1.5px] bg-surface px-3 text-right text-[15px] ${bad ? 'border-danger' : 'border-[#c9cad6]'}`}
                />
                <span className="text-sm text-muted">/ {criterion.maxPoints}</span>
              </span>
              {bad ? (
                <p id={`${inputId}-erreur`} className="basis-full text-sm text-danger">
                  Note entre 0 et {criterion.maxPoints}.
                </p>
              ) : null}
            </li>
          );
        })}
      </ul>

      <p
        role="status"
        className={`rounded-xl px-4 py-3 text-[15px] ${result.passed ? 'bg-success-soft text-success' : 'bg-amber-soft text-amber-ink'}`}
      >
        <strong>
          {result.maxPoints === 100
            ? `${formatPoints(result.scorePercent)} / 100`
            : `${formatPoints(result.totalPoints)} / ${result.maxPoints} points · ${formatPoints(result.scorePercent)} / 100`}
        </strong>{' '}
        —{' '}
        {result.passed
          ? 'suffisant pour valider'
          : `il faut ${passScore} / 100 et aucun critère obligatoire à zéro`}
      </p>

      <TextArea
        label={commentLabel}
        rows={4}
        value={comment}
        onChange={(event) => setComment(event.target.value)}
        error={
          showErrors && commentRequired && comment.trim().length < 10
            ? 'Quelques phrases au moins.'
            : undefined
        }
      />
      {error ? <Alert tone="error">{error}</Alert> : null}
      <Button type="submit" loading={pending} className="self-start">
        {submitLabel}
      </Button>
    </form>
  );
}

/** Notes d'une évaluation, critère par critère (lecture seule). */
export function RubricScores({
  criteria,
  scores,
}: {
  criteria: RubricCriterionDto[];
  scores: { criterionId: string; points: number }[];
}) {
  return (
    <ul className="flex flex-col gap-1 text-sm">
      {criteria.map((c) => {
        const found = scores.find((s) => s.criterionId === c.id);
        return (
          <li key={c.id} className="flex justify-between gap-3">
            <span>
              {c.label}
              {c.required ? <span className="text-muted"> (obligatoire)</span> : null}
            </span>
            <span
              className={`whitespace-nowrap font-semibold ${found?.points === 0 && c.required ? 'text-danger' : ''}`}
            >
              {found ? formatPoints(found.points) : '—'} / {c.maxPoints}
            </span>
          </li>
        );
      })}
    </ul>
  );
}
