import { GRANTABLE_ROLES, ROLE_LABELS, type GrantableRole, type LearnerSummary } from '@mia/shared';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useId, useState } from 'react';
import { Alert, Button } from '../../components/ui';
import { userAdminApi } from '../../services/account-api';
import { learnersAdminApi } from '../../services/learning-api';
import { useCurrentUser } from '../auth/use-auth';
import { useCourse } from '../curriculum/use-curriculum';

const dateFormat = new Intl.DateTimeFormat('fr-FR', { dateStyle: 'medium' });

/**
 * Comptes inscrits : rôles et statut (ADM-04), blocs ouverts et résultats, ouverture manuelle
 * d'un bloc (RG-11).
 */
export function AdminApprenantsPage() {
  const {
    data: learners,
    isPending,
    error,
  } = useQuery({
    queryKey: ['admin', 'learners'],
    queryFn: learnersAdminApi.list,
  });

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-display text-3xl font-semibold">Utilisateurs</h1>
        <p className="mt-1 text-sm text-muted">
          Donnez le rôle de correcteur ou d’administrateur, désactivez un compte, ou ouvrez un bloc
          à la main quand un apprenant maîtrise déjà le sujet. Chaque action est inscrite au
          journal.
        </p>
      </div>
      {isPending ? <p className="text-muted">Chargement…</p> : null}
      {error ? <Alert tone="error">{error.message}</Alert> : null}
      {learners?.length === 0 ? <p className="text-muted">Aucun apprenant inscrit.</p> : null}
      <ul className="flex flex-col gap-4">
        {learners?.map((learner) => (
          <LearnerCard key={learner.id} learner={learner} />
        ))}
      </ul>
    </div>
  );
}

function LearnerCard({ learner }: { learner: LearnerSummary }) {
  const queryClient = useQueryClient();
  const { data: course } = useCourse({ preview: true });
  const opened = new Set(learner.unlockedBlocks.map((b) => b.number));
  const closed = (course?.blocks ?? []).filter((b) => b.number > 0 && !opened.has(b.number));
  const [blockNumber, setBlockNumber] = useState('');
  const selectId = useId();
  const unlock = useMutation({
    mutationFn: () => learnersAdminApi.unlock(learner.id, Number(blockNumber)),
    onSuccess: async () => {
      setBlockNumber('');
      await queryClient.invalidateQueries({ queryKey: ['admin', 'learners'] });
    },
  });

  return (
    <li className="flex flex-col gap-3 rounded-2xl border border-line bg-surface p-5">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <div>
          <p className="font-semibold">
            {learner.name}
            {learner.status === 'DISABLED' ? (
              <span className="ml-2 rounded-full bg-[#ececE6] px-2 py-0.5 text-xs font-semibold text-muted">
                désactivé
              </span>
            ) : null}
          </p>
          <p className="text-sm text-muted">{learner.email}</p>
        </div>
        <p className="text-sm text-muted">
          Inscrit le {dateFormat.format(new Date(learner.createdAt))}
        </p>
      </div>
      <dl className="grid gap-x-6 gap-y-1 text-sm sm:grid-cols-3">
        <div>
          <dt className="text-muted">Blocs ouverts</dt>
          <dd className="font-semibold">
            {learner.unlockedBlocks
              .map((b) => `${b.number}${b.reason === 'MANUAL' ? ' (manuel)' : ''}`)
              .join(', ') || 'aucun'}
          </dd>
        </div>
        <div>
          <dt className="text-muted">Diagnostic</dt>
          <dd className="font-semibold">{learner.diagnosticDone ? 'passé' : 'pas encore'}</dd>
        </div>
        <div>
          <dt className="text-muted">Examens réussis</dt>
          <dd className="font-semibold">
            {learner.passedExamBlocks.length > 0
              ? learner.passedExamBlocks.map((n) => `bloc ${n}`).join(', ')
              : 'aucun'}
          </dd>
        </div>
      </dl>
      <AccessControls learner={learner} />
      {closed.length > 0 && learner.status === 'ACTIVE' ? (
        <form
          className="flex flex-wrap items-end gap-3"
          onSubmit={(event) => {
            event.preventDefault();
            if (blockNumber) unlock.mutate();
          }}
        >
          <div className="flex flex-col gap-1.5">
            <label htmlFor={selectId} className="text-sm font-semibold">
              Ouvrir un bloc
            </label>
            <select
              id={selectId}
              value={blockNumber}
              onChange={(event) => setBlockNumber(event.target.value)}
              className="h-12 rounded-xl border-[1.5px] border-[#c9cad6] bg-surface px-3 text-[15px]"
            >
              <option value="">Choisir…</option>
              {closed.map((b) => (
                <option key={b.id} value={b.number}>
                  Bloc {b.number} · {b.title}
                </option>
              ))}
            </select>
          </div>
          <Button
            type="submit"
            variant="secondary"
            disabled={!blockNumber}
            loading={unlock.isPending}
          >
            Ouvrir
          </Button>
          {unlock.error ? <Alert tone="error">{unlock.error.message}</Alert> : null}
        </form>
      ) : null}
    </li>
  );
}

/** Rôles (correcteur, administrateur) et statut du compte. */
function AccessControls({ learner }: { learner: LearnerSummary }) {
  const queryClient = useQueryClient();
  const { data: me } = useCurrentUser();
  const self = me?.id === learner.id;
  const granted = GRANTABLE_ROLES.filter((r) => learner.roles.includes(r));
  const [roles, setRoles] = useState<GrantableRole[]>(granted);
  const changed = roles.length !== granted.length || roles.some((r) => !granted.includes(r));
  const update = useMutation({
    mutationFn: (input: Parameters<typeof userAdminApi.updateAccess>[1]) =>
      userAdminApi.updateAccess(learner.id, input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['admin', 'learners'] }),
  });

  return (
    <div className="flex flex-col gap-3 border-t border-line pt-3">
      <fieldset className="flex flex-wrap items-center gap-x-5 gap-y-1">
        <legend className="mb-1 text-sm font-semibold">Rôles</legend>
        {GRANTABLE_ROLES.map((role) => (
          <label key={role} className="flex min-h-11 items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={roles.includes(role)}
              disabled={self && role === 'ADMIN'}
              onChange={(event) =>
                setRoles((current) =>
                  event.target.checked ? [...current, role] : current.filter((r) => r !== role),
                )
              }
              className="size-5 accent-accent"
            />
            {ROLE_LABELS[role]}
          </label>
        ))}
        {changed ? (
          <Button
            variant="secondary"
            className="min-h-11"
            loading={update.isPending && update.variables?.roles !== undefined}
            onClick={() => update.mutate({ roles })}
          >
            Enregistrer les rôles
          </Button>
        ) : null}
      </fieldset>
      {self ? (
        <p className="text-sm text-muted">
          C’est votre compte : vous gardez le rôle administrateur.
        </p>
      ) : learner.status === 'ACTIVE' ? (
        <Button
          variant="secondary"
          className="min-h-11 self-start text-danger"
          loading={update.isPending && update.variables?.status === 'DISABLED'}
          onClick={() => update.mutate({ status: 'DISABLED' })}
        >
          Désactiver le compte
        </Button>
      ) : learner.status === 'DISABLED' ? (
        <Button
          variant="secondary"
          className="min-h-11 self-start"
          loading={update.isPending && update.variables?.status === 'ACTIVE'}
          onClick={() => update.mutate({ status: 'ACTIVE' })}
        >
          Réactiver le compte
        </Button>
      ) : null}
      {update.error ? <Alert tone="error">{update.error.message}</Alert> : null}
    </div>
  );
}
