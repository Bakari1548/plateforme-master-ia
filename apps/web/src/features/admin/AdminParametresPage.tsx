import { REVIEW_MODE_LABELS, REVIEW_MODES, type ReviewMode } from '@mia/shared';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Alert } from '../../components/ui';
import { projectAdminApi } from '../../services/projects-api';

const DESCRIPTIONS: Record<ReviewMode, string> = {
  SOLO: 'Pour suivre le parcours seul : à l’envoi, l’auto-évaluation avec la grille décide de la validation.',
  REVIEWER_REQUIRED:
    'Chaque version envoyée attend la notation d’un correcteur, qui ne peut pas corriger ses propres dépôts.',
};

/** Réglages du parcours : mode de correction des projets (RG-08). */
export function AdminParametresPage() {
  const queryClient = useQueryClient();
  const settings = useQuery({
    queryKey: ['admin', 'settings'],
    queryFn: projectAdminApi.getSettings,
  });
  const update = useMutation({
    mutationFn: (reviewMode: ReviewMode) => projectAdminApi.updateSettings({ reviewMode }),
    onSuccess: async (data) => {
      queryClient.setQueryData(['admin', 'settings'], data);
      await queryClient.invalidateQueries({ queryKey: ['projects'] });
    },
  });

  if (settings.isPending) return <p className="text-muted">Chargement…</p>;
  if (settings.error) return <Alert tone="error">{settings.error.message}</Alert>;

  return (
    <div className="flex max-w-2xl flex-col gap-6">
      <h1 className="font-display text-3xl font-semibold">Paramètres</h1>
      <fieldset className="flex flex-col gap-3" disabled={update.isPending}>
        <legend className="mb-1 font-display text-xl font-semibold">Correction des projets</legend>
        {REVIEW_MODES.map((mode) => (
          <label
            key={mode}
            className={`flex cursor-pointer gap-3 rounded-2xl border-[1.5px] p-4 ${settings.data.reviewMode === mode ? 'border-accent bg-accent-soft' : 'border-line bg-surface'}`}
          >
            <input
              type="radio"
              name="review-mode"
              value={mode}
              checked={settings.data.reviewMode === mode}
              onChange={() => update.mutate(mode)}
              className="mt-1 size-5 shrink-0 accent-accent"
            />
            <span>
              <span className="block font-semibold">{REVIEW_MODE_LABELS[mode]}</span>
              <span className="block text-sm text-muted">{DESCRIPTIONS[mode]}</span>
            </span>
          </label>
        ))}
      </fieldset>
      {update.error ? <Alert tone="error">{update.error.message}</Alert> : null}
      {update.isSuccess ? <Alert tone="success">Mode de correction enregistré.</Alert> : null}
      <p className="text-sm text-muted">
        Le changement vaut pour les prochains envois ; les versions déjà envoyées gardent leur
        circuit.
      </p>
    </div>
  );
}

export default AdminParametresPage;
