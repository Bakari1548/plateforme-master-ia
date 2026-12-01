import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router';
import { Alert } from '../../components/ui';
import { userAdminApi } from '../../services/account-api';

const percent = (value: number | null) =>
  value === null ? '—' : `${value.toLocaleString('fr-FR', { maximumFractionDigits: 1 })} %`;

function Tile({
  label,
  value,
  detail,
  to,
}: {
  label: string;
  value: string;
  detail?: string;
  to?: string;
}) {
  const body = (
    <>
      <span className="text-sm text-muted">{label}</span>
      <span className="font-display text-3xl font-semibold tabular-nums">{value}</span>
      {detail ? <span className="text-sm text-muted">{detail}</span> : null}
    </>
  );
  const className = 'flex flex-col gap-1 rounded-2xl border border-line bg-surface p-5';
  return to ? (
    <Link to={to} className={`${className} hover:border-accent`}>
      {body}
    </Link>
  ) : (
    <div className={className}>{body}</div>
  );
}

/** Vue d'ensemble de l'administration (ADM-06). */
export function AdminVueEnsemblePage() {
  const {
    data: stats,
    isPending,
    error,
  } = useQuery({
    queryKey: ['admin', 'stats'],
    queryFn: userAdminApi.stats,
  });
  if (isPending) return <p className="text-muted">Chargement…</p>;
  if (error || !stats)
    return <Alert tone="error">{error?.message ?? 'Chiffres indisponibles.'}</Alert>;
  const { learners, evaluations, toDo, content } = stats;

  return (
    <div className="flex flex-col gap-6">
      <h1 className="font-display text-3xl font-semibold">Vue d’ensemble</h1>

      <section aria-labelledby="ve-faire" className="flex flex-col gap-3">
        <h2 id="ve-faire" className="font-display text-lg font-semibold">
          À faire
        </h2>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Tile
            label="Dépôts à corriger"
            value={String(toDo.submissionsToReview)}
            to="/correction"
          />
          <Tile
            label="Signalements à traiter"
            value={String(toDo.openReports)}
            to="/admin/signalements"
          />
        </div>
      </section>

      <section aria-labelledby="ve-apprenants" className="flex flex-col gap-3">
        <h2 id="ve-apprenants" className="font-display text-lg font-semibold">
          Apprenants et évaluations
        </h2>
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <Tile
            label="Apprenants"
            value={String(learners.total)}
            detail={`+${learners.newLast7Days} en 7 jours${learners.disabled ? ` · ${learners.disabled} désactivé${learners.disabled > 1 ? 's' : ''}` : ''}`}
            to="/admin/apprenants"
          />
          <Tile label="Actifs en 7 jours" value={String(learners.activeLast7Days)} />
          <Tile
            label="Évaluations en 30 jours"
            value={String(evaluations.attemptsLast30Days)}
            detail={`Taux de réussite : ${percent(evaluations.passRate)}`}
          />
          <Tile
            label="Note moyenne"
            value={percent(evaluations.averageScore)}
            detail="sur 30 jours"
          />
        </div>
        <p className="text-sm text-muted">
          Contenu publié : {content.publishedWeeks} semaine{content.publishedWeeks > 1 ? 's' : ''}{' '}
          sur {content.totalWeeks}.
        </p>
      </section>

      <section aria-labelledby="ve-blocs" className="flex flex-col gap-3">
        <h2 id="ve-blocs" className="font-display text-lg font-semibold">
          Progression par bloc
        </h2>
        <div className="overflow-x-auto rounded-2xl border border-line bg-surface">
          <table className="w-full min-w-[480px] text-sm">
            <thead>
              <tr className="text-left text-muted">
                <th scope="col" className="px-4 py-3 font-semibold">
                  Bloc
                </th>
                <th scope="col" className="px-4 py-3 text-right font-semibold">
                  Ouvert
                </th>
                <th scope="col" className="px-4 py-3 text-right font-semibold">
                  Examen réussi
                </th>
                <th scope="col" className="px-4 py-3 text-right font-semibold">
                  Projet validé
                </th>
              </tr>
            </thead>
            <tbody>
              {stats.blocks.map((b) => (
                <tr key={b.number} className="border-t border-line">
                  <th scope="row" className="px-4 py-3 text-left font-semibold">
                    {b.number} · {b.title}
                  </th>
                  <td className="px-4 py-3 text-right tabular-nums">{b.opened}</td>
                  <td className="px-4 py-3 text-right tabular-nums">{b.examPassed}</td>
                  <td className="px-4 py-3 text-right tabular-nums">
                    {b.projectValidated === null ? '—' : b.projectValidated}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="text-sm text-muted">Nombre d’apprenants à chaque étape.</p>
      </section>
    </div>
  );
}

export default AdminVueEnsemblePage;
