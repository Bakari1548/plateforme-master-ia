import { contentReportInputSchema, type ContentReportInput } from '@mia/shared';
import { useMutation } from '@tanstack/react-query';
import { useId, useState } from 'react';
import { Alert, Button } from '../../components/ui';
import { reportsApi } from '../../services/revision-api';

type Target = Pick<ContentReportInput, 'weekId' | 'lessonId' | 'questionId' | 'exerciseId'>;

/** « Signaler une erreur » (PAR-06) : un petit formulaire qui s'ouvre sur place. */
export function ReportButton({
  target,
  label = 'Signaler une erreur',
}: {
  target: Target;
  label?: string;
}) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState('');
  const [fieldError, setFieldError] = useState<string | null>(null);
  const send = useMutation({ mutationFn: reportsApi.create });

  if (send.isSuccess) {
    return (
      <p role="status" className="text-sm text-success">
        Merci, votre signalement est transmis à l’équipe.
      </p>
    );
  }

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex min-h-11 items-center self-start text-sm font-semibold text-muted underline-offset-2 hover:text-ink hover:underline"
      >
        {label}
      </button>
    );
  }

  const submit = () => {
    const parsed = contentReportInputSchema.safeParse({ ...target, message });
    if (!parsed.success) {
      setFieldError(parsed.error.issues[0]?.message ?? 'Message invalide.');
      return;
    }
    setFieldError(null);
    send.mutate(parsed.data);
  };

  return (
    <div className="flex flex-col gap-2 rounded-xl border border-line bg-paper p-4">
      <label htmlFor={id} className="text-sm font-semibold">
        Qu’est-ce qui ne va pas ?
      </label>
      <textarea
        id={id}
        rows={3}
        value={message}
        onChange={(event) => setMessage(event.target.value)}
        placeholder="Par exemple : la correction donne 5, mais le bon résultat est 4."
        aria-invalid={fieldError ? true : undefined}
        aria-describedby={fieldError ? `${id}-erreur` : undefined}
        className="w-full rounded-xl border-[1.5px] border-[#c9cad6] bg-surface p-3 text-[15px] focus:border-accent focus:outline-none"
      />
      {fieldError ? (
        <p id={`${id}-erreur`} className="text-sm text-danger">
          {fieldError}
        </p>
      ) : null}
      {send.error ? <Alert tone="error">{send.error.message}</Alert> : null}
      <div className="flex flex-wrap gap-2">
        <Button className="min-h-11" loading={send.isPending} onClick={submit}>
          Envoyer
        </Button>
        <Button variant="secondary" className="min-h-11" onClick={() => setOpen(false)}>
          Annuler
        </Button>
      </div>
    </div>
  );
}
