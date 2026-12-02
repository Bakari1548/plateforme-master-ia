import { zodResolver } from '@hookform/resolvers/zod';
import { weekCreateSchema, type BlockSummary, type WeekCreateInput } from '@mia/shared';
import { useMutation } from '@tanstack/react-query';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router';
import type { z } from 'zod';
import { Alert, Button, TextField } from '../../components/ui';
import { applyServerErrors } from '../../lib/form-errors';
import { contentAdminApi } from '../../services/curriculum-api';
import { useCourse, useInvalidateCurriculum } from '../curriculum/use-curriculum';
import { WeekPublishButton } from './WeekPublishButton';

/** Liste des blocs et des semaines, publication et création (ADM-01). */
export function AdminContenuPage() {
  const { data: course, isPending, error } = useCourse({ preview: true });

  if (isPending) return <p className="text-muted">Chargement…</p>;
  if (error || !course)
    return <Alert tone="error">{error?.message ?? 'Erreur de chargement.'}</Alert>;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h1 className="font-display text-3xl font-semibold">Contenu du parcours</h1>
        <Link
          to="/admin/import"
          className="flex min-h-11 items-center rounded-xl border-[1.5px] border-[#c9cad6] px-4 text-sm font-semibold text-ink"
        >
          Importer un fichier
        </Link>
      </div>
      <NewWeekForm blocks={course.blocks} />
      {course.blocks.map((block) => (
        <BlockCard key={block.id} block={block} />
      ))}
    </div>
  );
}

function BlockCard({ block }: { block: BlockSummary }) {
  const invalidate = useInvalidateCurriculum();
  const publish = useMutation({
    mutationFn: () =>
      contentAdminApi.updateBlock(block.id, {
        status: block.status === 'PUBLISHED' ? 'DRAFT' : 'PUBLISHED',
      }),
    onSuccess: invalidate,
  });

  return (
    <section
      aria-labelledby={`admin-bloc-${block.number}`}
      className="rounded-2xl border border-line bg-surface p-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id={`admin-bloc-${block.number}`} className="font-display text-xl font-semibold">
          Bloc {block.number} · {block.title}
        </h2>
        <div className="flex items-center gap-3">
          <StatusBadge status={block.status} />
          <Button
            variant="secondary"
            loading={publish.isPending}
            onClick={() => publish.mutate()}
            className="min-h-10 text-sm"
          >
            {block.status === 'PUBLISHED' ? 'Repasser en brouillon' : 'Publier le bloc'}
          </Button>
        </div>
      </div>
      {publish.error ? <Alert tone="error">{publish.error.message}</Alert> : null}
      {block.weeks.length === 0 ? (
        <p className="mt-3 text-sm text-muted">Aucune semaine.</p>
      ) : (
        <div className="mt-3 overflow-x-auto">
          <table className="w-full min-w-[520px] border-collapse text-sm">
            <thead>
              <tr className="text-left text-xs text-muted">
                <th scope="col" className="border-b border-line py-2">
                  SEMAINE
                </th>
                <th scope="col" className="border-b border-line py-2">
                  TITRE
                </th>
                <th scope="col" className="border-b border-line py-2">
                  STATUT
                </th>
                <th scope="col" className="border-b border-line py-2">
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {block.weeks.map((week) => (
                <tr key={week.id}>
                  <td className="border-b border-[#efefea] py-2.5 font-semibold">{week.number}</td>
                  <td className="border-b border-[#efefea] py-2.5">{week.title}</td>
                  <td className="border-b border-[#efefea] py-2.5">
                    <StatusBadge status={week.status} />
                  </td>
                  <td className="border-b border-[#efefea] py-2.5 text-right">
                    <span className="inline-flex flex-wrap items-center justify-end gap-x-3 gap-y-1">
                      <WeekPublishButton week={week} />
                      <Link
                        to={`/admin/contenu/semaines/${week.number}`}
                        className="inline-flex min-h-10 items-center font-semibold text-accent"
                      >
                        Modifier
                      </Link>
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <p className="mt-3 flex flex-wrap items-center gap-x-3 text-sm">
        <span className="text-muted">
          {block.number === 0 ? 'Évaluation du bloc :' : 'Examen de bilan :'}
        </span>
        <Link
          to={
            block.number === 0 ? '/admin/diagnostic' : `/admin/contenu/blocs/${block.number}/examen`
          }
          className="inline-flex min-h-10 items-center font-semibold text-accent"
        >
          {block.number === 0 ? 'Test de diagnostic' : 'Gérer l’examen'}
        </Link>
        {block.number > 0 ? (
          <span className="text-muted">{block.hasExam ? 'publié' : 'non publié'}</span>
        ) : null}
      </p>
      {block.hasProject ? (
        <p className="flex flex-wrap items-center gap-x-3 text-sm">
          <span className="text-muted">Projet de fin de bloc :</span>
          <Link
            to={`/admin/contenu/blocs/${block.number}/projet`}
            className="inline-flex min-h-10 items-center font-semibold text-accent"
          >
            {block.project ? block.project.title : 'Rédiger le projet'}
          </Link>
        </p>
      ) : null}
    </section>
  );
}

export function StatusBadge({ status }: { status: 'DRAFT' | 'PUBLISHED' }) {
  return status === 'PUBLISHED' ? (
    <span className="rounded-full bg-success-soft px-2.5 py-1 text-xs font-semibold text-success">
      Publié
    </span>
  ) : (
    <span className="rounded-full bg-amber-soft px-2.5 py-1 text-xs font-semibold text-amber-ink">
      Brouillon
    </span>
  );
}

type NewWeekValues = z.input<typeof weekCreateSchema>;

function NewWeekForm({ blocks }: { blocks: BlockSummary[] }) {
  const [open, setOpen] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const navigate = useNavigate();
  const invalidate = useInvalidateCurriculum();
  const form = useForm<NewWeekValues, unknown, WeekCreateInput>({
    resolver: zodResolver(weekCreateSchema),
    defaultValues: { blockId: blocks[0]?.id },
  });
  const { errors } = form.formState;

  const onSubmit = form.handleSubmit(async (values) => {
    setServerError(null);
    try {
      await contentAdminApi.createWeek(values);
      await invalidate();
      navigate(`/admin/contenu/semaines/${values.number}`);
    } catch (error) {
      setServerError(
        applyServerErrors(error, form.setError, ['blockId', 'number', 'title', 'objective']),
      );
    }
  });

  if (!open) {
    return (
      <Button variant="secondary" className="self-start" onClick={() => setOpen(true)}>
        Nouvelle semaine
      </Button>
    );
  }

  return (
    <form
      onSubmit={onSubmit}
      noValidate
      className="flex flex-col gap-4 rounded-2xl border border-line bg-surface p-5"
    >
      <h2 className="font-display text-lg font-semibold">Nouvelle semaine</h2>
      {serverError ? <Alert tone="error">{serverError}</Alert> : null}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-1.5">
          <label htmlFor="new-week-block" className="text-sm font-semibold">
            Bloc
          </label>
          <select
            id="new-week-block"
            {...form.register('blockId')}
            className="h-12 rounded-xl border-[1.5px] border-[#c9cad6] bg-surface px-3"
          >
            {blocks.map((b) => (
              <option key={b.id} value={b.id}>
                Bloc {b.number} · {b.title}
              </option>
            ))}
          </select>
        </div>
        <TextField
          label="Numéro de semaine"
          type="number"
          error={errors.number?.message}
          {...form.register('number', { valueAsNumber: true })}
        />
      </div>
      <TextField label="Titre" error={errors.title?.message} {...form.register('title')} />
      <TextField
        label="Objectif"
        error={errors.objective?.message}
        {...form.register('objective')}
      />
      <div className="flex gap-3">
        <Button type="submit" loading={form.formState.isSubmitting}>
          Créer en brouillon
        </Button>
        <Button type="button" variant="secondary" onClick={() => setOpen(false)}>
          Annuler
        </Button>
      </div>
    </form>
  );
}
