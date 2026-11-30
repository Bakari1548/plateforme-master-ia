import type { AnswerValue, CurrentUser, HistoryEntry } from '@mia/shared';
import { beforeEach, describe, expect, it } from 'vitest';
import { FixedClock, FixedRandom } from '../../../test/fakes.js';
import { InMemoryEventBus } from '../../infrastructure/in-memory-event-bus.js';
import { BusinessRuleError, ForbiddenError, NotFoundError } from '../../shared/errors.js';
import type { DomainEvent } from '../../shared/events.js';
import type {
  AssessmentReadRepository,
  AttemptRepository,
  EvaluationAccess,
} from './assessments.repositories.js';
import type {
  AssessmentRecord,
  AttemptGrading,
  AttemptStats,
  NewAttempt,
  QuestionRecord,
  StoredAttempt,
} from './assessments.types.js';
import { AttemptService } from './attempt.service.js';
import { defaultGraders } from './graders.js';
import { defaultPolicies } from './policies.js';

const learner: CurrentUser = {
  id: 'u1',
  name: 'Awa',
  email: 'a@b.sn',
  roles: ['LEARNER'],
  emailVerified: true,
};
const other: CurrentUser = { ...learner, id: 'u2', name: 'Moussa', email: 'c@d.sn' };
const MINUTE = 60_000;
const HOUR = 60 * MINUTE;

const question = (id: string, overrides: Partial<QuestionRecord> = {}): QuestionRecord => ({
  id,
  type: 'SINGLE_CHOICE',
  theme: 'Dérivées',
  difficulty: 'EASY',
  prompt: `Question ${id}`,
  choices: [
    { id: 'a', text: 'A' },
    { id: 'b', text: 'B' },
  ],
  correctAnswer: 'b',
  tolerance: null,
  explanation: 'Parce que.',
  version: 1,
  weekNumber: null,
  weekTitle: null,
  ...overrides,
});

const assessment = (overrides: Partial<AssessmentRecord>): AssessmentRecord => ({
  id: 'quiz-1',
  type: 'QUIZ',
  title: 'Quiz · Semaine 1',
  weekId: 'week-1',
  weekNumber: 1,
  blockId: null,
  blockNumber: null,
  passThreshold: 70,
  durationMinutes: null,
  retryDelayHours: null,
  drawRules: null,
  status: 'PUBLISHED',
  questions: [],
  ...overrides,
});

class FakeAssessments implements AssessmentReadRepository {
  readonly items = new Map<string, AssessmentRecord>();
  add(record: AssessmentRecord) {
    this.items.set(record.id, record);
    return record;
  }
  async findPublishedQuizForWeek(weekId: string) {
    return (
      [...this.items.values()].find(
        (a) => a.type === 'QUIZ' && a.weekId === weekId && a.status === 'PUBLISHED',
      ) ?? null
    );
  }
  async findPublishedForBlock(type: 'DIAGNOSTIC' | 'EXAM', blockId: string) {
    return (
      [...this.items.values()].find(
        (a) => a.type === type && a.blockId === blockId && a.status === 'PUBLISHED',
      ) ?? null
    );
  }
  async findAssessment(id: string) {
    return this.items.get(id) ?? null;
  }
}

class FakeAttempts implements AttemptRepository {
  readonly items = new Map<string, StoredAttempt>();
  async create(attempt: NewAttempt) {
    const id = `attempt-${this.items.size + 1}`;
    this.items.set(id, {
      id,
      userId: attempt.userId,
      assessmentId: attempt.assessmentId,
      startedAt: attempt.startedAt,
      expiresAt: attempt.expiresAt,
      submittedAt: null,
      scorePercent: null,
      passed: null,
      answers: attempt.answers.map((a) => ({ ...a, answer: null, isCorrect: null })),
    });
    return id;
  }
  async find(id: string) {
    const item = this.items.get(id);
    return item ? structuredClone(item) : null;
  }
  async saveAnswer(attemptId: string, questionId: string, answer: AnswerValue | null) {
    const item = this.items.get(attemptId);
    if (!item || item.submittedAt) return false;
    item.answers.find((a) => a.questionId === questionId)!.answer = answer;
    return true;
  }
  async saveGrading(id: string, grading: AttemptGrading) {
    const item = this.items.get(id);
    if (!item || item.submittedAt) return false;
    item.submittedAt = grading.submittedAt;
    item.scorePercent = grading.scorePercent;
    item.passed = grading.passed;
    for (const g of grading.answers) {
      const answer = item.answers.find((a) => a.questionId === g.questionId)!;
      answer.answer = g.answer;
      answer.isCorrect = g.isCorrect;
    }
    return true;
  }
  async stats(userId: string, assessmentId: string): Promise<AttemptStats> {
    const mine = [...this.items.values()].filter(
      (a) => a.userId === userId && a.assessmentId === assessmentId,
    );
    const done = mine
      .filter((a) => a.submittedAt)
      .sort((a, b) => a.submittedAt!.getTime() - b.submittedAt!.getTime());
    const last = done.at(-1);
    const ongoing = mine.find((a) => !a.submittedAt);
    return {
      bestScore: done.length ? Math.max(...done.map((a) => a.scorePercent!)) : null,
      passed: done.some((a) => a.passed),
      count: done.length,
      lastAttemptId: last?.id ?? null,
      lastSubmittedAt: last?.submittedAt ?? null,
      lastPassed: last?.passed ?? null,
      ongoing: ongoing ? { id: ongoing.id, expiresAt: ongoing.expiresAt } : null,
    };
  }
  async history(): Promise<HistoryEntry[]> {
    return [];
  }
}

class FakeAccess implements EvaluationAccess {
  locked = false;
  private ref() {
    if (this.locked) throw new ForbiddenError('Bloc verrouillé.');
  }
  async checkWeekAccess(weekId: string) {
    this.ref();
    return {
      id: weekId,
      number: 1,
      status: 'PUBLISHED' as const,
      courseId: 'c',
      block: { id: 'b0', number: 0, status: 'PUBLISHED' as const },
    };
  }
  async checkBlockAccess(blockId: string) {
    this.ref();
    return {
      id: blockId,
      number: 1,
      status: 'PUBLISHED' as const,
      hasProject: false,
      courseId: 'c',
    };
  }
  async resolveBlock(_slug: string, number: number) {
    this.ref();
    return {
      id: `b${number}`,
      number,
      status: 'PUBLISHED' as const,
      hasProject: false,
      courseId: 'c',
    };
  }
}

let assessments: FakeAssessments;
let attempts: FakeAttempts;
let access: FakeAccess;
let clock: FixedClock;
let published: DomainEvent[];
let service: AttemptService;

beforeEach(() => {
  assessments = new FakeAssessments();
  attempts = new FakeAttempts();
  access = new FakeAccess();
  clock = new FixedClock();
  published = [];
  const events = new InMemoryEventBus();
  for (const type of ['QuizCompleted', 'DiagnosticCompleted', 'ExamPassed'] as const) {
    events.subscribe(type, async (e) => {
      published.push(e);
    });
  }
  service = new AttemptService({
    assessments,
    attempts,
    policies: defaultPolicies(access),
    graders: defaultGraders(),
    random: new FixedRandom(true),
    clock,
    events,
  });
});

describe('Quiz hebdomadaire', () => {
  beforeEach(() => {
    assessments.add(
      assessment({
        questions: [
          question('q1'),
          question('q2', { type: 'TRUE_FALSE', choices: null, correctAnswer: false }),
          question('q3', { type: 'NUMERIC', choices: null, correctAnswer: 10, tolerance: 0 }),
        ],
      }),
    );
  });

  it('démarre une tentative mélangée sans jamais envoyer les réponses', async () => {
    const started = await service.start(learner, 'quiz-1');
    expect(started).toMatchObject({ kind: 'QUIZ', expiresAt: null });
    expect(started.questions.map((q) => q.questionId)).toEqual(['q3', 'q2', 'q1']);
    expect(started.questions[2]!.choices!.map((c) => c.id)).toEqual(['b', 'a']);
    expect(JSON.stringify(started)).not.toMatch(/correctAnswer|explanation|Parce que/);
  });

  it('reprend la tentative en cours au lieu d’en ouvrir une autre', async () => {
    const first = await service.start(learner, 'quiz-1');
    const again = await service.start(learner, 'quiz-1');
    expect(again.attemptId).toBe(first.attemptId);
  });

  it('refuse un quiz en brouillon ou une semaine verrouillée', async () => {
    access.locked = true;
    await expect(service.start(learner, 'quiz-1')).rejects.toBeInstanceOf(ForbiddenError);
    access.locked = false;
    assessments.items.get('quiz-1')!.status = 'DRAFT';
    await expect(service.start(learner, 'quiz-1')).rejects.toBeInstanceOf(NotFoundError);
  });

  it('corrige, calcule le score et publie QuizCompleted', async () => {
    const { attemptId } = await service.start(learner, 'quiz-1');
    const result = await service.submit(learner, attemptId, {
      answers: [
        { questionId: 'q1', answer: 'b' },
        { questionId: 'q2', answer: false },
        { questionId: 'q3', answer: 9 },
      ],
    });
    expect(result).toMatchObject({ kind: 'QUIZ', scorePercent: 66.7, passed: false });
    expect(result.questions.map((q) => [q.questionId, q.isCorrect])).toEqual([
      ['q3', false],
      ['q2', true],
      ['q1', true],
    ]);
    // Les choix sont corrigés dans l'ordre où ils ont été présentés.
    expect(result.questions[2]!.choices!.map((c) => c.id)).toEqual(['b', 'a']);
    expect(published).toEqual([
      expect.objectContaining({ type: 'QuizCompleted', userId: 'u1', scorePercent: 66.7 }),
    ]);
  });

  it('corrige sur la copie figée même si la question change ensuite (RG-12)', async () => {
    const { attemptId } = await service.start(learner, 'quiz-1');
    assessments.items.get('quiz-1')!.questions[0] = question('q1', { correctAnswer: 'a' });
    const result = await service.submit(learner, attemptId, {
      answers: [{ questionId: 'q1', answer: 'b' }],
    });
    expect(result.questions.find((q) => q.questionId === 'q1')!.isCorrect).toBe(true);
  });

  it('refuse une seconde correction et cache la tentative aux autres (RG-13)', async () => {
    const { attemptId } = await service.start(learner, 'quiz-1');
    await expect(service.submit(other, attemptId, { answers: [] })).rejects.toBeInstanceOf(
      NotFoundError,
    );
    await service.submit(learner, attemptId, { answers: [] });
    await expect(service.submit(learner, attemptId, { answers: [] })).rejects.toBeInstanceOf(
      BusinessRuleError,
    );
    await expect(service.getResult(other, attemptId)).rejects.toBeInstanceOf(NotFoundError);
  });
});

describe('Test de diagnostic (RG-04)', () => {
  beforeEach(() => {
    assessments.add(
      assessment({
        id: 'diag',
        type: 'DIAGNOSTIC',
        title: 'Test de diagnostic',
        weekId: null,
        weekNumber: null,
        blockId: 'b0',
        blockNumber: 0,
        passThreshold: 0,
        questions: [
          question('a1', { theme: 'Analyse' }),
          question('a2', { theme: 'Analyse' }),
          question('l1', { theme: 'Algèbre linéaire' }),
          question('l2', { theme: 'Algèbre linéaire' }),
          question('p1', { theme: 'Probabilités' }),
          question('p2', { theme: 'Probabilités' }),
        ],
      }),
    );
  });

  it('garde l’ordre par domaine, établit le profil et ne se passe qu’une fois', async () => {
    const started = await service.start(learner, 'diag');
    expect(started.questions.map((q) => q.questionId)).toEqual([
      'a1',
      'a2',
      'l1',
      'l2',
      'p1',
      'p2',
    ]);

    // Réponses enregistrées en cours de route (on peut s'interrompre et reprendre).
    await service.saveAnswer(learner, started.attemptId, 'a1', 'b');
    const resumed = await service.resume(learner, started.attemptId);
    expect(resumed.answers.a1).toBe('b');

    const result = await service.submit(learner, started.attemptId, {
      answers: [
        { questionId: 'a2', answer: 'b' },
        { questionId: 'l1', answer: 'b' },
      ],
    });
    expect(result).toMatchObject({ kind: 'DIAGNOSTIC', passed: true, nextAttemptAt: null });
    expect(result.report.byTheme).toEqual([
      { theme: 'Analyse', correct: 2, total: 2, percent: 100, level: 'MASTERED' },
      { theme: 'Algèbre linéaire', correct: 1, total: 2, percent: 50, level: 'TO_REVIEW' },
      { theme: 'Probabilités', correct: 0, total: 2, percent: 0, level: 'TO_LEARN' },
    ]);
    expect(published).toEqual([
      expect.objectContaining({ type: 'DiagnosticCompleted', userId: 'u1' }),
    ]);

    await expect(service.start(learner, 'diag')).rejects.toThrow(/qu’une fois/);
  });
});

describe('Examen de bilan (RG-05, RG-06)', () => {
  beforeEach(() => {
    const bank = [
      ...['v1', 'v2', 'v3'].map((id) =>
        question(id, { theme: 'Vecteurs', weekNumber: 3, weekTitle: 'Vecteurs' }),
      ),
      ...['m1', 'm2', 'm3', 'm4'].map((id) =>
        question(id, { theme: 'Matrices', weekNumber: 4, weekTitle: 'Matrices' }),
      ),
    ];
    assessments.add(
      assessment({
        id: 'exam-1',
        type: 'EXAM',
        title: 'Examen de bilan · Bloc 1',
        weekId: null,
        weekNumber: null,
        blockId: 'b1',
        blockNumber: 1,
        passThreshold: 75,
        durationMinutes: 60,
        retryDelayHours: 48,
        drawRules: [
          { theme: 'Vecteurs', count: 2 },
          { theme: 'Matrices', count: 2 },
        ],
        questions: bank,
      }),
    );
  });

  const answerAll = (ids: string[], correct: (id: string) => boolean) =>
    ids.map((questionId) => ({ questionId, answer: correct(questionId) ? 'b' : 'a' }));

  it('tire le bon nombre de questions par thème et fixe une heure limite', async () => {
    const started = await service.start(learner, 'exam-1');
    const themes = started.questions.map((q) =>
      q.questionId.startsWith('v') ? 'Vecteurs' : 'Matrices',
    );
    expect(themes.filter((t) => t === 'Vecteurs')).toHaveLength(2);
    expect(themes.filter((t) => t === 'Matrices')).toHaveLength(2);
    expect(started.expiresAt).toBe(new Date(clock.now().getTime() + 60 * MINUTE).toISOString());
  });

  it('réussi : publie ExamPassed et interdit une nouvelle tentative', async () => {
    const started = await service.start(learner, 'exam-1');
    const ids = started.questions.map((q) => q.questionId);
    const result = await service.submit(learner, started.attemptId, {
      answers: answerAll(ids, () => true),
    });
    expect(result).toMatchObject({ kind: 'EXAM', scorePercent: 100, passed: true, blockNumber: 1 });
    expect(published).toEqual([expect.objectContaining({ type: 'ExamPassed', blockId: 'b1' })]);
    await expect(service.start(learner, 'exam-1')).rejects.toThrow(/déjà réussi/);
  });

  it('échoué : rapport par thème, semaines à revoir, nouvelle tentative après 48 h', async () => {
    const started = await service.start(learner, 'exam-1');
    const ids = started.questions.map((q) => q.questionId);
    const result = await service.submit(learner, started.attemptId, {
      answers: answerAll(ids, (id) => id.startsWith('v')),
    });
    expect(result).toMatchObject({ scorePercent: 50, passed: false });
    expect(result.report.byTheme).toEqual(
      expect.arrayContaining([
        { theme: 'Vecteurs', correct: 2, total: 2, percent: 100, level: null },
        { theme: 'Matrices', correct: 0, total: 2, percent: 0, level: null },
      ]),
    );
    expect(result.report.weeksToReview).toEqual([{ number: 4, title: 'Matrices' }]);
    expect(result.nextAttemptAt).toBe(new Date(clock.now().getTime() + 48 * HOUR).toISOString());
    expect(published).toEqual([]);

    clock.advance(47 * HOUR);
    const refusal = await service.start(learner, 'exam-1').catch((e: unknown) => e);
    expect(refusal).toBeInstanceOf(BusinessRuleError);
    expect((refusal as BusinessRuleError).details).toMatchObject({
      nextAttemptAt: result.nextAttemptAt,
    });

    clock.advance(HOUR + 1000);
    await expect(service.start(learner, 'exam-1')).resolves.toMatchObject({ kind: 'EXAM' });
  });

  it('après l’heure limite, ne compte que les réponses enregistrées à temps', async () => {
    const started = await service.start(learner, 'exam-1');
    const [first, ...rest] = started.questions.map((q) => q.questionId);
    await service.saveAnswer(learner, started.attemptId, first!, 'b');

    clock.advance(61 * MINUTE);
    await expect(service.saveAnswer(learner, started.attemptId, rest[0]!, 'b')).rejects.toThrow(
      /temps est écoulé/,
    );
    const result = await service.submit(learner, started.attemptId, {
      answers: answerAll(rest, () => true),
    });
    expect(result).toMatchObject({ scorePercent: 25, closedByTimeout: true });
    expect(result.submittedAt).toBe(started.expiresAt);
  });

  it('un envoi juste après l’heure limite (marge de 30 s) est accepté', async () => {
    const started = await service.start(learner, 'exam-1');
    clock.advance(60 * MINUTE + 20_000);
    const ids = started.questions.map((q) => q.questionId);
    const result = await service.submit(learner, started.attemptId, {
      answers: answerAll(ids, () => true),
    });
    expect(result).toMatchObject({ scorePercent: 100, closedByTimeout: false });
  });

  it('un examen abandonné est corrigé à la reprise suivante', async () => {
    const started = await service.start(learner, 'exam-1');
    clock.advance(2 * HOUR);
    await expect(service.resume(learner, started.attemptId)).rejects.toThrow(/corrigée/);
    await expect(service.getResult(learner, started.attemptId)).resolves.toMatchObject({
      scorePercent: 0,
      closedByTimeout: true,
    });
  });

  it('refuse de démarrer un examen dont la banque ne permet pas le tirage', async () => {
    assessments.items.get('exam-1')!.drawRules = [{ theme: 'Vecteurs', count: 5 }];
    await expect(service.start(learner, 'exam-1')).rejects.toThrow(/pas encore prêt/);
  });
});
