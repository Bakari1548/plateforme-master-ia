import { useQuery } from '@tanstack/react-query';
import { Alert } from '../../components/ui';
import { contentAdminApi } from '../../services/curriculum-api';

const dateFormat = new Intl.DateTimeFormat('fr-FR', { dateStyle: 'short', timeStyle: 'short' });

/** Journal des actions d'administration (NF-03) : les 100 plus récentes. */
export function AdminJournalPage() {
  const {
    data: logs,
    isPending,
    error,
  } = useQuery({
    queryKey: ['admin', 'audit-logs'],
    queryFn: contentAdminApi.auditLogs,
  });

  return (
    <div className="flex flex-col gap-4">
      <h1 className="font-display text-3xl font-semibold">Journal d’administration</h1>
      {isPending ? <p className="text-muted">Chargement…</p> : null}
      {error ? <Alert tone="error">{error.message}</Alert> : null}
      {logs && logs.length === 0 ? <p className="text-muted">Aucune action enregistrée.</p> : null}
      {logs && logs.length > 0 ? (
        <div className="overflow-x-auto rounded-2xl border border-line bg-surface">
          <table className="w-full min-w-[640px] border-collapse text-sm">
            <thead>
              <tr className="text-left text-xs text-muted">
                <th scope="col" className="border-b border-line px-4 py-3">
                  DATE
                </th>
                <th scope="col" className="border-b border-line px-4 py-3">
                  AUTEUR
                </th>
                <th scope="col" className="border-b border-line px-4 py-3">
                  ACTION
                </th>
                <th scope="col" className="border-b border-line px-4 py-3">
                  ÉLÉMENT
                </th>
                <th scope="col" className="border-b border-line px-4 py-3">
                  DÉTAILS
                </th>
              </tr>
            </thead>
            <tbody>
              {logs.map((log) => (
                <tr key={log.id}>
                  <td className="border-b border-line-soft px-4 py-2.5 whitespace-nowrap">
                    {dateFormat.format(new Date(log.createdAt))}
                  </td>
                  <td className="border-b border-line-soft px-4 py-2.5 whitespace-nowrap">
                    {log.actorName ?? <span className="text-muted">Compte supprimé</span>}
                  </td>
                  <td className="border-b border-line-soft px-4 py-2.5 font-semibold">
                    {log.action}
                  </td>
                  <td className="border-b border-line-soft px-4 py-2.5">{log.entityType}</td>
                  <td className="border-b border-line-soft px-4 py-2.5 font-mono text-xs text-muted">
                    {log.details ? JSON.stringify(log.details) : ''}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}
    </div>
  );
}
