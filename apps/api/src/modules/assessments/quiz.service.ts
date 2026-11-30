import type {
  AttemptQuestion,
  AttemptResult,
  CurrentUser,
  HistoryEntry,
  QuizInfo,
  StartedAttempt,
  SubmitAttemptInput,
} from '@mia/shared';
import { BusinessRuleError, NotFoundError } from '../../shared/errors.js';
import type { EventBus } from '../../shared/events.js';
import type { Clock, RandomSource } from '../../shared/ports.js';
import type {
  AttemptRepository,
  QuizReadRepository,
  WeekAccessChecker,
} from './assessments.repositories.js';
import type { QuestionRecord, QuestionSnapshot, StoredAttempt } from './assessments.types.js';
import type { GraderRegistry } from './graders.js';

export interface QuizServiceDeps {
  quizzes: QuizReadRepository;
  attempts: AttemptRepository;
  access: WeekAccessChecker;
  graders: GraderRegistry;
  random: RandomSource;
  clock: Clock;
  events: EventBus;
}

const NOT_FOUND = 'Tentative introuvable.';

/**
 * Quiz hebdomadaires (QUIZ-01 à QUIZ-04, RG-03, RG-12, RG-13) : tentatives illimitées, sans limite
 * de temps ; la correction se fait toujours sur la copie figée des questions prise au départ.
 */
export class QuizService {
  constructor(private readonly deps: QuizServiceDeps) {}

  async getWeekQuiz(viewer: CurrentUser, weekId: string): Promise<QuizInfo | null> {
    await this.deps.access.checkWeekAccess(weekId, viewer);
    const quiz = await this.deps.quizzes.findPublishedQuizForWeek(weekId);
    if (!quiz || quiz.questions.length === 0) return null;
    const stats = await this.deps.attempts.stats(viewer.id, quiz.id);
    return {
      assessmentId: quiz.id,
      title: quiz.title,
      passThreshold: quiz.passThreshold,
      questionCount: quiz.questions.length,
      bestScore: stats.bestScore,
      passed: stats.passed,
      attemptCount: stats.count,
      lastAttemptId: stats.lastAttemptId,
    };
  }

  async startAttempt(viewer: CurrentUser, assessmentId: string): Promise<StartedAttempt> {
    const { quizzes, attempts, access, random, clock } = this.deps;
    const quiz = await quizzes.findAssessment(assessmentId);
    if (!quiz || quiz.type !== 'QUIZ' || quiz.status !== 'PUBLISHED' || !quiz.weekId) {
      throw new NotFoundError('Quiz introuvable.');
    }
    await access.checkWeekAccess(quiz.weekId, viewer);
    if (quiz.questions.length === 0) {
      throw new BusinessRuleError('Ce quiz ne contient pas encore de question.');
    }

    // Questions et choix mélangés à chaque tentative (QUIZ-04). L'ordre des choix est gardé
    // dans la copie figée : la correction les présente comme pendant le quiz (mêmes lettres).
    const ordered = random.shuffle(quiz.questions).map((q) => ({
      ...q,
      choices: q.choices ? random.shuffle(q.choices) : null,
    }));
    const attemptId = await attempts.create({
      userId: viewer.id,
      assessmentId: quiz.id,
      startedAt: clock.now(),
      answers: ordered.map((q, index) => ({
        questionId: q.id,
        questionVersion: q.version,
        position: index + 1,
        snapshot: toSnapshot(q),
      })),
    });

    // La bonne réponse et l'explication ne sont jamais envoyées avant la correction (NF-02).
    return {
      attemptId,
      title: quiz.title,
      questions: ordered.map((q, index) =>
        toAttemptQuestion(q.id, index + 1, { type: q.type, prompt: q.prompt, choices: q.choices }),
      ),
    };
  }

  async submitAttempt(
    viewer: CurrentUser,
    attemptId: string,
    input: SubmitAttemptInput,
  ): Promise<AttemptResult> {
    const { attempts, quizzes, graders, clock, events } = this.deps;
    const attempt = await this.requireOwnAttempt(viewer, attemptId);
    if (attempt.submittedAt) throw new BusinessRuleError('Cette tentative est déjà corrigée.');
    const quiz = await quizzes.findAssessment(attempt.assessmentId);
    if (!quiz) throw new NotFoundError('Quiz introuvable.');

    const given = new Map(input.answers.map((a) => [a.questionId, a.answer]));
    const graded = attempt.answers.map((a) => {
      const answer = given.get(a.questionId) ?? null;
      return { questionId: a.questionId, answer, isCorrect: graders.isCorrect(a.snapshot, answer) };
    });
    const correct = graded.filter((g) => g.isCorrect).length;
    const scorePercent = Math.round((correct / graded.length) * 1000) / 10;
    const passed = scorePercent >= quiz.passThreshold;
    const submittedAt = clock.now();

    const saved = await attempts.saveGrading(attemptId, {
      submittedAt,
      scorePercent,
      passed,
      answers: graded,
    });
    if (!saved) throw new BusinessRuleError('Cette tentative est déjà corrigée.');

    if (quiz.type === 'QUIZ' && quiz.weekId) {
      await events.publish({
        type: 'QuizCompleted',
        userId: viewer.id,
        weekId: quiz.weekId,
        scorePercent,
        passed,
        occurredAt: submittedAt,
      });
    }
    return this.getResult(viewer, attemptId);
  }

  async getResult(viewer: CurrentUser, attemptId: string): Promise<AttemptResult> {
    const attempt = await this.requireOwnAttempt(viewer, attemptId);
    if (!attempt.submittedAt || attempt.scorePercent === null) {
      throw new BusinessRuleError('Cette tentative n’est pas encore corrigée.');
    }
    const quiz = await this.deps.quizzes.findAssessment(attempt.assessmentId);
    return {
      attemptId: attempt.id,
      title: quiz?.title ?? 'Quiz',
      weekNumber: quiz?.weekNumber ?? null,
      scorePercent: attempt.scorePercent,
      passed: attempt.passed ?? false,
      passThreshold: quiz?.passThreshold ?? 0,
      submittedAt: attempt.submittedAt.toISOString(),
      questions: [...attempt.answers]
        .sort((a, b) => a.position - b.position)
        .map((a) => ({
          ...toAttemptQuestion(a.questionId, a.position, a.snapshot),
          answer: a.answer,
          correctAnswer: a.snapshot.correctAnswer,
          tolerance: a.snapshot.tolerance,
          isCorrect: a.isCorrect ?? false,
          explanation: a.snapshot.explanation,
        })),
    };
  }

  history(viewer: CurrentUser): Promise<HistoryEntry[]> {
    return this.deps.attempts.history(viewer.id, 50);
  }

  /** Une tentative d'un autre apprenant est traitée comme inexistante (RG-13). */
  private async requireOwnAttempt(viewer: CurrentUser, attemptId: string): Promise<StoredAttempt> {
    const attempt = await this.deps.attempts.find(attemptId);
    if (!attempt || attempt.userId !== viewer.id) throw new NotFoundError(NOT_FOUND);
    return attempt;
  }
}

function toSnapshot(q: QuestionRecord): QuestionSnapshot {
  return {
    type: q.type,
    prompt: q.prompt,
    choices: q.choices,
    correctAnswer: q.correctAnswer,
    tolerance: q.tolerance,
    explanation: q.explanation,
    theme: q.theme,
  };
}

function toAttemptQuestion(
  questionId: string,
  position: number,
  s: Pick<QuestionSnapshot, 'type' | 'prompt' | 'choices'>,
): AttemptQuestion {
  return { questionId, position, type: s.type, prompt: s.prompt, choices: s.choices };
}
