import type { LearnerSummary } from '@mia/shared';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useId, useState } from 'react';
import { Alert, Button } from '../../components/ui';
import { learnersAdminApi } from '../../services/learning-api';
import { useCourse } from '../curriculum/use-curriculum';

const dateFormat = new Intl.DateTimeFormat('fr-FR', { dateStyle: 'medium' });

/** Apprenants inscrits, blocs ouverts et résultats ; ouverture manuelle d'un bloc (RG-11). */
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
        <h1 className="font-display text-3xl font-semibold">Apprenants</h1>
        <p className="mt-1 text-sm text-muted">
          Ouvrir un bloc à la main sert, par exemple, quand un apprenant maîtrise déjà le sujet.
          L’action est inscrite au journal.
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
            {learner.roles.includes('ADMIN') ? (
              <span className="ml-2 text-xs font-normal text-muted">administrateur</span>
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
      {closed.length > 0 ? (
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
