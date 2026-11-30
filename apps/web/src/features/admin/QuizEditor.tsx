import {
  DIFFICULTIES,
  QUESTION_TYPES,
  QUESTION_TYPE_LABELS,
  questionInputSchema,
  type AdminQuestion,
  type AdminQuiz,
  type Difficulty,
  type QuestionInput,
  type QuestionType,
  type WeekDetail,
} from '@mia/shared';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { type FormEvent, useId, useState } from 'react';
import { LessonRenderer } from '../../components/LessonRenderer';
import { Alert, Button, TextArea, TextField } from '../../components/ui';
import { quizAdminApi } from '../../services/learning-api';

const DIFFICULTY_LABELS: Record<Difficulty, string> = {
  EASY: 'Facile',
  MEDIUM: 'Moyen',
  HARD: 'Difficile',
};

const adminQuizKey = (weekId: string) => ['admin', 'quiz', weekId] as const;

/** Rafraîchit le quiz édité, puis tout ce qui en dépend côté apprenant (onglet Quiz, avancement). */
function useApplyQuiz(weekId: string) {
  const queryClient = useQueryClient();
  return async (quiz: AdminQuiz) => {
    queryClient.setQueryData(adminQuizKey(weekId), quiz);
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ['quiz'] }),
      queryClient.invalidateQueries({ queryKey: ['curriculum'] }),
    ]);
  };
}

/** Quiz de la semaine (ADM-02) : seuil, publication, et questions des quatre types. */
export function QuizEditor({ week }: { week: WeekDetail }) {
  const {
    data: quiz,
    isPending,
    error,
  } = useQuery({
    queryKey: adminQuizKey(week.id),
    queryFn: () => quizAdminApi.get(week.id),
  });
  const [adding, setAdding] = useState(false);

  return (
    <section
      aria-labelledby="quiz"
      className="flex flex-col gap-4 rounded-2xl border border-line bg-surface p-5"
    >
      <div>
        <h2 id="quiz" className="font-display text-xl font-semibold">
          Quiz de la semaine
        </h2>
        <p className="mt-1 text-sm text-muted">
          Modifier une question crée une nouvelle version : les tentatives déjà corrigées gardent
          leur score.
        </p>
      </div>
      {isPending ? <p className="text-muted">Chargement…</p> : null}
      {error ? <Alert tone="error">{error.message}</Alert> : null}
      {quiz ? (
        <>
          {quiz.assessmentId ? (
            <QuizSettings
              key={`${quiz.passThreshold}-${quiz.status}`}
              weekId={week.id}
              quiz={quiz}
            />
          ) : (
            <p className="text-sm text-muted">
              Pas encore de quiz : il est créé, publié, avec la première question.
            </p>
          )}
          <ol className="flex flex-col gap-3">
            {quiz.questions.map((question, index) => (
              <QuestionItem
                key={`${question.id}-${question.version}`}
                weekId={week.id}
                index={index}
                question={question}
              />
            ))}
          </ol>
          {adding ? (
            <QuestionForm weekId={week.id} onDone={() => setAdding(false)} />
          ) : (
            <Button variant="secondary" className="self-start" onClick={() => setAdding(true)}>
              Ajouter une question
            </Button>
          )}
        </>
      ) : null}
    </section>
  );
}

function QuizSettings({ weekId, quiz }: { weekId: string; quiz: AdminQuiz }) {
  const apply = useApplyQuiz(weekId);
  const [threshold, setThreshold] = useState(String(quiz.passThreshold));
  const [status, setStatus] = useState(quiz.status);
  const statusId = useId();
  const save = useMutation({
    mutationFn: () =>
      quizAdminApi.updateSettings(weekId, { passThreshold: Number(threshold), status }),
    onSuccess: apply,
  });
  const value = Number(threshold);
  const invalid = !Number.isInteger(value) || value < 1 || value > 100;

  return (
    <form
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        if (!invalid) save.mutate();
      }}
      className="flex flex-wrap items-end gap-4 rounded-xl bg-paper p-4"
    >
      <div className="w-40">
        <TextField
          label="Seuil de réussite (%)"
          inputMode="numeric"
          value={threshold}
          onChange={(event) => setThreshold(event.target.value)}
          error={invalid ? 'Entre 1 et 100.' : undefined}
        />
      </div>
      <div className="flex flex-col gap-1.5">
        <label htmlFor={statusId} className="text-sm font-semibold">
          Statut
        </label>
        <select
          id={statusId}
          value={status}
          onChange={(event) => setStatus(event.target.value as AdminQuiz['status'])}
          className="h-12 rounded-xl border-[1.5px] border-[#c9cad6] bg-surface px-3 text-[15px]"
        >
          <option value="PUBLISHED">Publié</option>
          <option value="DRAFT">Brouillon (caché aux apprenants)</option>
        </select>
      </div>
      <Button type="submit" variant="secondary" loading={save.isPending}>
        Enregistrer
      </Button>
      {save.error ? <Alert tone="error">{save.error.message}</Alert> : null}
    </form>
  );
}

function QuestionItem({
  weekId,
  index,
  question,
}: {
  weekId: string;
  index: number;
  question: AdminQuestion;
}) {
  const apply = useApplyQuiz(weekId);
  const [editing, setEditing] = useState(false);
  const remove = useMutation({
    mutationFn: () => quizAdminApi.removeQuestion(question.id),
    onSuccess: apply,
  });

  if (editing) {
    return (
      <li>
        <QuestionForm
          weekId={weekId}
          question={question}
          title={`Question ${index + 1}`}
          onDone={() => setEditing(false)}
        />
      </li>
    );
  }
  return (
    <li className="flex flex-col gap-2 rounded-xl border border-line p-4">
      <p className="text-[13px] text-muted">
        Question {index + 1} · {QUESTION_TYPE_LABELS[question.type]} · {question.theme} ·{' '}
        {DIFFICULTY_LABELS[question.difficulty]} · version {question.version}
      </p>
      <LessonRenderer markdown={question.prompt} className="prose-p:my-1" />
      <p className="text-sm">
        <span className="font-semibold">Réponse : </span>
        {describeAnswer(question)}
      </p>
      {remove.error ? <Alert tone="error">{remove.error.message}</Alert> : null}
      <div className="flex gap-3">
        <Button variant="secondary" onClick={() => setEditing(true)}>
          Modifier
        </Button>
        <button
          type="button"
          onClick={() => remove.mutate()}
          disabled={remove.isPending}
          className="min-h-12 px-3 text-sm font-semibold text-danger"
        >
          Retirer
        </button>
      </div>
    </li>
  );
}

function describeAnswer(q: QuestionInput): string {
  switch (q.type) {
    case 'SINGLE_CHOICE':
      return q.choices.find((c) => c.id === q.correctAnswer)?.text ?? '?';
    case 'MULTIPLE_CHOICE':
      return q.choices
        .filter((c) => q.correctAnswer.includes(c.id))
        .map((c) => c.text)
        .join(' ; ');
    case 'TRUE_FALSE':
      return q.correctAnswer ? 'Vrai' : 'Faux';
    case 'NUMERIC':
      return `${q.correctAnswer.toLocaleString('fr-FR')}${q.tolerance ? ` (± ${q.tolerance.toLocaleString('fr-FR')})` : ''}`;
  }
}

// ---------- Formulaire d'une question ----------

interface DraftChoice {
  id: string;
  text: string;
  correct: boolean;
}

interface Draft {
  type: QuestionType;
  theme: string;
  difficulty: Difficulty;
  prompt: string;
  explanation: string;
  choices: DraftChoice[];
  trueFalse: boolean;
  numeric: string;
  tolerance: string;
}

const emptyDraft = (): Draft => ({
  type: 'SINGLE_CHOICE',
  theme: '',
  difficulty: 'MEDIUM',
  prompt: '',
  explanation: '',
  choices: [
    { id: 'a', text: '', correct: true },
    { id: 'b', text: '', correct: false },
  ],
  trueFalse: true,
  numeric: '',
  tolerance: '',
});

function toDraft(q: AdminQuestion): Draft {
  const draft = { ...emptyDraft(), type: q.type, theme: q.theme, difficulty: q.difficulty };
  draft.prompt = q.prompt;
  draft.explanation = q.explanation;
  if (q.type === 'SINGLE_CHOICE' || q.type === 'MULTIPLE_CHOICE') {
    const right = Array.isArray(q.correctAnswer) ? q.correctAnswer : [q.correctAnswer];
    draft.choices = q.choices.map((c) => ({ ...c, correct: right.includes(c.id) }));
  }
  if (q.type === 'TRUE_FALSE') draft.trueFalse = q.correctAnswer;
  if (q.type === 'NUMERIC') {
    draft.numeric = String(q.correctAnswer).replace('.', ',');
    draft.tolerance = q.tolerance ? String(q.tolerance).replace('.', ',') : '';
  }
  return draft;
}

const toNumber = (raw: string) => (raw.trim() === '' ? NaN : Number(raw.trim().replace(',', '.')));

/** Brouillon → données envoyées à l'API ; la validation reprend exactement le schéma de l'API. */
function fromDraft(d: Draft): unknown {
  const base = {
    type: d.type,
    theme: d.theme,
    difficulty: d.difficulty,
    prompt: d.prompt,
    explanation: d.explanation,
  };
  const choices = d.choices.map(({ id, text }) => ({ id, text }));
  const right = d.choices.filter((c) => c.correct).map((c) => c.id);
  switch (d.type) {
    case 'SINGLE_CHOICE':
      return { ...base, choices, correctAnswer: right[0] ?? '' };
    case 'MULTIPLE_CHOICE':
      return { ...base, choices, correctAnswer: right };
    case 'TRUE_FALSE':
      return { ...base, correctAnswer: d.trueFalse };
    case 'NUMERIC':
      return {
        ...base,
        correctAnswer: toNumber(d.numeric),
        tolerance: d.tolerance.trim() ? toNumber(d.tolerance) : 0,
      };
  }
}

const nextChoiceId = (choices: DraftChoice[]) =>
  'abcdefgh'.split('').find((letter) => !choices.some((c) => c.id === letter)) ?? 'z';

function QuestionForm({
  weekId,
  question,
  title = 'Nouvelle question',
  onDone,
}: {
  weekId: string;
  question?: AdminQuestion;
  title?: string;
  onDone: () => void;
}) {
  const apply = useApplyQuiz(weekId);
  const [draft, setDraft] = useState<Draft>(() => (question ? toDraft(question) : emptyDraft()));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const typeId = useId();
  const difficultyId = useId();
  const save = useMutation({
    mutationFn: (input: QuestionInput) =>
      question
        ? quizAdminApi.updateQuestion(question.id, input)
        : quizAdminApi.addQuestion(weekId, input),
    onSuccess: async (quiz) => {
      await apply(quiz);
      onDone();
    },
  });

  const set = <K extends keyof Draft>(key: K, value: Draft[K]) =>
    setDraft((current) => ({ ...current, [key]: value }));
  const setChoice = (id: string, change: Partial<DraftChoice>) =>
    setDraft((current) => ({
      ...current,
      choices: current.choices.map((c) => {
        if (c.id === id) return { ...c, ...change };
        // Choix unique : cocher une réponse décoche les autres.
        if (change.correct && current.type === 'SINGLE_CHOICE') return { ...c, correct: false };
        return c;
      }),
    }));

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const parsed = questionInputSchema.safeParse(fromDraft(draft));
    if (!parsed.success) {
      const next: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] ?? 'form');
        next[key] ??= issue.message;
      }
      setErrors(next);
      return;
    }
    setErrors({});
    save.mutate(parsed.data);
  };

  const hasChoices = draft.type === 'SINGLE_CHOICE' || draft.type === 'MULTIPLE_CHOICE';
  const selectClass = 'h-12 rounded-xl border-[1.5px] border-[#c9cad6] bg-surface px-3 text-[15px]';

  return (
    <form
      noValidate
      onSubmit={submit}
      aria-label={title}
      className="flex flex-col gap-4 rounded-xl border-2 border-accent/40 p-4"
    >
      <h3 className="font-semibold">{title}</h3>
      <div className="flex flex-wrap gap-4">
        <div className="flex flex-col gap-1.5">
          <label htmlFor={typeId} className="text-sm font-semibold">
            Type
          </label>
          <select
            id={typeId}
            value={draft.type}
            onChange={(event) => set('type', event.target.value as QuestionType)}
            className={selectClass}
          >
            {QUESTION_TYPES.map((type) => (
              <option key={type} value={type}>
                {QUESTION_TYPE_LABELS[type]}
              </option>
            ))}
          </select>
        </div>
        <div className="min-w-52 flex-1">
          <TextField
            label="Thème"
            value={draft.theme}
            onChange={(event) => set('theme', event.target.value)}
            error={errors.theme}
            hint="Sert au suivi des points faibles."
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor={difficultyId} className="text-sm font-semibold">
            Difficulté
          </label>
          <select
            id={difficultyId}
            value={draft.difficulty}
            onChange={(event) => set('difficulty', event.target.value as Difficulty)}
            className={selectClass}
          >
            {DIFFICULTIES.map((d) => (
              <option key={d} value={d}>
                {DIFFICULTY_LABELS[d]}
              </option>
            ))}
          </select>
        </div>
      </div>

      <TextArea
        label="Énoncé (Markdown et LaTeX)"
        rows={3}
        value={draft.prompt}
        onChange={(event) => set('prompt', event.target.value)}
        error={errors.prompt}
      />

      {hasChoices ? (
        <fieldset className="flex flex-col gap-2">
          <legend className="mb-1 text-sm font-semibold">
            Choix — cochez{' '}
            {draft.type === 'SINGLE_CHOICE' ? 'la bonne réponse' : 'les bonnes réponses'}
          </legend>
          {draft.choices.map((choice) => (
            <div key={choice.id} className="flex items-center gap-2">
              <input
                type={draft.type === 'SINGLE_CHOICE' ? 'radio' : 'checkbox'}
                name={`bonne-reponse-${question?.id ?? 'nouvelle'}`}
                aria-label={`Choix ${choice.id.toUpperCase()} correct`}
                checked={choice.correct}
                onChange={(event) => setChoice(choice.id, { correct: event.target.checked })}
                className="size-5 accent-accent"
              />
              <input
                aria-label={`Texte du choix ${choice.id.toUpperCase()}`}
                value={choice.text}
                onChange={(event) => setChoice(choice.id, { text: event.target.value })}
                className="h-11 min-w-0 flex-1 rounded-lg border-[1.5px] border-[#c9cad6] bg-surface px-3 text-[15px]"
              />
              <button
                type="button"
                disabled={draft.choices.length <= 2}
                onClick={() =>
                  set(
                    'choices',
                    draft.choices.filter((c) => c.id !== choice.id),
                  )
                }
                className="min-h-11 px-2 text-sm font-semibold text-danger disabled:text-muted"
              >
                Retirer
              </button>
            </div>
          ))}
          {draft.choices.length < 8 ? (
            <button
              type="button"
              onClick={() =>
                set('choices', [
                  ...draft.choices,
                  { id: nextChoiceId(draft.choices), text: '', correct: false },
                ])
              }
              className="min-h-11 self-start text-sm font-semibold text-accent"
            >
              + Ajouter un choix
            </button>
          ) : null}
          {errors.choices || errors.correctAnswer ? (
            <p className="text-sm text-danger">{errors.choices ?? errors.correctAnswer}</p>
          ) : null}
        </fieldset>
      ) : null}

      {draft.type === 'TRUE_FALSE' ? (
        <fieldset className="flex gap-6">
          <legend className="mb-1 text-sm font-semibold">Bonne réponse</legend>
          {[true, false].map((value) => (
            <label key={String(value)} className="flex min-h-11 items-center gap-2">
              <input
                type="radio"
                name={`vrai-faux-${question?.id ?? 'nouvelle'}`}
                checked={draft.trueFalse === value}
                onChange={() => set('trueFalse', value)}
                className="size-5 accent-accent"
              />
              {value ? 'Vrai' : 'Faux'}
            </label>
          ))}
        </fieldset>
      ) : null}

      {draft.type === 'NUMERIC' ? (
        <div className="flex flex-wrap gap-4">
          <div className="w-48">
            <TextField
              label="Bonne réponse"
              inputMode="decimal"
              value={draft.numeric}
              onChange={(event) => set('numeric', event.target.value)}
              error={errors.correctAnswer ? 'Saisissez un nombre.' : undefined}
            />
          </div>
          <div className="w-48">
            <TextField
              label="Tolérance (facultatif)"
              inputMode="decimal"
              value={draft.tolerance}
              onChange={(event) => set('tolerance', event.target.value)}
              error={errors.tolerance ? 'Nombre positif attendu.' : undefined}
              hint="Écart accepté, par exemple 0,01."
            />
          </div>
        </div>
      ) : null}

      <TextArea
        label="Explication (affichée après la correction)"
        rows={3}
        value={draft.explanation}
        onChange={(event) => set('explanation', event.target.value)}
        error={errors.explanation}
      />

      {save.error ? <Alert tone="error">{save.error.message}</Alert> : null}
      <div className="flex gap-3">
        <Button type="submit" loading={save.isPending}>
          {question ? 'Enregistrer la question' : 'Ajouter la question'}
        </Button>
        <Button type="button" variant="secondary" onClick={onDone}>
          Annuler
        </Button>
      </div>
    </form>
  );
}
