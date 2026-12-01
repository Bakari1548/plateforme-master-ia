import { zodResolver } from '@hookform/resolvers/zod';
import {
  criteriaInputSchema,
  DEFAULT_PROJECT_PASS_SCORE,
  projectInputSchema,
  type AdminProject,
  type BlockSummary,
  type CriterionInput,
  type ProjectInput,
} from '@mia/shared';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import type { z } from 'zod';
import { Link, useParams } from 'react-router';
import { Alert, Button, TextArea, TextField } from '../../components/ui';
import { applyServerErrors } from '../../lib/form-errors';
import { projectAdminApi } from '../../services/projects-api';
import { useCourse, useInvalidateCurriculum } from '../curriculum/use-curriculum';
import { StatusBadge } from './AdminContenuPage';

const adminProjectKey = (blockId: string) => ['admin', 'project', blockId] as const;

/** Projet de fin de bloc : énoncé, livrables, seuil, publication et grille (ADM-03). */
export function AdminProjetPage() {
  const number = Number(useParams().numero);
  const { data: course, isPending, error } = useCourse({ preview: true });
  const block = course?.blocks.find((b) => b.number === number);
  const project = useQuery({
    queryKey: adminProjectKey(block?.id ?? ''),
    queryFn: () => projectAdminApi.getForBlock(block!.id),
    enabled: Boolean(block),
  });

  if (isPending || (block && project.isPending)) return <p className="text-muted">Chargement…</p>;
  if (error || !block) return <Alert tone="error">{error?.message ?? 'Bloc introuvable.'}</Alert>;
  if (project.error) return <Alert tone="error">{project.error.message}</Alert>;

  return (
    <div className="flex flex-col gap-6">
      <div>
        <Link to="/admin/contenu" className="text-sm font-semibold text-accent">
          ← Contenu du parcours
        </Link>
        <div className="mt-1 flex flex-wrap items-center gap-3">
          <h1 className="font-display text-3xl font-semibold">Projet · Bloc {block.number}</h1>
          {project.data ? <StatusBadge status={project.data.status} /> : null}
        </div>
        <p className="mt-1 text-sm text-muted">
          {block.title}. Le bloc suivant s’ouvre quand l’examen est réussi et le projet validé.
          {project.data
            ? ` ${project.data.submissionCount} dépôt${project.data.submissionCount > 1 ? 's' : ''} à ce jour.`
            : ''}
        </p>
      </div>
      <ProjectForm
        key={project.data?.id ?? 'nouveau'}
        block={block}
        project={project.data ?? null}
      />
      {project.data ? (
        <CriteriaEditor key={project.data.id} block={block} project={project.data} />
      ) : (
        <p className="rounded-2xl border border-dashed border-[#c9cad6] p-5 text-sm text-muted">
          Enregistrez d’abord le projet en brouillon, puis ajoutez sa grille d’évaluation.
        </p>
      )}
    </div>
  );
}

function useSaveProject(block: BlockSummary) {
  const queryClient = useQueryClient();
  const invalidate = useInvalidateCurriculum();
  return async (saved: AdminProject) => {
    queryClient.setQueryData(adminProjectKey(block.id), saved);
    await invalidate();
  };
}

type ProjectValues = z.input<typeof projectInputSchema>;

function ProjectForm({ block, project }: { block: BlockSummary; project: AdminProject | null }) {
  const [serverError, setServerError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const onSaved = useSaveProject(block);
  const form = useForm<ProjectValues, unknown, ProjectInput>({
    resolver: zodResolver(projectInputSchema),
    defaultValues: {
      title: project?.title ?? '',
      statementMarkdown: project?.statementMarkdown ?? '',
      deliverablesMarkdown: project?.deliverablesMarkdown ?? '',
      passScore: project?.passScore ?? DEFAULT_PROJECT_PASS_SCORE,
      status: project?.status ?? 'DRAFT',
    },
  });
  const { errors } = form.formState;

  const onSubmit = form.handleSubmit(async (values) => {
    setServerError(null);
    setSaved(false);
    try {
      await onSaved(await projectAdminApi.saveForBlock(block.id, values));
      setSaved(true);
    } catch (error) {
      setServerError(
        applyServerErrors(error, form.setError, [
          'title',
          'statementMarkdown',
          'deliverablesMarkdown',
          'passScore',
          'status',
        ]),
      );
    }
  });

  return (
    <form
      onSubmit={onSubmit}
      noValidate
      aria-labelledby="projet-enonce"
      className="flex flex-col gap-4 rounded-2xl border border-line bg-surface p-5"
    >
      <h2 id="projet-enonce" className="font-display text-xl font-semibold">
        Énoncé et réglages
      </h2>
      <TextField label="Titre" error={errors.title?.message} {...form.register('title')} />
      <TextArea
        label="Énoncé (Markdown)"
        rows={10}
        error={errors.statementMarkdown?.message}
        {...form.register('statementMarkdown')}
      />
      <TextArea
        label="Livrables attendus (Markdown)"
        rows={6}
        error={errors.deliverablesMarkdown?.message}
        {...form.register('deliverablesMarkdown')}
      />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <TextField
          label="Seuil de validation (sur 100)"
          type="number"
          min={1}
          max={100}
          error={errors.passScore?.message}
          {...form.register('passScore', { valueAsNumber: true })}
        />
        <div className="flex flex-col gap-1.5">
          <label htmlFor="projet-statut" className="text-sm font-semibold">
            Statut
          </label>
          <select
            id="projet-statut"
            {...form.register('status')}
            className="h-12 rounded-xl border-[1.5px] border-[#c9cad6] bg-surface px-3"
          >
            <option value="DRAFT">Brouillon</option>
            <option value="PUBLISHED">Publié</option>
          </select>
          {errors.status ? <p className="text-sm text-danger">{errors.status.message}</p> : null}
        </div>
      </div>
      {serverError ? <Alert tone="error">{serverError}</Alert> : null}
      {saved ? <Alert tone="success">Projet enregistré.</Alert> : null}
      <Button type="submit" loading={form.formState.isSubmitting} className="self-start">
        {project ? 'Enregistrer' : 'Créer le projet'}
      </Button>
    </form>
  );
}

interface CriterionRow {
  key: string;
  id?: string;
  label: string;
  description: string;
  maxPoints: string;
  required: boolean;
}

let rowCounter = 0;
const newRow = (): CriterionRow => ({
  key: `nouveau-${++rowCounter}`,
  label: '',
  description: '',
  maxPoints: '10',
  required: false,
});

const toRows = (criteria: AdminProject['criteria']): CriterionRow[] =>
  criteria.length > 0
    ? criteria.map((c) => ({
        key: c.id,
        id: c.id,
        label: c.label,
        description: c.description ?? '',
        maxPoints: String(c.maxPoints),
        required: c.required,
      }))
    : [newRow()];

/** Grille d'évaluation : la liste entière est remplacée à l'enregistrement. */
function CriteriaEditor({ block, project }: { block: BlockSummary; project: AdminProject }) {
  const onSaved = useSaveProject(block);
  const [rows, setRows] = useState<CriterionRow[]>(() => toRows(project.criteria));
  const [errors, setErrors] = useState<string[]>([]);
  const [saved, setSaved] = useState(false);
  const save = useMutation({
    mutationFn: (criteria: CriterionInput[]) =>
      projectAdminApi.replaceCriteria(project.id, criteria),
    onSuccess: async (updated) => {
      // Les nouveaux critères reçoivent leur identifiant : un second enregistrement les met à
      // jour au lieu de les recréer.
      setRows(toRows(updated.criteria));
      setSaved(true);
      await onSaved(updated);
    },
  });
  const total = rows.reduce((sum, r) => sum + (Number(r.maxPoints) || 0), 0);

  const update = (key: string, patch: Partial<CriterionRow>) => {
    setSaved(false);
    setRows((current) => current.map((r) => (r.key === key ? { ...r, ...patch } : r)));
  };
  const move = (index: number, delta: number) => {
    setSaved(false);
    setRows((current) => {
      const next = [...current];
      const [row] = next.splice(index, 1);
      next.splice(index + delta, 0, row!);
      return next;
    });
  };

  const submit = () => {
    const parsed = criteriaInputSchema.safeParse({
      criteria: rows.map((r) => ({
        id: r.id,
        label: r.label,
        description: r.description.trim() || null,
        maxPoints: Number(r.maxPoints),
        required: r.required,
      })),
    });
    if (!parsed.success) {
      setErrors(
        parsed.error.issues.map((issue) => {
          const index = issue.path[1];
          return typeof index === 'number'
            ? `Critère ${index + 1} : ${issue.message}`
            : issue.message;
        }),
      );
      return;
    }
    setErrors([]);
    save.mutate(parsed.data.criteria);
  };

  return (
    <section
      aria-labelledby="projet-grille"
      className="flex flex-col gap-4 rounded-2xl border border-line bg-surface p-5"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 id="projet-grille" className="font-display text-xl font-semibold">
          Grille d’évaluation
        </h2>
        <p className="text-sm text-muted">
          Total : {total} point{total > 1 ? 's' : ''} · la note est ramenée sur 100.
        </p>
      </div>
      <p className="text-sm text-muted">
        Un critère obligatoire noté zéro fait échouer la version, quel que soit le total. Un critère
        déjà utilisé dans une correction ne peut plus être supprimé ni changer de barème.
      </p>
      <ol className="flex flex-col gap-3">
        {rows.map((row, index) => (
          <li key={row.key} className="flex flex-col gap-3 rounded-xl border border-line p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="font-semibold">Critère {index + 1}</p>
              <div className="flex gap-1">
                <Button
                  type="button"
                  variant="secondary"
                  className="min-h-10 px-3 text-sm"
                  disabled={index === 0}
                  aria-label={`Monter le critère ${index + 1}`}
                  onClick={() => move(index, -1)}
                >
                  ↑
                </Button>
                <Button
                  type="button"
                  variant="secondary"
                  className="min-h-10 px-3 text-sm"
                  disabled={index === rows.length - 1}
                  aria-label={`Descendre le critère ${index + 1}`}
                  onClick={() => move(index, 1)}
                >
                  ↓
                </Button>
                <Button
                  type="button"
                  variant="secondary"
                  className="min-h-10 px-3 text-sm"
                  disabled={rows.length === 1}
                  onClick={() => {
                    setSaved(false);
                    setRows((current) => current.filter((r) => r.key !== row.key));
                  }}
                >
                  Supprimer<span className="sr-only"> le critère {index + 1}</span>
                </Button>
              </div>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-[1fr_8rem]">
              <TextField
                label="Intitulé"
                value={row.label}
                onChange={(e) => update(row.key, { label: e.target.value })}
              />
              <TextField
                label="Points"
                type="number"
                min={1}
                max={100}
                value={row.maxPoints}
                onChange={(e) => update(row.key, { maxPoints: e.target.value })}
              />
            </div>
            <TextField
              label="Description (facultative)"
              value={row.description}
              onChange={(e) => update(row.key, { description: e.target.value })}
            />
            <label className="flex min-h-11 items-center gap-2.5 text-sm">
              <input
                type="checkbox"
                checked={row.required}
                onChange={(e) => update(row.key, { required: e.target.checked })}
                className="size-5 accent-accent"
              />
              Critère obligatoire
            </label>
          </li>
        ))}
      </ol>
      {errors.length > 0 ? (
        <Alert tone="error">
          <ul className="list-disc pl-4">
            {errors.map((message) => (
              <li key={message}>{message}</li>
            ))}
          </ul>
        </Alert>
      ) : null}
      {save.error ? <Alert tone="error">{save.error.message}</Alert> : null}
      {saved ? <Alert tone="success">Grille enregistrée.</Alert> : null}
      <div className="flex flex-wrap gap-3">
        <Button
          type="button"
          variant="secondary"
          onClick={() => {
            setSaved(false);
            setRows((current) => [...current, newRow()]);
          }}
        >
          Ajouter un critère
        </Button>
        <Button type="button" loading={save.isPending} onClick={submit}>
          Enregistrer la grille
        </Button>
      </div>
    </section>
  );
}

export default AdminProjetPage;
