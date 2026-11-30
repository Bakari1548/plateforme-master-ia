import type { CurrentUser, DiagnosticInfo, ExamInfo, QuizInfo } from '@mia/shared';
import { FIRST_BLOCK_NUMBER } from '../../config/constants.js';
import { NotFoundError } from '../../shared/errors.js';
import type { Clock } from '../../shared/ports.js';
import type {
  AssessmentReadRepository,
  AttemptRepository,
  EvaluationAccess,
} from './assessments.repositories.js';
import type { AttemptService } from './attempt.service.js';
import type { PolicyRegistry } from './policies.js';

/** Ce que l'apprenant voit d'une évaluation avant de la commencer (QUIZ-01, TEST-01, TEST-02). */
export class EvaluationInfoService {
  constructor(
    private readonly deps: {
      assessments: AssessmentReadRepository;
      attempts: AttemptRepository;
      access: EvaluationAccess;
      policies: PolicyRegistry;
      attemptService: AttemptService;
      clock: Clock;
    },
  ) {}

  async getWeekQuiz(viewer: CurrentUser, weekId: string): Promise<QuizInfo | null> {
    await this.deps.access.checkWeekAccess(weekId, viewer);
    const quiz = await this.deps.assessments.findPublishedQuizForWeek(weekId);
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

  /** Le test de diagnostic est rattaché au bloc 0 de la formation. */
  async getDiagnostic(viewer: CurrentUser, slug: string): Promise<DiagnosticInfo> {
    const { access, assessments, attempts, attemptService } = this.deps;
    const block = await access.resolveBlock(slug, FIRST_BLOCK_NUMBER, viewer);
    const diagnostic = await assessments.findPublishedForBlock('DIAGNOSTIC', block.id);
    if (!diagnostic || diagnostic.questions.length === 0) {
      throw new NotFoundError('Le test de diagnostic n’est pas encore disponible.');
    }
    const stats = await attempts.stats(viewer.id, diagnostic.id);
    const result = stats.lastAttemptId
      ? await attemptService.getResult(viewer, stats.lastAttemptId)
      : null;
    return {
      assessmentId: diagnostic.id,
      title: diagnostic.title,
      questionCount: diagnostic.questions.length,
      status: result ? 'DONE' : stats.ongoing ? 'IN_PROGRESS' : 'NOT_STARTED',
      ongoingAttemptId: stats.ongoing?.id ?? null,
      attemptId: stats.lastAttemptId,
      profile: result?.report.byTheme ?? null,
    };
  }

  async getBlockExam(viewer: CurrentUser, slug: string, blockNumber: number): Promise<ExamInfo> {
    const { access, assessments, attempts, attemptService, policies, clock } = this.deps;
    const block = await access.resolveBlock(slug, blockNumber, viewer);
    const exam = await assessments.findPublishedForBlock('EXAM', block.id);
    if (!exam) throw new NotFoundError('Ce bloc n’a pas encore d’examen de bilan.');

    // Un examen resté ouvert après son heure limite est corrigé avant d'afficher l'état.
    await attemptService.closeExpired(viewer.id, exam);
    const stats = await attempts.stats(viewer.id, exam.id);
    const next =
      stats.lastSubmittedAt && stats.lastPassed === false
        ? policies.for('EXAM').nextAttemptAt(exam, false, stats.lastSubmittedAt)
        : null;
    const waiting = !stats.passed && next !== null && next.getTime() > clock.now().getTime();
    return {
      assessmentId: exam.id,
      title: exam.title,
      blockNumber: block.number,
      questionCount: (exam.drawRules ?? []).reduce((n, rule) => n + rule.count, 0),
      durationMinutes: exam.durationMinutes ?? 60,
      passThreshold: exam.passThreshold,
      retryDelayHours: exam.retryDelayHours ?? 48,
      status: stats.passed
        ? 'PASSED'
        : stats.ongoing
          ? 'IN_PROGRESS'
          : waiting
            ? 'WAITING'
            : 'AVAILABLE',
      ongoing: stats.ongoing?.expiresAt
        ? { attemptId: stats.ongoing.id, expiresAt: stats.ongoing.expiresAt.toISOString() }
        : null,
      nextAttemptAt: waiting ? next!.toISOString() : null,
      bestScore: stats.bestScore,
      attemptCount: stats.count,
      lastAttemptId: stats.lastAttemptId,
    };
  }
}
