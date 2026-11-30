import type { CurrentUser, HistoryEntry } from '@mia/shared';
import { beforeEach, describe, expect, it } from 'vitest';
import { FixedClock, FixedRandom } from '../../../test/fakes.js';
import { InMemoryEventBus } from '../../infrastructure/in-memory-event-bus.js';
import { BusinessRuleError, ForbiddenError, NotFoundError } from '../../shared/errors.js';
import type { DomainEvent } from '../../shared/events.js';
import type { WeekRef } from '../curriculum/curriculum.types.js';
import type {
  AttemptRepository,
  QuizReadRepository,
  WeekAccessChecker,
} from './assessments.repositories.js';
import type {
  AttemptGrading,
  AttemptStats,
  NewAttempt,
  QuestionRecord,
  QuizRecord,
  StoredAttempt,
} from './assessments.types.js';
import { defaultGraders } from './graders.js';
import { QuizService } from './quiz.service.js';

const learner: CurrentUser = {
  id: 'u1',
  name: 'Awa',
  email: 'a@b.sn',
  roles: ['LEARNER'],
  emailVerified: true,
};
const other: CurrentUser = {
  id: 'u2',
  name: 'Moussa',
  email: 'c@d.sn',
  roles: ['LEARNER'],
  emailVerified: true,
};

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
  ...overrides,
});

class FakeQuizzes implements QuizReadRepository {
  quiz: QuizRecord = {
    id: 'quiz-1',
    type: 'QUIZ',
    title: 'Quiz · Semaine 1',
    weekId: 'week-1',
    weekNumber: 1,
    passThreshold: 70,
    status: 'PUBLISHED',
    questions: [
      question('q1'),
      question('q2', { type: 'TRUE_FALSE', choices: null, correctAnswer: false }),
      question('q3', { type: 'NUMERIC', choices: null, correctAnswer: 10, tolerance: 0 }),
    ],
  };
  async findPublishedQuizForWeek(weekId: string) {
    return this.quiz.weekId === weekId && this.quiz.status === 'PUBLISHED' ? this.quiz : null;
  }
  async findAssessment(id: string) {
    return this.quiz.id === id ? this.quiz : null;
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
      (a) => a.userId === userId && a.assessmentId === assessmentId && a.submittedAt,
    );
    return {
      bestScore: mine.length ? Math.max(...mine.map((a) => a.scorePercent!)) : null,
      passed: mine.some((a) => a.passed),
      count: mine.length,
      lastAttemptId: mine.at(-1)?.id ?? null,
    };
  }
  async history(): Promise<HistoryEntry[]> {
    return [];
  }
}

class FakeAccess implements WeekAccessChecker {
  locked = false;
  async checkWeekAccess(weekId: string): Promise<WeekRef> {
    if (this.locked) throw new ForbiddenError('Semaine verrouillée.');
    return {
      id: weekId,
      number: 1,
      status: 'PUBLISHED',
      courseId: 'c',
      block: { id: 'b0', number: 0, status: 'PUBLISHED' },
    };
  }
}

describe('QuizService', () => {
  let quizzes: FakeQuizzes;
  let attempts: FakeAttempts;
  let access: FakeAccess;
  let published: DomainEvent[];
  let service: QuizService;

  beforeEach(() => {
    quizzes = new FakeQuizzes();
    attempts = new FakeAttempts();
    access = new FakeAccess();
    published = [];
    const events = new InMemoryEventBus();
    events.subscribe('QuizCompleted', async (e) => {
      published.push(e);
    });
    service = new QuizService({
      quizzes,
      attempts,
      access,
      graders: defaultGraders(),
      random: new FixedRandom(true),
      clock: new FixedClock(),
      events,
    });
  });

  it('présente le quiz de la semaine, ou null sans quiz publié', async () => {
    expect(await service.getWeekQuiz(learner, 'week-1')).toMatchObject({
      assessmentId: 'quiz-1',
      questionCount: 3,
      passThreshold: 70,
      bestScore: null,
      passed: false,
      attemptCount: 0,
    });
    quizzes.quiz.status = 'DRAFT';
    expect(await service.getWeekQuiz(learner, 'week-1')).toBeNull();
  });

  it('démarre une tentative mélangée sans jamais envoyer les réponses', async () => {
    const started = await service.startAttempt(learner, 'quiz-1');
    expect(started.questions.map((q) => q.questionId)).toEqual(['q3', 'q2', 'q1']);
    expect(started.questions.map((q) => q.position)).toEqual([1, 2, 3]);
    expect(started.questions[2]!.choices!.map((c) => c.id)).toEqual(['b', 'a']);
    expect(JSON.stringify(started)).not.toMatch(/correctAnswer|explanation|Parce que/);
  });

  it('refuse un quiz en brouillon ou une semaine verrouillée', async () => {
    access.locked = true;
    await expect(service.startAttempt(learner, 'quiz-1')).rejects.toBeInstanceOf(ForbiddenError);
    access.locked = false;
    quizzes.quiz.status = 'DRAFT';
    await expect(service.startAttempt(learner, 'quiz-1')).rejects.toBeInstanceOf(NotFoundError);
  });

  it('corrige, calcule le score et publie QuizCompleted', async () => {
    const { attemptId } = await service.startAttempt(learner, 'quiz-1');
    const result = await service.submitAttempt(learner, attemptId, {
      answers: [
        { questionId: 'q1', answer: 'b' },
        { questionId: 'q2', answer: false },
        { questionId: 'q3', answer: 9 },
      ],
    });
    expect(result.scorePercent).toBe(66.7);
    expect(result.passed).toBe(false);
    expect(result.questions.map((q) => [q.questionId, q.isCorrect])).toEqual([
      ['q3', false],
      ['q2', true],
      ['q1', true],
    ]);
    expect(result.questions[0]).toMatchObject({ correctAnswer: 10, explanation: 'Parce que.' });
    // Les choix sont corrigés dans l'ordre où ils ont été présentés.
    expect(result.questions[2]!.choices!.map((c) => c.id)).toEqual(['b', 'a']);
    expect(published).toEqual([
      expect.objectContaining({
        userId: 'u1',
        weekId: 'week-1',
        scorePercent: 66.7,
        passed: false,
      }),
    ]);
  });

  it('compte une question sans réponse comme fausse et réussit au seuil', async () => {
    quizzes.quiz.passThreshold = 66;
    const { attemptId } = await service.startAttempt(learner, 'quiz-1');
    const result = await service.submitAttempt(learner, attemptId, {
      answers: [
        { questionId: 'q1', answer: 'b' },
        { questionId: 'q3', answer: 10 },
      ],
    });
    expect(result.scorePercent).toBe(66.7);
    expect(result.passed).toBe(true);
  });

  it('corrige sur la copie figée même si la question change ensuite (RG-12)', async () => {
    const { attemptId } = await service.startAttempt(learner, 'quiz-1');
    quizzes.quiz.questions[0] = question('q1', { correctAnswer: 'a', version: 2 });
    const result = await service.submitAttempt(learner, attemptId, {
      answers: [{ questionId: 'q1', answer: 'b' }],
    });
    expect(result.questions.find((q) => q.questionId === 'q1')!.isCorrect).toBe(true);
  });

  it('refuse une seconde correction de la même tentative', async () => {
    const { attemptId } = await service.startAttempt(learner, 'quiz-1');
    await service.submitAttempt(learner, attemptId, { answers: [] });
    await expect(service.submitAttempt(learner, attemptId, { answers: [] })).rejects.toBeInstanceOf(
      BusinessRuleError,
    );
  });

  it("traite la tentative d'un autre apprenant comme introuvable (RG-13)", async () => {
    const { attemptId } = await service.startAttempt(learner, 'quiz-1');
    await expect(service.submitAttempt(other, attemptId, { answers: [] })).rejects.toBeInstanceOf(
      NotFoundError,
    );
    await expect(service.getResult(other, attemptId)).rejects.toBeInstanceOf(NotFoundError);
  });

  it("refuse d'afficher le résultat d'une tentative non corrigée", async () => {
    const { attemptId } = await service.startAttempt(learner, 'quiz-1');
    await expect(service.getResult(learner, attemptId)).rejects.toBeInstanceOf(BusinessRuleError);
  });
});
