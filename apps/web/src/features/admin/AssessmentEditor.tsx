import {
  DIFFICULTIES,
  QUESTION_TYPES,
  QUESTION_TYPE_LABELS,
  questionInputSchema,
  type AdminAssessment,
  type AdminQuestion,
  type AssessmentType,
  type Difficulty,
  type DrawRule,
  type QuestionInput,
  type QuestionType,
  type WeekDetail,
} from '@mia/shared';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { type FormEvent, useId, useState } from 'react';
import { LessonRenderer } from '../../components/LessonRenderer';
import { Alert, Button, TextArea, TextField } from '../../components/ui';
import { evaluationAdminApi, type EvaluationTarget } from '../../services/learning-api';

const DIFFICULTY_LABELS: Record<Difficulty, string> = {
  EASY: 'Facile',
  MEDIUM: 'Moyen',
  HARD: 'Difficile',
};

const assessmentKey = (target: EvaluationTarget) => ['admin', 'assessment', target] as const;

/** Rafraîchit l'évaluation éditée, puis tout ce qui en dépend côté apprenant (parcours, avancement). */
function useApplyAssessment(target: EvaluationTarget) {
  const queryClient = useQueryClient();
  return async (assessment: AdminAssessment) => {
    queryClient.setQueryData(assessmentKey(target), assessment);
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ['quiz'] }),
      queryClient.invalidateQueries({ queryKey: ['curriculum'] }),
    ]);
  };
}

const INTRO: Record<AssessmentType, string> = {
  QUIZ: 'Créé et publié avec la première question ; visible des apprenants quand la semaine est publiée.',
  DIAGNOSTIC:
    'Il ne se passe qu’une fois : il reste en brouillon tant que vous ne le publiez pas. Le thème de chaque question est son domaine.',
  EXAM: 'Questions tirées au hasard dans la banque, selon la répartition par thème. Publication possible seulement si la banque suffit.',
};

/** Quiz de la semaine (ADM-02). */
export function QuizEditor({ week }: { week: WeekDetail }) {
  return (
    <AssessmentEditor
      target={{ kind: 'WEEK_QUIZ', weekId: week.id }}
      heading="Quiz de la semaine"
    />
  );
}

/** Édition d'une évaluation : réglages propres à son type, puis questions des quatre types. */
export function AssessmentEditor({
  target,
  heading,
}: {
  target: EvaluationTarget;
  heading: string;
}) {
  const {
    data: assessment,
    isPending,
    error,
  } = useQuery({
    queryKey: assessmentKey(target),
    queryFn: () => evaluationAdminApi.get(target),
  });
  const [adding, setAdding] = useState(false);
  const headingId = useId();

  return (
    <section
      aria-labelledby={headingId}
      className="flex flex-col gap-4 rounded-2xl border border-line bg-surface p-5"
    >
      <div>
        <h2 id={headingId} className="font-display text-xl font-semibold">
          {heading}
        </h2>
        <p className="mt-1 text-sm text-muted">
          {assessment ? `${INTRO[assessment.type]} ` : ''}Modifier une question crée une nouvelle
          version : les tentatives déjà corrigées gardent leur score.
        </p>
      </div>
      {isPending ? <p className="text-muted">Chargement…</p> : null}
      {error ? <Alert tone="error">{error.message}</Alert> : null}
      {assessment ? (
        <>
          <AssessmentSettings
            key={JSON.stringify([
              assessment.passThreshold,
              assessment.status,
              assessment.durationMinutes,
              assessment.retryDelayHours,
              assessment.drawRules,
            ])}
            target={target}
            assessment={assessment}
          />
          {assessment.type === 'EXAM' ? <ThemeTable assessment={assessment} /> : null}
          <ol className="flex flex-col gap-3">
            {assessment.questions.map((question, index) => (
              <QuestionItem
                key={`${question.id}-${question.version}`}
                target={target}
                type={assessment.type}
                index={index}
                question={question}
              />
            ))}
          </ol>
          {adding ? (
            <QuestionForm target={target} type={assessment.type} onDone={() => setAdding(false)} />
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

const selectClass = 'h-12 rounded-xl border-[1.5px] border-[#c9cad6] bg-surface px-3 text-[15px]';

const intIn = (raw: string, min: number, max: number) => {
  const value = Number(raw);
  return Number.isInteger(value) && value >= min && value <= max ? value : null;
};

function AssessmentSettings({
  target,
  assessment,
}: {
  target: EvaluationTarget;
  assessment: AdminAssessment;
}) {
  const apply = useApplyAssessment(target);
  const exam = assessment.type === 'EXAM';
  const [threshold, setThreshold] = useState(String(assessment.passThreshold));
  const [duration, setDuration] = useState(String(assessment.durationMinutes ?? 60));
  const [delay, setDelay] = useState(String(assessment.retryDelayHours ?? 48));
  const [rules, setRules] = useState<{ theme: string; count: string }[]>(
    (assessment.drawRules ?? []).map((r) => ({ theme: r.theme, count: String(r.count) })),
  );
  const [status, setStatus] = useState(assessment.status);
  const statusId = useId();

  const values = {
    threshold: intIn(threshold, 1, 100),
    duration: intIn(duration, 5, 600),
    delay: intIn(delay, 0, 720),
    rules: rules.map((r) => ({ theme: r.theme.trim(), count: intIn(r.count, 1, 100) })),
  };
  const rulesInvalid = values.rules.some((r) => r.theme.length < 2 || r.count === null);
  const invalid =
    (assessment.type !== 'DIAGNOSTIC' && values.threshold === null) ||
    (exam && (values.duration === null || values.delay === null || rulesInvalid));

  const save = useMutation({
    mutationFn: () =>
      evaluationAdminApi.updateSettings(target, {
        status,
        ...(assessment.type !== 'DIAGNOSTIC' ? { passThreshold: values.threshold! } : {}),
        ...(exam
          ? {
              durationMinutes: values.duration!,
              retryDelayHours: values.delay!,
              drawRules: values.rules as DrawRule[],
            }
          : {}),
      }),
    onSuccess: apply,
  });
  const themes = assessment.themes.map((t) => t.theme);
  const drawn = values.rules.reduce((n, r) => n + (r.count ?? 0), 0);

  return (
    <form
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        if (!invalid) save.mutate();
      }}
      className="flex flex-col gap-4 rounded-xl bg-paper p-4"
    >
      <div className="flex flex-wrap items-end gap-4">
        {assessment.type !== 'DIAGNOSTIC' ? (
          <div className="w-40">
            <TextField
              label="Seuil de réussite (%)"
              inputMode="numeric"
              value={threshold}
              onChange={(event) => setThreshold(event.target.value)}
              error={values.threshold === null ? 'Entre 1 et 100.' : undefined}
            />
          </div>
        ) : null}
        {exam ? (
          <>
            <div className="w-36">
              <TextField
                label="Durée (min)"
                inputMode="numeric"
                value={duration}
                onChange={(event) => setDuration(event.target.value)}
                error={values.duration === null ? 'Entre 5 et 600.' : undefined}
              />
            </div>
            <div className="w-48">
              <TextField
                label="Délai avant de retenter (h)"
                inputMode="numeric"
                value={delay}
                onChange={(event) => setDelay(event.target.value)}
                error={values.delay === null ? 'Entre 0 et 720.' : undefined}
              />
            </div>
          </>
        ) : null}
        <div className="flex flex-col gap-1.5">
          <label htmlFor={statusId} className="text-sm font-semibold">
            Statut
          </label>
          <select
            id={statusId}
            value={status}
            onChange={(event) => setStatus(event.target.value as AdminAssessment['status'])}
            className={selectClass}
          >
            <option value="PUBLISHED">Publié</option>
            <option value="DRAFT">Brouillon (caché aux apprenants)</option>
          </select>
        </div>
      </div>

      {exam ? (
        <fieldset className="flex flex-col gap-2">
          <legend className="mb-1 text-sm font-semibold">
            Répartition par thème · {drawn} question{drawn > 1 ? 's' : ''} par examen
          </legend>
          {rules.map((rule, i) => (
            <div key={i} className="flex flex-wrap items-center gap-2">
              <input
                aria-label={`Thème ${i + 1}`}
                list="themes-examen"
                value={rule.theme}
                onChange={(event) =>
                  setRules(rules.map((r, j) => (j === i ? { ...r, theme: event.target.value } : r)))
                }
                className="h-11 min-w-48 flex-1 rounded-lg border-[1.5px] border-[#c9cad6] bg-surface px-3 text-[15px]"
              />
              <input
                aria-label={`Nombre de questions « ${rule.theme || `thème ${i + 1}`} »`}
                inputMode="numeric"
                value={rule.count}
                onChange={(event) =>
                  setRules(rules.map((r, j) => (j === i ? { ...r, count: event.target.value } : r)))
                }
                className="h-11 w-20 rounded-lg border-[1.5px] border-[#c9cad6] bg-surface px-3 text-[15px]"
              />
              <button
                type="button"
                onClick={() => setRules(rules.filter((_, j) => j !== i))}
                className="min-h-11 px-2 text-sm font-semibold text-danger"
              >
                Retirer
              </button>
            </div>
          ))}
          <datalist id="themes-examen">
            {themes.map((theme) => (
              <option key={theme} value={theme} />
            ))}
          </datalist>
          <button
            type="button"
            onClick={() => setRules([...rules, { theme: '', count: '1' }])}
            className="min-h-11 self-start text-sm font-semibold text-accent"
          >
            + Ajouter un thème
          </button>
          {rulesInvalid ? (
            <p className="text-sm text-danger">
              Chaque ligne demande un thème et un nombre (1 à 100).
            </p>
          ) : null}
        </fieldset>
      ) : null}

      {save.error ? <Alert tone="error">{save.error.message}</Alert> : null}
      <Button type="submit" variant="secondary" loading={save.isPending} className="self-start">
        Enregistrer les réglages
      </Button>
    </form>
  );
}

/** Banque d'un examen : questions disponibles et à tirer, par thème (RG-05). */
function ThemeTable({ assessment }: { assessment: AdminAssessment }) {
  if (assessment.themes.length === 0) return null;
  return (
    <table className="w-full max-w-xl text-sm">
      <thead>
        <tr className="text-left text-muted">
          <th className="py-1.5 font-semibold">Thème</th>
          <th className="py-1.5 font-semibold">Dans la banque</th>
          <th className="py-1.5 font-semibold">À tirer</th>
        </tr>
      </thead>
      <tbody>
        {assessment.themes.map((t) => (
          <tr key={t.theme} className="border-t border-line">
            <td className="py-1.5">{t.theme}</td>
            <td className={`py-1.5 ${t.available < t.required ? 'font-semibold text-danger' : ''}`}>
              {t.available}
            </td>
            <td className="py-1.5">{t.required}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function QuestionItem({
  target,
  type,
  index,
  question,
}: {
  target: EvaluationTarget;
  type: AssessmentType;
  index: number;
  question: AdminQuestion;
}) {
  const apply = useApplyAssessment(target);
  const [editing, setEditing] = useState(false);
  const remove = useMutation({
    mutationFn: () => evaluationAdminApi.removeQuestion(question.id),
    onSuccess: apply,
  });

  if (editing) {
    return (
      <li>
        <QuestionForm
          target={target}
          type={type}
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
        {DIFFICULTY_LABELS[question.difficulty]}
        {question.weekNumber ? ` · semaine ${question.weekNumber}` : ''} · version{' '}
        {question.version}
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
  /** Examens : semaine de rattachement (texte saisi). */
  week: string;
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
  week: '',
});

function toDraft(q: AdminQuestion): Draft {
  const draft = { ...emptyDraft(), type: q.type, theme: q.theme, difficulty: q.difficulty };
  draft.week = q.weekNumber ? String(q.weekNumber) : '';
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
    ...(d.week.trim() ? { weekNumber: toNumber(d.week) } : { weekNumber: null }),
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
  target,
  type,
  question,
  title = 'Nouvelle question',
  onDone,
}: {
  target: EvaluationTarget;
  type: AssessmentType;
  question?: AdminQuestion;
  title?: string;
  onDone: () => void;
}) {
  const apply = useApplyAssessment(target);
  const [draft, setDraft] = useState<Draft>(() => (question ? toDraft(question) : emptyDraft()));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const typeId = useId();
  const difficultyId = useId();
  const save = useMutation({
    mutationFn: (input: QuestionInput) =>
      question
        ? evaluationAdminApi.updateQuestion(question.id, input)
        : evaluationAdminApi.addQuestion(target, input),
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
            label={type === 'DIAGNOSTIC' ? 'Domaine' : 'Thème'}
            value={draft.theme}
            onChange={(event) => set('theme', event.target.value)}
            error={errors.theme}
            hint={
              type === 'EXAM'
                ? 'Sert au tirage et au rapport par thème.'
                : type === 'DIAGNOSTIC'
                  ? 'Le profil de l’apprenant est établi par domaine.'
                  : 'Sert au suivi des points faibles.'
            }
          />
        </div>
        {type === 'EXAM' ? (
          <div className="w-36">
            <TextField
              label="Semaine"
              inputMode="numeric"
              value={draft.week}
              onChange={(event) => set('week', event.target.value)}
              error={errors.weekNumber ?? undefined}
              hint="Facultatif"
            />
          </div>
        ) : null}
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
