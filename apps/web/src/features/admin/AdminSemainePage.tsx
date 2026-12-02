import { zodResolver } from '@hookform/resolvers/zod';
import {
  exerciseInputSchema,
  resourceInputSchema,
  RESOURCE_TYPES,
  weekUpdateSchema,
  type ExerciseDto,
  type ExerciseInput,
  type ResourceInput,
  type WeekDetail,
  type WeekUpdateInput,
} from '@mia/shared';
import { useMutation } from '@tanstack/react-query';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate, useParams } from 'react-router';
import type { z } from 'zod';
import { LessonRenderer } from '../../components/LessonRenderer';
import { Alert, Button, TextArea, TextField } from '../../components/ui';
import { applyServerErrors } from '../../lib/form-errors';
import { contentAdminApi } from '../../services/curriculum-api';
import { useInvalidateCurriculum, useWeek } from '../curriculum/use-curriculum';
import { QuizEditor } from './AssessmentEditor';
import { WeekPublishButton } from './WeekPublishButton';

/** Édition d'une semaine : informations, leçon, TP, ressources, exercices, quiz (ADM-01, ADM-02). */
export function AdminSemainePage() {
  const number = Number(useParams().numero);
  const { data: week, isPending, error } = useWeek(number, { preview: true });

  if (isPending) return <p className="text-muted">Chargement…</p>;
  if (error || !week) return <Alert tone="error">{error?.message ?? 'Semaine introuvable.'}</Alert>;

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <Link to="/admin/contenu" className="text-sm font-semibold text-accent">
            ← Contenu du parcours
          </Link>
          <h1 className="mt-1 font-display text-3xl font-semibold">
            Semaine {week.number} · {week.title}
          </h1>
          <p className="mt-1 text-sm text-muted">
            Bloc {week.block.number} · version {week.version}
          </p>
        </div>
        <Link
          to={`/semaines/${week.number}`}
          className="flex min-h-11 items-center text-sm font-semibold text-accent"
        >
          Voir comme un apprenant
        </Link>
      </div>
      {week.status === 'DRAFT' ? (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-amber-soft p-4">
          <p className="text-sm text-amber-ink">
            <span className="font-semibold">Brouillon</span> : les apprenants ne voient pas encore
            cette semaine.
          </p>
          <WeekPublishButton week={week} />
        </div>
      ) : null}
      {/* La clé force un formulaire neuf quand la semaine change (version ou statut). */}
      <WeekForm key={`${week.id}-${week.version}-${week.status}`} week={week} />
      <ResourcesEditor week={week} />
      <ExercisesEditor week={week} />
      <QuizEditor week={week} />
      <DeleteWeek week={week} />
    </div>
  );
}

type WeekFormValues = z.input<typeof weekUpdateSchema>;

function WeekForm({ week }: { week: WeekDetail }) {
  const invalidate = useInvalidateCurriculum();
  const navigate = useNavigate();
  const [message, setMessage] = useState<{ tone: 'success' | 'error'; text: string } | null>(null);
  const [preview, setPreview] = useState<'lesson' | 'lab' | null>(null);
  const form = useForm<WeekFormValues, unknown, WeekUpdateInput>({
    resolver: zodResolver(weekUpdateSchema),
    defaultValues: {
      number: week.number,
      title: week.title,
      objective: week.objective,
      estimatedHours: week.estimatedHours,
      lessonMarkdown: week.lessonMarkdown,
      labMarkdown: week.labMarkdown,
      status: week.status,
    },
  });
  const { errors, dirtyFields } = form.formState;
  const lesson = form.watch('lessonMarkdown') ?? '';
  const lab = form.watch('labMarkdown') ?? '';

  const onSubmit = form.handleSubmit(async (values) => {
    setMessage(null);
    // Seuls les champs modifiés sont envoyés (une modification de la leçon ou du TP crée une version).
    const changed = Object.fromEntries(
      Object.entries(values).filter(([key]) => dirtyFields[key as keyof WeekFormValues]),
    ) as WeekUpdateInput;
    if (Object.keys(changed).length === 0) {
      setMessage({ tone: 'success', text: 'Aucune modification à enregistrer.' });
      return;
    }
    try {
      await contentAdminApi.updateWeek(week.id, changed);
      await invalidate();
      if (changed.number && changed.number !== week.number) {
        navigate(`/admin/contenu/semaines/${changed.number}`, { replace: true });
      }
      setMessage({ tone: 'success', text: 'Modifications enregistrées.' });
    } catch (error) {
      const text = applyServerErrors(error, form.setError, [
        'number',
        'title',
        'objective',
        'estimatedHours',
      ]);
      if (text) setMessage({ tone: 'error', text });
    }
  });

  return (
    <form
      onSubmit={onSubmit}
      noValidate
      className="flex flex-col gap-4 rounded-2xl border border-line bg-surface p-5"
    >
      <h2 className="font-display text-xl font-semibold">Informations et contenu</h2>
      {message ? <Alert tone={message.tone}>{message.text}</Alert> : null}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <TextField
          label="Numéro"
          type="number"
          error={errors.number?.message}
          {...form.register('number', { valueAsNumber: true })}
        />
        <TextField
          label="Durée estimée (heures)"
          type="number"
          error={errors.estimatedHours?.message}
          {...form.register('estimatedHours', {
            setValueAs: (v) => (v === '' || v === null ? null : Number(v)),
          })}
        />
        <div className="flex flex-col gap-1.5">
          <label htmlFor="week-status" className="text-sm font-semibold">
            Statut
          </label>
          <select
            id="week-status"
            {...form.register('status')}
            className="h-12 rounded-xl border-[1.5px] border-[#c9cad6] bg-surface px-3"
          >
            <option value="DRAFT">Brouillon</option>
            <option value="PUBLISHED">Publié</option>
          </select>
        </div>
      </div>
      <TextField label="Titre" error={errors.title?.message} {...form.register('title')} />
      <TextField
        label="Objectif"
        error={errors.objective?.message}
        {...form.register('objective')}
      />

      <MarkdownField
        label="Leçon (Markdown, formules entre $…$)"
        showPreview={preview === 'lesson'}
        onTogglePreview={() => setPreview(preview === 'lesson' ? null : 'lesson')}
        value={lesson}
        field={
          <TextArea
            label="Leçon (Markdown, formules entre $…$)"
            rows={18}
            error={errors.lessonMarkdown?.message}
            {...form.register('lessonMarkdown')}
          />
        }
      />
      <MarkdownField
        label="TP guidé"
        showPreview={preview === 'lab'}
        onTogglePreview={() => setPreview(preview === 'lab' ? null : 'lab')}
        value={lab}
        field={
          <TextArea
            label="TP guidé"
            rows={8}
            error={errors.labMarkdown?.message}
            {...form.register('labMarkdown')}
          />
        }
      />

      <Button type="submit" loading={form.formState.isSubmitting} className="self-start">
        Enregistrer
      </Button>
    </form>
  );
}

function MarkdownField({
  label,
  field,
  value,
  showPreview,
  onTogglePreview,
}: {
  label: string;
  field: React.ReactNode;
  value: string;
  showPreview: boolean;
  onTogglePreview: () => void;
}) {
  return (
    <div className="flex flex-col gap-2">
      <div className={showPreview ? 'hidden' : ''}>{field}</div>
      {showPreview ? (
        <div className="flex flex-col gap-1.5">
          <p className="text-sm font-semibold">{label} — aperçu</p>
          <div className="rounded-xl border border-line p-4">
            <LessonRenderer markdown={value || '_Vide_'} />
          </div>
        </div>
      ) : null}
      <button
        type="button"
        onClick={onTogglePreview}
        className="min-h-10 self-start text-sm font-semibold text-accent"
      >
        {showPreview ? 'Revenir à l’édition' : 'Voir l’aperçu'}
      </button>
    </div>
  );
}

type ResourceValues = z.input<typeof resourceInputSchema>;

function ResourcesEditor({ week }: { week: WeekDetail }) {
  const invalidate = useInvalidateCurriculum();
  const [serverError, setServerError] = useState<string | null>(null);
  const form = useForm<ResourceValues, unknown, ResourceInput>({
    resolver: zodResolver(resourceInputSchema),
    defaultValues: { type: 'COURSE', language: 'fr' },
  });
  const remove = useMutation({ mutationFn: contentAdminApi.deleteResource, onSuccess: invalidate });

  const onSubmit = form.handleSubmit(async (values) => {
    setServerError(null);
    try {
      await contentAdminApi.addResource(week.id, values);
      form.reset({ type: values.type, language: values.language, title: '', url: '' });
      await invalidate();
    } catch (error) {
      setServerError(applyServerErrors(error, form.setError, ['title', 'url']));
    }
  });

  return (
    <section
      aria-labelledby="ressources"
      className="flex flex-col gap-4 rounded-2xl border border-line bg-surface p-5"
    >
      <h2 id="ressources" className="font-display text-xl font-semibold">
        Ressources
      </h2>
      {week.resources.length === 0 ? <p className="text-sm text-muted">Aucune ressource.</p> : null}
      <ul className="flex flex-col">
        {week.resources.map((r) => (
          <li
            key={r.id}
            className="flex flex-wrap items-center justify-between gap-2 border-b border-[#efefea] py-2 text-sm"
          >
            <a
              href={r.url}
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-accent"
            >
              {r.title}
            </a>
            <span className="text-muted">
              {r.type} · {r.language}
            </span>
            <button
              type="button"
              onClick={() => remove.mutate(r.id)}
              className="min-h-10 px-2 font-semibold text-danger"
            >
              Supprimer
            </button>
          </li>
        ))}
      </ul>
      <form onSubmit={onSubmit} noValidate className="flex flex-col gap-3">
        {serverError ? <Alert tone="error">{serverError}</Alert> : null}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <TextField
            label="Titre de la ressource"
            error={form.formState.errors.title?.message}
            {...form.register('title')}
          />
          <TextField
            label="Adresse (https://…)"
            type="url"
            error={form.formState.errors.url?.message}
            {...form.register('url')}
          />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="resource-type" className="text-sm font-semibold">
              Type
            </label>
            <select
              id="resource-type"
              {...form.register('type')}
              className="h-12 rounded-xl border-[1.5px] border-[#c9cad6] bg-surface px-3"
            >
              {RESOURCE_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>
          <TextField label="Langue (fr, en…)" {...form.register('language')} />
        </div>
        <Button
          type="submit"
          variant="secondary"
          loading={form.formState.isSubmitting}
          className="self-start"
        >
          Ajouter la ressource
        </Button>
      </form>
    </section>
  );
}

function ExercisesEditor({ week }: { week: WeekDetail }) {
  return (
    <section
      aria-labelledby="exercices"
      className="flex flex-col gap-4 rounded-2xl border border-line bg-surface p-5"
    >
      <h2 id="exercices" className="font-display text-xl font-semibold">
        Exercices corrigés
      </h2>
      {week.exercises.map((exercise, index) => (
        <ExerciseForm
          key={`${exercise.id}-${exercise.version}`}
          weekId={week.id}
          index={index}
          exercise={exercise}
        />
      ))}
      <ExerciseForm weekId={week.id} index={week.exercises.length} />
    </section>
  );
}

function ExerciseForm({
  weekId,
  index,
  exercise,
}: {
  weekId: string;
  index: number;
  exercise?: ExerciseDto;
}) {
  const invalidate = useInvalidateCurriculum();
  const [serverError, setServerError] = useState<string | null>(null);
  const form = useForm<ExerciseInput>({
    resolver: zodResolver(exerciseInputSchema),
    defaultValues: exercise ?? { statementMarkdown: '', solutionMarkdown: '' },
  });
  const remove = useMutation({
    mutationFn: () => contentAdminApi.deleteExercise(exercise!.id),
    onSuccess: invalidate,
  });

  const onSubmit = form.handleSubmit(async (values) => {
    setServerError(null);
    try {
      if (exercise) await contentAdminApi.updateExercise(exercise.id, values);
      else {
        await contentAdminApi.addExercise(weekId, values);
        form.reset({ statementMarkdown: '', solutionMarkdown: '' });
      }
      await invalidate();
    } catch (error) {
      setServerError(
        applyServerErrors(error, form.setError, ['statementMarkdown', 'solutionMarkdown']),
      );
    }
  });

  return (
    <form
      onSubmit={onSubmit}
      noValidate
      className="flex flex-col gap-3 rounded-xl border border-line p-4"
    >
      <h3 className="font-semibold">
        {exercise ? `Exercice ${index + 1} (version ${exercise.version})` : 'Nouvel exercice'}
      </h3>
      {serverError ? <Alert tone="error">{serverError}</Alert> : null}
      <TextArea
        label="Énoncé"
        rows={4}
        error={form.formState.errors.statementMarkdown?.message}
        {...form.register('statementMarkdown')}
      />
      <TextArea
        label="Correction"
        rows={4}
        error={form.formState.errors.solutionMarkdown?.message}
        {...form.register('solutionMarkdown')}
      />
      <div className="flex gap-3">
        <Button type="submit" variant="secondary" loading={form.formState.isSubmitting}>
          {exercise ? 'Enregistrer' : 'Ajouter l’exercice'}
        </Button>
        {exercise ? (
          <button
            type="button"
            onClick={() => remove.mutate()}
            className="min-h-12 px-3 text-sm font-semibold text-danger"
          >
            Supprimer
          </button>
        ) : null}
      </div>
    </form>
  );
}

function DeleteWeek({ week }: { week: WeekDetail }) {
  const [confirming, setConfirming] = useState(false);
  const invalidate = useInvalidateCurriculum();
  const navigate = useNavigate();
  const remove = useMutation({
    mutationFn: () => contentAdminApi.deleteWeek(week.id),
    onSuccess: async () => {
      await invalidate();
      navigate('/admin/contenu');
    },
  });

  return (
    <section
      aria-labelledby="zone-suppression"
      className="flex flex-col gap-3 rounded-2xl border border-danger/40 p-5"
    >
      <h2 id="zone-suppression" className="font-display text-lg font-semibold text-danger">
        Supprimer la semaine
      </h2>
      <p className="text-sm text-muted">
        La leçon, le TP, les ressources, les exercices et le quiz seront définitivement supprimés,
        avec les tentatives et l’avancement des apprenants sur cette semaine.
      </p>
      {remove.error ? <Alert tone="error">{remove.error.message}</Alert> : null}
      {confirming ? (
        <div className="flex gap-3">
          <button
            type="button"
            onClick={() => remove.mutate()}
            className="min-h-12 rounded-xl bg-danger px-5 text-sm font-semibold text-white"
          >
            Confirmer la suppression
          </button>
          <Button variant="secondary" onClick={() => setConfirming(false)}>
            Annuler
          </Button>
        </div>
      ) : (
        <Button variant="secondary" className="self-start" onClick={() => setConfirming(true)}>
          Supprimer cette semaine
        </Button>
      )}
    </section>
  );
}
