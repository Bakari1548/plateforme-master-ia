import type { ReviewInput, ReviewerSubmissionDto } from '@mia/shared';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Link, useParams } from 'react-router';
import { ChevronLeftIcon } from '../components/icons';
import { LessonRenderer } from '../components/LessonRenderer';
import { Alert, Button } from '../components/ui';
import { RubricForm } from '../features/projects/RubricForm';
import { SubmissionCard } from '../features/projects/SubmissionHistory';
import { useReviewerSubmission } from '../features/projects/use-projects';
import { projectsApi, reviewerApi } from '../services/projects-api';

/** Correction d'un dépôt : prise en charge, lecture du rapport, notation avec la grille. */
export function CorrectionDetailPage() {
  const { id } = useParams();
  const { data, isPending, error } = useReviewerSubmission(id);
  const queryClient = useQueryClient();
  const onSuccess = async (updated: ReviewerSubmissionDto) => {
    queryClient.setQueryData(['reviewer', 'submission', id], updated);
    await queryClient.invalidateQueries({ queryKey: ['reviewer', 'queue'] });
  };
  const claim = useMutation({ mutationFn: () => reviewerApi.claim(id!), onSuccess });
  const review = useMutation({
    mutationFn: (input: ReviewInput) => reviewerApi.review(id!, input),
    onSuccess,
  });

  if (isPending) return <p className="mx-auto max-w-4xl px-5 py-8 text-muted">Chargement…</p>;
  if (error || !data) {
    return (
      <main className="mx-auto max-w-4xl px-5 py-8 md:px-8">
        <Alert tone="error">{error?.message ?? 'Dépôt introuvable.'}</Alert>
      </main>
    );
  }

  const { submission, project, learnerName, canReview } = data;
  const decided = submission.status === 'VALIDATED' || submission.status === 'CHANGES_REQUESTED';
  const outcome = submission.status === 'VALIDATED' ? 'projet validé' : 'version à corriger';
  return (
    <main className="mx-auto flex max-w-4xl flex-col gap-6 px-5 py-6 md:px-8 md:py-8">
      <div>
        <Link
          to="/correction"
          className="flex min-h-11 items-center gap-1.5 self-start text-sm font-semibold text-[#3d4048]"
        >
          <ChevronLeftIcon /> File de correction
        </Link>
        <p className="text-sm text-muted">
          Bloc {project.blockNumber} · {learnerName}
        </p>
        <h1 className="font-display text-3xl font-semibold">{project.title}</h1>
      </div>

      <details className="rounded-2xl border border-line bg-surface p-5">
        <summary className="cursor-pointer font-semibold">Livrables attendus</summary>
        <div className="mt-3">
          <LessonRenderer markdown={project.deliverablesMarkdown} />
        </div>
      </details>

      <SubmissionCard
        submission={submission}
        criteria={project.criteria}
        reportUrl={projectsApi.reportUrl(submission.id)}
        selfReviewLabel={`Auto-évaluation de ${learnerName}`}
      />

      {submission.status === 'SUBMITTED' && canReview ? (
        <section className="flex flex-col gap-3 rounded-2xl border border-line bg-surface p-5">
          <p className="text-sm">
            Prenez le dépôt en charge pour signaler aux autres correcteurs que vous vous en occupez.
          </p>
          {claim.error ? <Alert tone="error">{claim.error.message}</Alert> : null}
          <Button loading={claim.isPending} onClick={() => claim.mutate()} className="self-start">
            Prendre en charge
          </Button>
        </section>
      ) : null}

      {canReview && !decided ? (
        <section
          aria-labelledby="noter"
          className="flex flex-col gap-3 rounded-2xl border border-line bg-surface p-5"
        >
          <h2 id="noter" className="font-display text-xl font-semibold">
            Noter avec la grille
          </h2>
          <RubricForm
            criteria={project.criteria}
            passScore={project.passScore}
            initial={null}
            commentLabel="Retour à l’apprenant (obligatoire)"
            commentRequired
            submitLabel="Envoyer la correction"
            pending={review.isPending}
            error={review.error?.message}
            onSubmit={(input) => review.mutate(input)}
          />
        </section>
      ) : null}

      {decided ? (
        <Alert tone={submission.status === 'VALIDATED' ? 'success' : 'info'}>
          {submission.reviews.length > 0
            ? `Correction envoyée : ${outcome}. L’apprenant a été prévenu par e-mail.`
            : `Décidé par l’auto-évaluation (mode solo) : ${outcome}.`}
        </Alert>
      ) : null}
    </main>
  );
}

export default CorrectionDetailPage;
