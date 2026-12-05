import {
  MAX_REPORT_BYTES,
  REVIEW_MODE_LABELS,
  submissionInputSchema,
  type ProjectDto,
  type SubmissionDto,
  type SubmissionInput,
} from '@mia/shared';
import { type FormEvent, useId, useState } from 'react';
import { Link, useParams } from 'react-router';
import { ChevronLeftIcon } from '../components/icons';
import { LessonRenderer } from '../components/LessonRenderer';
import { Alert, Button, TextField } from '../components/ui';
import { RubricForm } from '../features/projects/RubricForm';
import { StatusBadge, SubmissionCard } from '../features/projects/SubmissionHistory';
import { formatSize, useProject, useProjectMutation } from '../features/projects/use-projects';
import { projectsApi } from '../services/projects-api';

/** Projet de fin de bloc (PROJ-01 à PROJ-05) : énoncé, grille, dépôt et versions. */
export function ProjetPage() {
  const { id } = useParams();
  const { data: project, isPending, error } = useProject(id);

  if (isPending) return <p className="mx-auto max-w-4xl px-5 py-8 text-muted">Chargement…</p>;
  if (error || !project) {
    return (
      <main className="mx-auto max-w-4xl px-5 py-8 md:px-8">
        <Alert tone="error">{error?.message ?? 'Projet introuvable.'}</Alert>
        <Link
          to="/projets"
          className="mt-4 inline-flex min-h-11 items-center font-semibold text-accent"
        >
          Tous les projets
        </Link>
      </main>
    );
  }

  const latest = project.submissions[0];
  return (
    <main className="mx-auto flex max-w-4xl flex-col gap-7 px-5 py-6 md:px-8 md:py-8">
      <div>
        <Link
          to="/projets"
          className="flex min-h-11 items-center gap-1.5 self-start text-sm font-semibold text-ink-soft"
        >
          <ChevronLeftIcon /> Projets
        </Link>
        <p className="text-sm text-muted">
          Bloc {project.blockNumber} · {project.blockTitle}
        </p>
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="font-display text-3xl font-semibold">{project.title}</h1>
          {latest ? <StatusBadge status={latest.status} /> : null}
        </div>
      </div>

      <section aria-labelledby="enonce" className="flex flex-col gap-2">
        <h2 id="enonce" className="font-display text-xl font-semibold">
          Énoncé
        </h2>
        <LessonRenderer markdown={project.statementMarkdown} />
      </section>

      <section aria-labelledby="livrables" className="flex flex-col gap-2">
        <h2 id="livrables" className="font-display text-xl font-semibold">
          Livrables attendus
        </h2>
        <LessonRenderer markdown={project.deliverablesMarkdown} />
      </section>

      <RubricTable project={project} />

      <section aria-labelledby="depot" className="flex flex-col gap-4">
        <h2 id="depot" className="font-display text-xl font-semibold">
          Mon dépôt
        </h2>
        <CurrentStep project={project} latest={latest} />
      </section>

      {project.submissions.some((s) => s.status !== 'DRAFT') ? (
        <section aria-labelledby="versions" className="flex flex-col gap-4">
          <h2 id="versions" className="font-display text-xl font-semibold">
            Mes versions
          </h2>
          {project.submissions
            .filter((s) => s.status !== 'DRAFT')
            .map((s) => (
              <SubmissionCard
                key={s.id}
                submission={s}
                criteria={project.criteria}
                reportUrl={projectsApi.reportUrl(s.id)}
              />
            ))}
        </section>
      ) : null}
    </main>
  );
}

function RubricTable({ project }: { project: ProjectDto }) {
  const total = project.criteria.reduce((sum, c) => sum + c.maxPoints, 0);
  return (
    <section aria-labelledby="grille" className="flex flex-col gap-2">
      <h2 id="grille" className="font-display text-xl font-semibold">
        Grille d’évaluation
      </h2>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-muted">
              <th className="py-2 font-semibold">Critère</th>
              <th className="py-2 text-right font-semibold">Points</th>
            </tr>
          </thead>
          <tbody>
            {project.criteria.map((c) => (
              <tr key={c.id} className="border-t border-line align-top">
                <td className="py-2 pr-3">
                  <span className="font-semibold">{c.label}</span>
                  {c.required ? (
                    <span className="ml-2 text-xs font-semibold text-danger">obligatoire</span>
                  ) : null}
                  {c.description ? <span className="block text-muted">{c.description}</span> : null}
                </td>
                <td className="py-2 text-right">{c.maxPoints}</td>
              </tr>
            ))}
            <tr className="border-t border-line font-semibold">
              <td className="py-2">Total</td>
              <td className="py-2 text-right">{total}</td>
            </tr>
          </tbody>
        </table>
      </div>
      <p className="text-sm text-muted">
        Validé à partir de {project.passScore} / 100, sans aucun critère obligatoire à zéro.{' '}
        {REVIEW_MODE_LABELS[project.reviewMode]}.
      </p>
    </section>
  );
}

/** Ce qu'il y a à faire maintenant, selon le statut de ma dernière version. */
function CurrentStep({
  project,
  latest,
}: {
  project: ProjectDto;
  latest: SubmissionDto | undefined;
}) {
  if (!latest || (project.canCreateVersion && latest.status === 'CHANGES_REQUESTED')) {
    return (
      <>
        {latest ? (
          <Alert tone="info">
            La version {latest.version} est à corriger : lisez le retour ci-dessous, puis préparez
            la version {latest.version + 1}.
          </Alert>
        ) : null}
        <LinksForm
          project={project}
          initial={latest ? { githubUrl: latest.githubUrl, demoUrl: latest.demoUrl } : undefined}
          submitLabel={
            latest ? `Commencer la version ${latest.version + 1}` : 'Commencer mon dépôt'
          }
          create
        />
      </>
    );
  }
  if (latest.status === 'DRAFT') return <DraftSteps project={project} draft={latest} />;
  if (latest.status === 'VALIDATED') {
    return <Alert tone="success">Projet validé avec la version {latest.version}. Bravo !</Alert>;
  }
  return (
    <Alert tone="info">
      Version {latest.version} envoyée : elle attend la correction. Vous recevrez un e-mail dès
      qu’elle sera corrigée.
    </Alert>
  );
}

function LinksForm({
  project,
  draftId,
  initial,
  submitLabel,
  create = false,
}: {
  project: ProjectDto;
  draftId?: string;
  initial?: { githubUrl: string; demoUrl: string | null };
  submitLabel: string;
  create?: boolean;
}) {
  const [githubUrl, setGithubUrl] = useState(initial?.githubUrl ?? '');
  const [demoUrl, setDemoUrl] = useState(initial?.demoUrl ?? '');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const save = useProjectMutation(project.id, (input: SubmissionInput) =>
    create
      ? projectsApi.createSubmission(project.id, input)
      : projectsApi.updateSubmission(draftId!, input),
  );

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const parsed = submissionInputSchema.safeParse({ githubUrl, demoUrl: demoUrl.trim() || null });
    if (!parsed.success) {
      setErrors(Object.fromEntries(parsed.error.issues.map((i) => [String(i.path[0]), i.message])));
      return;
    }
    setErrors({});
    save.mutate(parsed.data);
  };

  return (
    <form noValidate onSubmit={submit} className="flex flex-col gap-3">
      <TextField
        label="Lien du dépôt GitHub"
        type="url"
        placeholder="https://github.com/utilisateur/depot"
        value={githubUrl}
        onChange={(event) => setGithubUrl(event.target.value)}
        error={errors.githubUrl}
      />
      <TextField
        label="Lien de démo (facultatif)"
        type="url"
        placeholder="https://…"
        value={demoUrl}
        onChange={(event) => setDemoUrl(event.target.value)}
        error={errors.demoUrl}
      />
      {save.error ? <Alert tone="error">{save.error.message}</Alert> : null}
      <Button
        type="submit"
        variant={create ? 'primary' : 'secondary'}
        loading={save.isPending}
        className="self-start"
      >
        {submitLabel}
      </Button>
    </form>
  );
}

function Step({
  number,
  title,
  done,
  children,
}: {
  number: number;
  title: string;
  done: boolean;
  children: React.ReactNode;
}) {
  return (
    <li className="flex flex-col gap-3 rounded-2xl border border-line bg-surface p-5">
      <h3 className="flex items-center gap-2.5 font-semibold">
        <span
          aria-hidden="true"
          className={`flex size-7 items-center justify-center rounded-full text-sm ${done ? 'bg-success text-white' : 'bg-accent-soft text-accent-hover'}`}
        >
          {done ? '✓' : number}
        </span>
        {title}
        {done ? <span className="sr-only">(fait)</span> : null}
      </h3>
      {children}
    </li>
  );
}

/** Version en brouillon : liens, rapport PDF, auto-évaluation, puis envoi. */
function DraftSteps({ project, draft }: { project: ProjectDto; draft: SubmissionDto }) {
  const fileId = useId();
  const [fileError, setFileError] = useState<string | null>(null);
  const upload = useProjectMutation(project.id, (file: File) =>
    projectsApi.uploadReport(draft.id, file),
  );
  const selfReview = useProjectMutation(
    project.id,
    (input: Parameters<typeof projectsApi.saveSelfReview>[1]) =>
      projectsApi.saveSelfReview(draft.id, input),
  );
  const submit = useProjectMutation(project.id, () => projectsApi.submit(draft.id));
  const ready = Boolean(draft.report && draft.selfReview);

  const onFile = (file: File | undefined) => {
    setFileError(null);
    if (!file) return;
    if (file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf')) {
      setFileError('Choisissez un fichier PDF.');
      return;
    }
    if (file.size > MAX_REPORT_BYTES) {
      setFileError('Le rapport dépasse 5 Mo : compressez-le avant de l’envoyer.');
      return;
    }
    upload.mutate(file);
  };

  return (
    <ol className="flex flex-col gap-4">
      <Step number={1} title={`Version ${draft.version} : liens`} done>
        <LinksForm
          project={project}
          draftId={draft.id}
          initial={{ githubUrl: draft.githubUrl, demoUrl: draft.demoUrl }}
          submitLabel="Enregistrer les liens"
        />
      </Step>

      <Step number={2} title="Rapport PDF" done={Boolean(draft.report)}>
        {draft.report ? (
          <p className="text-sm">
            Rapport envoyé :{' '}
            <a
              href={projectsApi.reportUrl(draft.id)}
              target="_blank"
              rel="noreferrer"
              className="font-semibold text-accent underline"
            >
              {draft.report.name}
            </a>{' '}
            ({formatSize(draft.report.size)}). Vous pouvez le remplacer.
          </p>
        ) : null}
        <label htmlFor={fileId} className="text-sm font-semibold">
          {draft.report ? 'Remplacer le rapport' : 'Choisir le rapport'} (PDF, 5 Mo au plus)
        </label>
        <input
          id={fileId}
          type="file"
          accept="application/pdf,.pdf"
          disabled={upload.isPending}
          onChange={(event) => onFile(event.target.files?.[0])}
          className="min-h-12 rounded-xl border-[1.5px] border-dashed border-accent/50 bg-accent-soft/40 p-3 text-sm"
        />
        {upload.isPending ? <p className="text-sm text-muted">Envoi du rapport…</p> : null}
        {fileError || upload.error ? (
          <Alert tone="error">{fileError ?? upload.error!.message}</Alert>
        ) : null}
      </Step>

      <Step number={3} title="Auto-évaluation avec la grille" done={Boolean(draft.selfReview)}>
        <p className="text-sm text-muted">
          {project.reviewMode === 'SOLO'
            ? 'En mode solo, votre auto-évaluation décide : soyez honnête, la grille est votre garde-fou.'
            : 'Le correcteur verra votre auto-évaluation à côté de sa propre notation.'}
        </p>
        <RubricForm
          key={draft.selfReview?.id ?? 'nouvelle'}
          criteria={project.criteria}
          passScore={project.passScore}
          initial={draft.selfReview}
          commentLabel="Commentaire (facultatif) : ce qui marche, ce qui reste fragile"
          commentRequired={false}
          submitLabel={
            draft.selfReview
              ? 'Mettre à jour mon auto-évaluation'
              : 'Enregistrer mon auto-évaluation'
          }
          pending={selfReview.isPending}
          error={selfReview.error?.message}
          onSubmit={(input) => selfReview.mutate(input)}
        />
      </Step>

      <Step number={4} title="Envoyer" done={false}>
        <p className="text-sm">
          {ready
            ? project.reviewMode === 'SOLO'
              ? 'Tout est prêt. À l’envoi, votre auto-évaluation donne le résultat ; la version ne se modifie plus ensuite.'
              : 'Tout est prêt. Une fois envoyée, la version ne se modifie plus : elle part en correction.'
            : 'Il manque encore le rapport PDF ou l’auto-évaluation.'}
        </p>
        {submit.error ? <Alert tone="error">{submit.error.message}</Alert> : null}
        <Button
          disabled={!ready}
          loading={submit.isPending}
          onClick={() => submit.mutate(undefined)}
          className="self-start"
        >
          Envoyer la version {draft.version}
        </Button>
      </Step>
    </ol>
  );
}

export default ProjetPage;
