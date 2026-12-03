import { zodResolver } from '@hookform/resolvers/zod';
import {
  exerciseInputSchema,
  lessonInputSchema,
  resourceInputSchema,
  RESOURCE_TYPES,
  weekUpdateSchema,
  type ExerciseDto,
  type ExerciseFormInput,
  type ExerciseInput,
  type LessonDto,
  type LessonFormInput,
  type LessonInput,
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

/** Édition d'une semaine : informations, TP, cours, exercices, ressources, quiz (ADM-01, ADM-02). */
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
      <LessonsEditor week={week} />
      <ExercisesEditor week={week} />
      <ResourcesEditor week={week} />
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
  const [preview, setPreview] = useState<'lab' | null>(null);
  const form = useForm<WeekFormValues, unknown, WeekUpdateInput>({
    resolver: zodResolver(weekUpdateSchema),
    defaultValues: {
      number: week.number,
      title: week.title,
      objective: week.objective,
      estimatedHours: week.estimatedHours,
      labMarkdown: week.labMarkdown,
      status: week.status,
    },
  });
  const { errors, dirtyFields } = form.formState;
  const lab = form.watch('labMarkdown') ?? '';

  const onSubmit = form.handleSubmit(async (values) => {
    setMessage(null);
    // Seuls les champs modifiés sont envoyés (une modification du TP crée une version).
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

/** Cours de la semaine (Cours 1, Cours 2…) : ajout, modification, ordre, suppression. */
function LessonsEditor({ week }: { week: WeekDetail }) {
  const invalidate = useInvalidateCurriculum();
  const reorder = useMutation({
    mutationFn: (ids: string[]) => contentAdminApi.reorderLessons(week.id, ids),
    onSuccess: invalidate,
  });
  const move = (index: number, delta: number) => {
    const ids = week.lessons.map((l) => l.id);
    const [id] = ids.splice(index, 1);
    ids.splice(index + delta, 0, id!);
    reorder.mutate(ids);
  };

  return (
    <section
      aria-labelledby="cours"
      className="flex flex-col gap-4 rounded-2xl border border-line bg-surface p-5"
    >
      <div>
        <h2 id="cours" className="font-display text-xl font-semibold">
          Cours
        </h2>
        <p className="mt-1 text-sm text-muted">
          Chaque cours traite une notion, dans l’ordre conseillé. L’apprenant marque chacun comme
          terminé ; la semaine se termine quand tous le sont, avec le TP et le quiz.
        </p>
      </div>
      {reorder.error ? <Alert tone="error">{reorder.error.message}</Alert> : null}
      {week.lessons.map((lesson, index) => (
        <LessonForm
          key={`${lesson.id}-${lesson.version}`}
          weekId={week.id}
          lesson={lesson}
          exerciseCount={week.exercises.filter((e) => e.lessonId === lesson.id).length}
          moveUp={index > 0 ? () => move(index, -1) : undefined}
          moveDown={index < week.lessons.length - 1 ? () => move(index, 1) : undefined}
          moving={reorder.isPending}
        />
      ))}
      <LessonForm key={`nouveau-${week.lessons.length}`} weekId={week.id} />
    </section>
  );
}

function LessonForm({
  weekId,
  lesson,
  exerciseCount = 0,
  moveUp,
  moveDown,
  moving = false,
}: {
  weekId: string;
  lesson?: LessonDto;
  exerciseCount?: number;
  moveUp?: () => void;
  moveDown?: () => void;
  moving?: boolean;
}) {
  const invalidate = useInvalidateCurriculum();
  const [open, setOpen] = useState(!lesson);
  const [preview, setPreview] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const form = useForm<LessonFormInput, unknown, LessonInput>({
    resolver: zodResolver(lessonInputSchema),
    defaultValues: {
      title: lesson?.title ?? '',
      estimatedMinutes: lesson?.estimatedMinutes ?? null,
      contentMarkdown: lesson?.contentMarkdown ?? '',
    },
  });
  const content = form.watch('contentMarkdown') ?? '';
  const remove = useMutation({
    mutationFn: () => contentAdminApi.deleteLesson(lesson!.id),
    onSuccess: invalidate,
  });
  const { errors } = form.formState;

  const onSubmit = form.handleSubmit(async (values) => {
    setServerError(null);
    try {
      if (lesson) await contentAdminApi.updateLesson(lesson.id, values);
      else await contentAdminApi.addLesson(weekId, values);
      await invalidate();
    } catch (error) {
      setServerError(
        applyServerErrors(error, form.setError, ['title', 'estimatedMinutes', 'contentMarkdown']),
      );
    }
  });

  if (lesson && !open) {
    return (
      <div className="flex flex-wrap items-center gap-3 rounded-xl border border-line p-4">
        <span className="min-w-0 flex-1">
          <span className="block text-xs font-semibold tracking-wide text-muted">
            COURS {lesson.position}
            {lesson.estimatedMinutes ? ` · ${lesson.estimatedMinutes} min` : ''} · version{' '}
            {lesson.version} · {exerciseCount} exercice{exerciseCount > 1 ? 's' : ''}
          </span>
          <span className="block font-semibold">{lesson.title}</span>
        </span>
        <span className="flex gap-1">
          <Button
            variant="secondary"
            className="min-h-10 px-3 text-sm"
            disabled={!moveUp || moving}
            onClick={moveUp}
            aria-label={`Monter le cours ${lesson.position}`}
          >
            ↑
          </Button>
          <Button
            variant="secondary"
            className="min-h-10 px-3 text-sm"
            disabled={!moveDown || moving}
            onClick={moveDown}
            aria-label={`Descendre le cours ${lesson.position}`}
          >
            ↓
          </Button>
          <Button
            variant="secondary"
            className="min-h-10 px-3 text-sm"
            onClick={() => setOpen(true)}
            aria-label={`Modifier le cours ${lesson.position}`}
          >
            Modifier
          </Button>
        </span>
      </div>
    );
  }

  return (
    <form
      onSubmit={onSubmit}
      noValidate
      className="flex flex-col gap-3 rounded-xl border border-line p-4"
    >
      <h3 className="font-semibold">
        {lesson ? `Cours ${lesson.position} (version ${lesson.version})` : 'Nouveau cours'}
      </h3>
      {serverError ? <Alert tone="error">{serverError}</Alert> : null}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-[1fr_10rem]">
        <TextField
          label="Titre du cours"
          error={errors.title?.message}
          {...form.register('title')}
        />
        <TextField
          label="Durée (minutes)"
          type="number"
          error={errors.estimatedMinutes?.message}
          {...form.register('estimatedMinutes', {
            setValueAs: (v) => (v === '' || v === null ? null : Number(v)),
          })}
        />
      </div>
      <MarkdownField
        label="Contenu (Markdown, formules entre $…$)"
        showPreview={preview}
        onTogglePreview={() => setPreview(!preview)}
        value={content}
        field={
          <TextArea
            label="Contenu (Markdown, formules entre $…$)"
            rows={16}
            error={errors.contentMarkdown?.message}
            {...form.register('contentMarkdown')}
          />
        }
      />
      <div className="flex flex-wrap gap-3">
        <Button type="submit" variant="secondary" loading={form.formState.isSubmitting}>
          {lesson ? 'Enregistrer le cours' : 'Ajouter le cours'}
        </Button>
        {lesson ? (
          <>
            <Button type="button" variant="secondary" onClick={() => setOpen(false)}>
              Fermer
            </Button>
            <button
              type="button"
              onClick={() => remove.mutate()}
              className="min-h-12 px-3 text-sm font-semibold text-danger"
            >
              Supprimer le cours
            </button>
          </>
        ) : null}
      </div>
      {lesson && exerciseCount > 0 ? (
        <p className="text-sm text-muted">
          Supprimer ce cours garde ses exercices, qui deviennent des exercices de la semaine.
        </p>
      ) : null}
      {remove.error ? <Alert tone="error">{remove.error.message}</Alert> : null}
    </form>
  );
}

function ExercisesEditor({ week }: { week: WeekDetail }) {
  return (
    <section
      aria-labelledby="exercices"
      className="flex flex-col gap-4 rounded-2xl border border-line bg-surface p-5"
    >
      <div>
        <h2 id="exercices" className="font-display text-xl font-semibold">
          Exercices corrigés
        </h2>
        <p className="mt-1 text-sm text-muted">
          Un exercice rattaché à un cours s’affiche à la fin de ce cours ; sans cours, il reste dans
          l’onglet « Exercices corrigés » de la semaine.
        </p>
      </div>
      {week.exercises.map((exercise, index) => (
        <ExerciseForm
          key={`${exercise.id}-${exercise.version}`}
          week={week}
          index={index}
          exercise={exercise}
        />
      ))}
      <ExerciseForm
        key={`nouveau-${week.exercises.length}`}
        week={week}
        index={week.exercises.length}
      />
    </section>
  );
}

function ExerciseForm({
  week,
  index,
  exercise,
}: {
  week: WeekDetail;
  index: number;
  exercise?: ExerciseDto;
}) {
  const weekId = week.id;
  const invalidate = useInvalidateCurriculum();
  const [serverError, setServerError] = useState<string | null>(null);
  const form = useForm<ExerciseFormInput, unknown, ExerciseInput>({
    resolver: zodResolver(exerciseInputSchema),
    defaultValues: exercise
      ? {
          statementMarkdown: exercise.statementMarkdown,
          solutionMarkdown: exercise.solutionMarkdown,
          lessonId: exercise.lessonId,
        }
      : { statementMarkdown: '', solutionMarkdown: '', lessonId: week.lessons.at(-1)?.id ?? null },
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
        form.reset({ statementMarkdown: '', solutionMarkdown: '', lessonId: values.lessonId });
      }
      await invalidate();
    } catch (error) {
      setServerError(
        applyServerErrors(error, form.setError, [
          'statementMarkdown',
          'solutionMarkdown',
          'lessonId',
        ]),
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
      <div className="flex flex-col gap-1.5">
        <label
          htmlFor={`exercice-cours-${exercise?.id ?? 'nouveau'}`}
          className="text-sm font-semibold"
        >
          S’affiche après
        </label>
        <select
          id={`exercice-cours-${exercise?.id ?? 'nouveau'}`}
          {...form.register('lessonId', { setValueAs: (v) => (v === '' ? null : v) })}
          className="h-12 rounded-xl border-[1.5px] border-[#c9cad6] bg-surface px-3"
        >
          {week.lessons.map((l) => (
            <option key={l.id} value={l.id}>
              Cours {l.position} · {l.title}
            </option>
          ))}
          <option value="">Aucun cours (exercice de la semaine)</option>
        </select>
        {form.formState.errors.lessonId ? (
          <p className="text-sm text-danger">{form.formState.errors.lessonId.message}</p>
        ) : null}
      </div>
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
        Les cours, le TP, les ressources, les exercices et le quiz seront définitivement supprimés,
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
