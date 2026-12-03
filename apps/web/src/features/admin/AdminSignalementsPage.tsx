import {
  CONTENT_REPORT_STATUS_LABELS,
  type ContentReportDto,
  type ContentReportStatus,
} from '@mia/shared';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useId, useState } from 'react';
import { Link } from 'react-router';
import { Alert, Button } from '../../components/ui';
import { reportAdminApi } from '../../services/revision-api';
import { formatDateTime } from '../quiz/use-quiz';

const FILTERS: { value: ContentReportStatus | null; label: string }[] = [
  { value: 'OPEN', label: 'À traiter' },
  { value: null, label: 'Tous' },
];

const KIND_LABELS = {
  WEEK: 'Semaine',
  LESSON: 'Cours',
  QUESTION: 'Question',
  EXERCISE: 'Exercice',
} as const;

const STATUS_STYLES: Record<ContentReportStatus, string> = {
  OPEN: 'bg-amber-soft text-amber-ink',
  FIXED: 'bg-success-soft text-success',
  REJECTED: 'bg-[#ececE6] text-muted',
};

/** Signalements d'erreurs envoyés par les apprenants (PAR-06). */
export function AdminSignalementsPage() {
  const [status, setStatus] = useState<ContentReportStatus | null>('OPEN');
  const reports = useQuery({
    queryKey: ['admin', 'reports', status],
    queryFn: () => reportAdminApi.list(status),
  });

  return (
    <div className="flex flex-col gap-5">
      <div>
        <h1 className="font-display text-3xl font-semibold">Signalements</h1>
        <p className="mt-1 text-sm text-muted">
          Erreurs repérées par les apprenants. Corrigez le contenu, puis marquez le signalement
          comme traité.
        </p>
      </div>
      <div role="group" aria-label="Filtrer les signalements" className="flex gap-2">
        {FILTERS.map((f) => (
          <button
            key={f.label}
            type="button"
            aria-pressed={status === f.value}
            onClick={() => setStatus(f.value)}
            className={`min-h-10 rounded-full px-4 text-sm font-semibold ${status === f.value ? 'bg-ink text-white' : 'border border-line bg-surface text-[#3d4048]'}`}
          >
            {f.label}
          </button>
        ))}
      </div>
      {reports.isPending ? <p className="text-muted">Chargement…</p> : null}
      {reports.error ? <Alert tone="error">{reports.error.message}</Alert> : null}
      {reports.data && reports.data.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-[#c9cad6] p-6 text-center text-muted">
          {status === 'OPEN' ? 'Aucun signalement à traiter.' : 'Aucun signalement.'}
        </p>
      ) : null}
      <ul className="flex flex-col gap-3">
        {reports.data?.map((report) => (
          <ReportCard key={report.id} report={report} />
        ))}
      </ul>
    </div>
  );
}

function ReportCard({ report }: { report: ContentReportDto }) {
  const queryClient = useQueryClient();
  const noteId = useId();
  const [note, setNote] = useState('');
  const resolve = useMutation({
    mutationFn: (status: 'FIXED' | 'REJECTED') =>
      reportAdminApi.resolve(report.id, { status, resolutionNote: note.trim() || null }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['admin', 'reports'] }),
  });
  const { target } = report;

  return (
    <li className="flex flex-col gap-3 rounded-2xl border border-line bg-surface p-5">
      <div className="flex flex-wrap items-center gap-2">
        <span
          className={`rounded-full px-2.5 py-1 text-xs font-semibold ${STATUS_STYLES[report.status]}`}
        >
          {CONTENT_REPORT_STATUS_LABELS[report.status]}
        </span>
        <span className="text-sm text-muted">
          {report.learnerName} · {formatDateTime(report.createdAt)}
        </span>
      </div>
      <p className="text-sm">
        <span className="font-semibold">
          {target.kind === 'WEEK'
            ? `Semaine${target.weekNumber !== null ? ` ${target.weekNumber}` : ''}`
            : KIND_LABELS[target.kind]}
        </span>
        {target.kind !== 'WEEK' && target.weekNumber !== null
          ? ` · semaine ${target.weekNumber}`
          : ''}{' '}
        : {target.label}
        {target.weekNumber !== null ? (
          <>
            {' '}
            <Link
              to={`/admin/contenu/semaines/${target.weekNumber}`}
              className="inline-flex min-h-10 items-center font-semibold text-accent"
            >
              Ouvrir l’éditeur
            </Link>
          </>
        ) : null}
      </p>
      <blockquote className="whitespace-pre-line rounded-xl bg-paper p-4 text-[15px]">
        {report.message}
      </blockquote>

      {report.status === 'OPEN' ? (
        <div className="flex flex-col gap-2">
          <label htmlFor={noteId} className="text-sm font-semibold">
            Note de traitement (facultative)
          </label>
          <input
            id={noteId}
            value={note}
            onChange={(event) => setNote(event.target.value)}
            placeholder="Ce qui a été corrigé, ou pourquoi ce n’est pas une erreur"
            className="h-11 rounded-xl border-[1.5px] border-[#c9cad6] bg-surface px-3 text-[15px] focus:border-accent focus:outline-none"
          />
          {resolve.error ? <Alert tone="error">{resolve.error.message}</Alert> : null}
          <div className="flex flex-wrap gap-2">
            <Button
              className="min-h-11"
              loading={resolve.isPending && resolve.variables === 'FIXED'}
              disabled={resolve.isPending}
              onClick={() => resolve.mutate('FIXED')}
            >
              Corrigé
            </Button>
            <Button
              variant="secondary"
              className="min-h-11"
              loading={resolve.isPending && resolve.variables === 'REJECTED'}
              disabled={resolve.isPending}
              onClick={() => resolve.mutate('REJECTED')}
            >
              Rejeter
            </Button>
          </div>
        </div>
      ) : (
        <p className="text-sm text-muted">
          {CONTENT_REPORT_STATUS_LABELS[report.status]}
          {report.resolvedByName ? ` par ${report.resolvedByName}` : ''}
          {report.resolvedAt ? ` le ${formatDateTime(report.resolvedAt)}` : ''}
          {report.resolutionNote ? ` : ${report.resolutionNote}` : '.'}
        </p>
      )}
    </li>
  );
}

export default AdminSignalementsPage;
