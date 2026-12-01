import type { Express } from 'express';
import { createApp } from './app.js';
import type { Env } from './config/env.js';
import { Argon2PasswordHasher } from './infrastructure/argon2-password-hasher.js';
import { BrevoMailer } from './infrastructure/brevo-mailer.js';
import { ConsoleMailer } from './infrastructure/console-mailer.js';
import { CryptoTokenService } from './infrastructure/crypto-token-service.js';
import type { Database } from './infrastructure/database/client.js';
import { CryptoRandom } from './infrastructure/crypto-random.js';
import { DatabaseFileStorage } from './infrastructure/database-file-storage.js';
import { AccountController } from './modules/account/account.controller.js';
import { AccountService } from './modules/account/account.service.js';
import { DrizzleAccountRepository } from './modules/account/drizzle-account.repository.js';
import {
  DrizzleStatsRepository,
  DrizzleUserAccessRepository,
} from './modules/user-admin/drizzle-user-admin.repositories.js';
import { UserAdminController } from './modules/user-admin/user-admin.controller.js';
import { UserAdminService } from './modules/user-admin/user-admin.service.js';
import { InMemoryEventBus } from './infrastructure/in-memory-event-bus.js';
import { SystemClock } from './infrastructure/system-clock.js';
import { AttemptService } from './modules/assessments/attempt.service.js';
import {
  DrizzleAssessmentReadRepository,
  DrizzleAttemptRepository,
} from './modules/assessments/drizzle-assessments.repositories.js';
import { DrizzleEvaluationAdminRepository } from './modules/assessments/drizzle-evaluation-admin.repository.js';
import { EvaluationAdminController } from './modules/assessments/evaluation-admin.controller.js';
import { EvaluationAdminService } from './modules/assessments/evaluation-admin.service.js';
import { EvaluationInfoService } from './modules/assessments/evaluation-info.service.js';
import { defaultGraders } from './modules/assessments/graders.js';
import { HistoryService } from './modules/assessments/history.service.js';
import { LearningController } from './modules/assessments/learning.controller.js';
import { defaultPolicies } from './modules/assessments/policies.js';
import { DrizzleAuditLog } from './modules/audit/drizzle-audit-log.js';
import { EmailNotifier } from './modules/notifications/email-notifier.js';
import { registerProjectNotifications } from './modules/notifications/project-notifications.js';
import { DrizzleProgressRepository } from './modules/progress/drizzle-progress.repository.js';
import {
  DrizzleProjectAdminRepository,
  DrizzleProjectReadRepository,
  DrizzleSubmissionRepository,
} from './modules/projects/drizzle-projects.repositories.js';
import { ProjectAdminService } from './modules/projects/project-admin.service.js';
import { ProjectService } from './modules/projects/project.service.js';
import {
  ProjectAdminController,
  ProjectsController,
  ReviewsController,
} from './modules/projects/projects.controller.js';
import { ReviewService } from './modules/projects/review.service.js';
import { ProgressController } from './modules/progress/progress.controller.js';
import { registerReportNotifications } from './modules/notifications/report-notifications.js';
import { ContentReportService } from './modules/revision/content-report.service.js';
import {
  DrizzleContentReportRepository,
  DrizzleNoteRepository,
} from './modules/revision/drizzle-revision.repositories.js';
import { NoteService } from './modules/revision/note.service.js';
import {
  ContentReportsController,
  NotesController,
} from './modules/revision/revision.controller.js';
import { ProgressService, registerProgressListener } from './modules/progress/progress.js';
import { DrizzleUnlockRepository } from './modules/unlocking/drizzle-unlocking.repository.js';
import { LearnersAdminController } from './modules/unlocking/learners-admin.controller.js';
import { UnlockService, registerUnlockListeners } from './modules/unlocking/unlocking.js';
import { AuthController } from './modules/auth/auth.controller.js';
import { AuthService } from './modules/auth/auth.service.js';
import {
  DrizzleAuthTokenRepository,
  DrizzleSessionRepository,
  DrizzleUserRepository,
} from './modules/auth/drizzle-auth.repositories.js';
import { ContentAdminController } from './modules/content-admin/content-admin.controller.js';
import { ContentAdminService } from './modules/content-admin/content-admin.service.js';
import { DrizzleContentAdminRepository } from './modules/content-admin/drizzle-content-admin.repository.js';
import { CurriculumController } from './modules/curriculum/curriculum.controller.js';
import { CurriculumService } from './modules/curriculum/curriculum.service.js';
import {
  DrizzleCourseReadRepository,
  DrizzleEnrollmentRepository,
  DrizzleLearnerProgressReader,
} from './modules/curriculum/drizzle-curriculum.repositories.js';
import { registerEnrollmentListener } from './modules/curriculum/enrollment.listener.js';
import { DEFAULT_COURSE_SLUG } from './config/constants.js';
import type {
  Clock,
  FileStorage,
  Mailer,
  Notifier,
  PasswordHasher,
  RandomSource,
} from './shared/ports.js';

/** Implémentations remplaçables, par exemple dans les tests (horloge fixe, e-mails enregistrés). */
export interface Overrides {
  clock?: Clock;
  notifier?: Notifier;
  mailer?: Mailer;
  files?: FileStorage;
  hasher?: PasswordHasher;
  random?: RandomSource;
}

/** Service d'e-mails : Brevo si une clé est fournie, sinon affichage dans les journaux. */
function chooseMailer(env: Env): Mailer {
  if (env.BREVO_API_KEY && env.MAIL_FROM_EMAIL) {
    return new BrevoMailer(env.BREVO_API_KEY, {
      email: env.MAIL_FROM_EMAIL,
      name: env.MAIL_FROM_NAME,
    });
  }
  if (env.NODE_ENV === 'production') {
    console.warn(
      '[api] ATTENTION : aucun service d’e-mails configuré (BREVO_API_KEY, MAIL_FROM_EMAIL). Les e-mails sont écrits dans les journaux du serveur.',
    );
  }
  return new ConsoleMailer();
}

/**
 * Racine de composition : le seul endroit où les implémentations concrètes sont choisies
 * et injectées dans les services (principe d'inversion des dépendances).
 */
export function buildApp(env: Env, db: Database, overrides: Overrides = {}): Express {
  const mailer = overrides.mailer ?? chooseMailer(env);
  const clock = overrides.clock ?? new SystemClock();
  const events = new InMemoryEventBus();
  registerEnrollmentListener(events, new DrizzleEnrollmentRepository(db));

  const userRepository = new DrizzleUserRepository(db);
  const hasher = overrides.hasher ?? new Argon2PasswordHasher();
  const tokenService = new CryptoTokenService();
  const files = overrides.files ?? new DatabaseFileStorage(db);
  const authService = new AuthService({
    users: userRepository,
    sessions: new DrizzleSessionRepository(db),
    tokens: new DrizzleAuthTokenRepository(db),
    hasher,
    tokenService,
    notifier: overrides.notifier ?? new EmailNotifier(mailer),
    clock,
    events,
    config: {
      webUrl: env.WEB_URL,
      sessionTtlDays: env.SESSION_TTL_DAYS,
      emailVerificationRequired: env.EMAIL_VERIFICATION_REQUIRED,
    },
  });

  const courseReader = new DrizzleCourseReadRepository(db);
  const curriculumService = new CurriculumService(
    courseReader,
    new DrizzleLearnerProgressReader(db),
  );

  const progressService = new ProgressService(
    new DrizzleProgressRepository(db),
    curriculumService,
    courseReader,
    clock,
  );
  registerProgressListener(events, progressService);

  const assessmentReader = new DrizzleAssessmentReadRepository(db);
  const attemptRepository = new DrizzleAttemptRepository(db);
  const policies = defaultPolicies(curriculumService);
  const attemptService = new AttemptService({
    assessments: assessmentReader,
    attempts: attemptRepository,
    policies,
    graders: defaultGraders(),
    random: overrides.random ?? new CryptoRandom(),
    clock,
    events,
  });
  const evaluationInfo = new EvaluationInfoService({
    assessments: assessmentReader,
    attempts: attemptRepository,
    access: curriculumService,
    policies,
    attemptService,
    clock,
  });

  const auditLog = new DrizzleAuditLog(db);
  const unlockRepository = new DrizzleUnlockRepository(db);
  const unlockService = new UnlockService(unlockRepository, auditLog, DEFAULT_COURSE_SLUG);
  registerUnlockListeners(events, unlockService);
  const projectReader = new DrizzleProjectReadRepository(db);
  const submissionRepository = new DrizzleSubmissionRepository(db);
  const projectService = new ProjectService({
    projects: projectReader,
    submissions: submissionRepository,
    access: curriculumService,
    files,
    clock,
    events,
  });
  const reviewService = new ReviewService({
    projects: projectReader,
    submissions: submissionRepository,
    courseIdForQueue: () => unlockRepository.findCourseId(DEFAULT_COURSE_SLUG),
    clock,
    events,
  });
  registerProjectNotifications(events, {
    mailer,
    submissions: submissionRepository,
    projects: projectReader,
    reviewers: submissionRepository,
    webUrl: env.WEB_URL,
  });

  const reportRepository = new DrizzleContentReportRepository(db);
  const noteService = new NoteService(
    new DrizzleNoteRepository(db),
    curriculumService,
    reportRepository,
    clock,
  );
  const reportService = new ContentReportService(
    reportRepository,
    curriculumService,
    auditLog,
    clock,
    events,
  );
  registerReportNotifications(events, {
    mailer,
    reports: reportRepository,
    admins: reportRepository,
    webUrl: env.WEB_URL,
  });

  const contentAdminService = new ContentAdminService(
    new DrizzleContentAdminRepository(db),
    auditLog,
    DEFAULT_COURSE_SLUG,
  );

  return createApp({
    env,
    sessionReader: authService,
    authController: new AuthController(authService, { secure: env.COOKIE_SECURE }),
    accountController: new AccountController(
      new AccountService({
        accounts: new DrizzleAccountRepository(db),
        users: userRepository,
        hasher,
        tokenService,
        files,
        clock,
      }),
      { secure: env.COOKIE_SECURE },
    ),
    userAdminController: new UserAdminController(
      new UserAdminService(
        new DrizzleUserAccessRepository(db),
        new DrizzleStatsRepository(db),
        auditLog,
        clock,
      ),
    ),
    curriculumController: new CurriculumController(curriculumService),
    contentAdminController: new ContentAdminController(contentAdminService, auditLog),
    learningController: new LearningController(
      evaluationInfo,
      attemptService,
      new HistoryService([attemptRepository, submissionRepository]),
    ),
    evaluationAdminController: new EvaluationAdminController(
      new EvaluationAdminService(
        new DrizzleEvaluationAdminRepository(db, DEFAULT_COURSE_SLUG),
        auditLog,
      ),
    ),
    learnersAdminController: new LearnersAdminController(
      unlockService,
      unlockRepository,
      DEFAULT_COURSE_SLUG,
    ),
    progressController: new ProgressController(progressService),
    projectsController: new ProjectsController(projectService),
    reviewsController: new ReviewsController(reviewService),
    notesController: new NotesController(noteService),
    contentReportsController: new ContentReportsController(reportService),
    projectAdminController: new ProjectAdminController(
      new ProjectAdminService(new DrizzleProjectAdminRepository(db), auditLog, DEFAULT_COURSE_SLUG),
    ),
  });
}
