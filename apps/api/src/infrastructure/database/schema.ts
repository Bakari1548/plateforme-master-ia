/**
 * Schéma de la base PostgreSQL (Drizzle ORM) — 25 tables, 14 énumérations.
 * Il reprend le modèle de données du dossier de conception. Les noms de colonnes sont convertis
 * automatiquement en snake_case (option `casing` de Drizzle).
 */
import { relations, sql } from 'drizzle-orm';
import {
  boolean,
  customType,
  index,
  integer,
  jsonb,
  pgEnum,
  pgTable,
  primaryKey,
  real,
  text,
  timestamp,
  uniqueIndex,
  uuid,
  varchar,
} from 'drizzle-orm/pg-core';

const createdAt = () => timestamp({ withTimezone: true }).notNull().defaultNow();
const updatedAt = () =>
  timestamp({ withTimezone: true })
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date());
const id = () => uuid().primaryKey().defaultRandom();
/** Données binaires (rapports PDF). */
const bytea = customType<{ data: Buffer; driverData: Buffer }>({ dataType: () => 'bytea' });

// ---------- Énumérations ----------

export const roleEnum = pgEnum('role', ['LEARNER', 'REVIEWER', 'ADMIN']);
export const userStatusEnum = pgEnum('user_status', ['PENDING_VERIFICATION', 'ACTIVE', 'DISABLED']);
export const authTokenTypeEnum = pgEnum('auth_token_type', [
  'EMAIL_VERIFICATION',
  'PASSWORD_RESET',
]);
/** SOLO : l'auto-évaluation suffit ; REVIEWER_REQUIRED : un correcteur doit valider (RG-08). */
export const reviewModeEnum = pgEnum('review_mode', ['SOLO', 'REVIEWER_REQUIRED']);
export const contentStatusEnum = pgEnum('content_status', ['DRAFT', 'PUBLISHED']);
export const resourceTypeEnum = pgEnum('resource_type', [
  'COURSE',
  'BOOK',
  'VIDEO',
  'ARTICLE',
  'TOOL',
  'OTHER',
]);
export const questionTypeEnum = pgEnum('question_type', [
  'SINGLE_CHOICE',
  'MULTIPLE_CHOICE',
  'TRUE_FALSE',
  'NUMERIC',
]);
export const questionUsageEnum = pgEnum('question_usage', ['QUIZ', 'EXAM', 'DIAGNOSTIC']);
export const difficultyEnum = pgEnum('difficulty', ['EASY', 'MEDIUM', 'HARD']);
export const assessmentTypeEnum = pgEnum('assessment_type', ['QUIZ', 'DIAGNOSTIC', 'EXAM']);
export const unlockReasonEnum = pgEnum('unlock_reason', ['AUTOMATIC', 'MANUAL']);
export const submissionStatusEnum = pgEnum('submission_status', [
  'DRAFT',
  'SUBMITTED',
  'IN_REVIEW',
  'CHANGES_REQUESTED',
  'VALIDATED',
]);
export const reviewTypeEnum = pgEnum('review_type', ['SELF', 'REVIEWER']);
export const reportStatusEnum = pgEnum('report_status', ['OPEN', 'FIXED', 'REJECTED']);

// ---------- Comptes et authentification ----------

export const users = pgTable(
  'users',
  {
    id: id(),
    name: varchar({ length: 80 }).notNull(),
    email: varchar({ length: 254 }).notNull(),
    passwordHash: text().notNull(),
    status: userStatusEnum().notNull().default('PENDING_VERIFICATION'),
    emailVerifiedAt: timestamp({ withTimezone: true }),
    avatarUrl: text(),
    educationLevel: varchar({ length: 120 }),
    goal: text(),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [uniqueIndex('users_email_key').on(t.email)],
);

export const userRoles = pgTable(
  'user_roles',
  {
    userId: uuid()
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    role: roleEnum().notNull(),
  },
  (t) => [primaryKey({ columns: [t.userId, t.role] })],
);

export const sessions = pgTable(
  'sessions',
  {
    /** Empreinte (SHA-256) du jeton de session, jamais le jeton lui-même. */
    id: varchar({ length: 64 }).primaryKey(),
    userId: uuid()
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    expiresAt: timestamp({ withTimezone: true }).notNull(),
    userAgent: varchar({ length: 255 }),
    createdAt: createdAt(),
  },
  (t) => [index('sessions_user_id_idx').on(t.userId)],
);

export const authTokens = pgTable(
  'auth_tokens',
  {
    id: id(),
    userId: uuid()
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    type: authTokenTypeEnum().notNull(),
    tokenHash: varchar({ length: 64 }).notNull(),
    expiresAt: timestamp({ withTimezone: true }).notNull(),
    usedAt: timestamp({ withTimezone: true }),
    createdAt: createdAt(),
  },
  (t) => [
    uniqueIndex('auth_tokens_token_hash_key').on(t.tokenHash),
    index('auth_tokens_user_type_idx').on(t.userId, t.type),
  ],
);

// ---------- Formation et contenu ----------

export const courses = pgTable(
  'courses',
  {
    id: id(),
    slug: varchar({ length: 80 }).notNull(),
    title: varchar({ length: 200 }).notNull(),
    description: text().notNull(),
    reviewMode: reviewModeEnum().notNull().default('SOLO'),
    status: contentStatusEnum().notNull().default('DRAFT'),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [uniqueIndex('courses_slug_key').on(t.slug)],
);

export const enrollments = pgTable(
  'enrollments',
  {
    id: id(),
    userId: uuid()
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    courseId: uuid()
      .notNull()
      .references(() => courses.id, { onDelete: 'cascade' }),
    enrolledAt: createdAt(),
    completedAt: timestamp({ withTimezone: true }),
  },
  (t) => [uniqueIndex('enrollments_user_course_key').on(t.userId, t.courseId)],
);

export const blocks = pgTable(
  'blocks',
  {
    id: id(),
    courseId: uuid()
      .notNull()
      .references(() => courses.id, { onDelete: 'cascade' }),
    /** 0 à 6. */
    number: integer().notNull(),
    title: varchar({ length: 200 }).notNull(),
    objective: text().notNull(),
    hasProject: boolean().notNull().default(false),
    status: contentStatusEnum().notNull().default('DRAFT'),
  },
  (t) => [uniqueIndex('blocks_course_number_key').on(t.courseId, t.number)],
);

export const weeks = pgTable(
  'weeks',
  {
    id: id(),
    blockId: uuid()
      .notNull()
      .references(() => blocks.id, { onDelete: 'cascade' }),
    /** 1 à 50, numérotation globale du parcours. */
    number: integer().notNull(),
    title: varchar({ length: 200 }).notNull(),
    objective: text().notNull(),
    /** Énoncé du TP guidé. La leçon est découpée en cours (table lessons). */
    labMarkdown: text().notNull().default(''),
    estimatedHours: integer(),
    version: integer().notNull().default(1),
    status: contentStatusEnum().notNull().default('DRAFT'),
    updatedAt: updatedAt(),
  },
  (t) => [uniqueIndex('weeks_block_number_key').on(t.blockId, t.number)],
);

export const resources = pgTable(
  'resources',
  {
    id: id(),
    weekId: uuid()
      .notNull()
      .references(() => weeks.id, { onDelete: 'cascade' }),
    title: varchar({ length: 200 }).notNull(),
    url: text().notNull(),
    type: resourceTypeEnum().notNull(),
    /** Code ISO, par exemple « fr » ou « en ». */
    language: varchar({ length: 8 }).notNull(),
    position: integer().notNull(),
  },
  (t) => [index('resources_week_id_idx').on(t.weekId)],
);

/**
 * Cours d'une semaine (Cours 1, Cours 2…) : chacun traite une notion, dans l'ordre conseillé
 * donné par `position`. Toute modification incrémente sa version et celle de la semaine.
 */
export const lessons = pgTable(
  'lessons',
  {
    id: id(),
    weekId: uuid()
      .notNull()
      .references(() => weeks.id, { onDelete: 'cascade' }),
    position: integer().notNull(),
    title: varchar({ length: 200 }).notNull(),
    estimatedMinutes: integer(),
    contentMarkdown: text().notNull().default(''),
    /** Résumé audio (adresse R2, durée, transcription), posé par l'import. */
    audio: jsonb().$type<{ url: string; durationSeconds: number; transcript: string }>(),
    /** Vidéo d'introduction (adresse R2, durée, taille, sous-titres WebVTT), posée par l'import. */
    video: jsonb().$type<{
      url: string;
      durationSeconds: number;
      sizeBytes: number;
      subtitlesVtt: string;
    }>(),
    version: integer().notNull().default(1),
    updatedAt: updatedAt(),
  },
  (t) => [index('lessons_week_id_idx').on(t.weekId)],
);

/** Cours marqués comme terminés par un apprenant (une semaine se termine quand tous le sont). */
export const lessonProgress = pgTable(
  'lesson_progress',
  {
    userId: uuid()
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    lessonId: uuid()
      .notNull()
      .references(() => lessons.id, { onDelete: 'cascade' }),
    completedAt: createdAt(),
  },
  (t) => [primaryKey({ columns: [t.userId, t.lessonId] })],
);

export const exercises = pgTable(
  'exercises',
  {
    id: id(),
    weekId: uuid()
      .notNull()
      .references(() => weeks.id, { onDelete: 'cascade' }),
    /** Cours après lequel l'exercice s'affiche ; nul : exercice de la semaine, sans cours. */
    lessonId: uuid().references(() => lessons.id, { onDelete: 'set null' }),
    position: integer().notNull(),
    statementMarkdown: text().notNull(),
    solutionMarkdown: text().notNull(),
    version: integer().notNull().default(1),
  },
  (t) => [index('exercises_week_id_idx').on(t.weekId)],
);

// ---------- Évaluations ----------

export const questions = pgTable(
  'questions',
  {
    id: id(),
    /** Vide pour les questions du test de diagnostic. */
    weekId: uuid().references(() => weeks.id, { onDelete: 'set null' }),
    usage: questionUsageEnum().notNull(),
    /** Par exemple « algèbre linéaire » : sert au tirage des examens et aux rapports. */
    theme: varchar({ length: 120 }).notNull(),
    difficulty: difficultyEnum().notNull().default('MEDIUM'),
    type: questionTypeEnum().notNull(),
    prompt: text().notNull(),
    /** [{ id, text }] pour les questions à choix. */
    choices: jsonb().$type<{ id: string; text: string }[]>(),
    /** Identifiant(s) de choix, booléen ou nombre. */
    correctAnswer: jsonb().$type<string | string[] | boolean | number>().notNull(),
    /** Tolérance pour les réponses numériques. */
    tolerance: real(),
    explanation: text().notNull(),
    version: integer().notNull().default(1),
    isActive: boolean().notNull().default(true),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [index('questions_week_usage_idx').on(t.weekId, t.usage)],
);

export const assessments = pgTable(
  'assessments',
  {
    id: id(),
    type: assessmentTypeEnum().notNull(),
    title: varchar({ length: 200 }).notNull(),
    /** Examens de bilan. */
    blockId: uuid().references(() => blocks.id, { onDelete: 'cascade' }),
    /** Quiz hebdomadaires. */
    weekId: uuid().references(() => weeks.id, { onDelete: 'cascade' }),
    /** Pourcentage de réussite (RG-02, RG-05). */
    passThreshold: integer().notNull(),
    durationMinutes: integer(),
    /** 48 h pour les examens (RG-06). */
    retryDelayHours: integer(),
    /** [{ theme, count }] : tirage au hasard pour les examens. */
    drawRules: jsonb().$type<{ theme: string; count: number }[]>(),
    status: contentStatusEnum().notNull().default('DRAFT'),
  },
  (t) => [
    index('assessments_block_id_idx').on(t.blockId),
    index('assessments_week_id_idx').on(t.weekId),
  ],
);

export const assessmentQuestions = pgTable(
  'assessment_questions',
  {
    assessmentId: uuid()
      .notNull()
      .references(() => assessments.id, { onDelete: 'cascade' }),
    questionId: uuid()
      .notNull()
      .references(() => questions.id, { onDelete: 'cascade' }),
    position: integer().notNull(),
  },
  (t) => [primaryKey({ columns: [t.assessmentId, t.questionId] })],
);

export const attempts = pgTable(
  'attempts',
  {
    id: id(),
    userId: uuid()
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    assessmentId: uuid()
      .notNull()
      .references(() => assessments.id, { onDelete: 'cascade' }),
    startedAt: createdAt(),
    /** Fin du temps imparti pour un examen, vérifiée côté serveur. */
    expiresAt: timestamp({ withTimezone: true }),
    submittedAt: timestamp({ withTimezone: true }),
    scorePercent: real(),
    passed: boolean(),
  },
  (t) => [index('attempts_user_assessment_idx').on(t.userId, t.assessmentId)],
);

export const attemptAnswers = pgTable(
  'attempt_answers',
  {
    id: id(),
    attemptId: uuid()
      .notNull()
      .references(() => attempts.id, { onDelete: 'cascade' }),
    questionId: uuid()
      .notNull()
      .references(() => questions.id, { onDelete: 'restrict' }),
    questionVersion: integer().notNull(),
    /** Copie figée de la question : les scores passés ne changent pas (RG-12). */
    questionSnapshot: jsonb().notNull(),
    position: integer().notNull(),
    answer: jsonb(),
    isCorrect: boolean(),
  },
  (t) => [uniqueIndex('attempt_answers_attempt_question_key').on(t.attemptId, t.questionId)],
);

// ---------- Progression ----------

export const weekProgress = pgTable(
  'week_progress',
  {
    userId: uuid()
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    weekId: uuid()
      .notNull()
      .references(() => weeks.id, { onDelete: 'cascade' }),
    labDone: boolean().notNull().default(false),
    quizPassed: boolean().notNull().default(false),
    bestQuizScore: real(),
    completedAt: timestamp({ withTimezone: true }),
    updatedAt: updatedAt(),
  },
  (t) => [primaryKey({ columns: [t.userId, t.weekId] })],
);

export const blockUnlocks = pgTable(
  'block_unlocks',
  {
    id: id(),
    userId: uuid()
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    blockId: uuid()
      .notNull()
      .references(() => blocks.id, { onDelete: 'cascade' }),
    reason: unlockReasonEnum().notNull(),
    /** Administrateur, si ouverture manuelle (RG-11). */
    grantedById: uuid().references(() => users.id, { onDelete: 'set null' }),
    unlockedAt: createdAt(),
  },
  (t) => [uniqueIndex('block_unlocks_user_block_key').on(t.userId, t.blockId)],
);

// ---------- Projets ----------

export const projects = pgTable(
  'projects',
  {
    id: id(),
    blockId: uuid()
      .notNull()
      .references(() => blocks.id, { onDelete: 'cascade' }),
    title: varchar({ length: 200 }).notNull(),
    statementMarkdown: text().notNull(),
    deliverables: text().notNull(),
    /** Note minimale sur 100 (RG-07). */
    passScore: integer().notNull().default(60),
    /** Visible des apprenants une fois publié (avec au moins un critère). */
    status: contentStatusEnum().notNull().default('DRAFT'),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  // Un seul projet par bloc (blocs 2, 3 et 6).
  (t) => [uniqueIndex('projects_block_id_key').on(t.blockId)],
);

export const rubricCriteria = pgTable('rubric_criteria', {
  id: id(),
  projectId: uuid()
    .notNull()
    .references(() => projects.id, { onDelete: 'cascade' }),
  label: varchar({ length: 200 }).notNull(),
  description: text(),
  maxPoints: integer().notNull(),
  /** Un zéro sur ce critère empêche la validation. */
  required: boolean().notNull().default(false),
  position: integer().notNull(),
});

export const submissions = pgTable(
  'submissions',
  {
    id: id(),
    projectId: uuid()
      .notNull()
      .references(() => projects.id, { onDelete: 'cascade' }),
    userId: uuid()
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    version: integer().notNull(),
    githubUrl: text().notNull(),
    /** Clé du rapport PDF dans le stockage de fichiers. */
    reportFileKey: text(),
    demoUrl: text(),
    status: submissionStatusEnum().notNull().default('DRAFT'),
    submittedAt: timestamp({ withTimezone: true }),
    createdAt: createdAt(),
  },
  (t) => [uniqueIndex('submissions_project_user_version_key').on(t.projectId, t.userId, t.version)],
);

/**
 * Fichiers envoyés (rapports PDF), stockés en base derrière l'interface FileStorage : le disque
 * d'un service gratuit Render est effacé à chaque redémarrage. Un stockage S3 peut le remplacer
 * sans toucher au métier.
 */
export const storedFiles = pgTable('stored_files', {
  key: varchar({ length: 200 }).primaryKey(),
  fileName: varchar({ length: 255 }).notNull(),
  contentType: varchar({ length: 100 }).notNull(),
  size: integer().notNull(),
  data: bytea().notNull(),
  createdAt: createdAt(),
});

export const reviews = pgTable('reviews', {
  id: id(),
  submissionId: uuid()
    .notNull()
    .references(() => submissions.id, { onDelete: 'cascade' }),
  /** Nul quand le compte de l'auteur a été supprimé : la correction reste pour l'apprenant. */
  authorId: uuid().references(() => users.id, { onDelete: 'set null' }),
  type: reviewTypeEnum().notNull(),
  comment: text(),
  totalScore: real().notNull(),
  createdAt: createdAt(),
});

export const reviewScores = pgTable(
  'review_scores',
  {
    reviewId: uuid()
      .notNull()
      .references(() => reviews.id, { onDelete: 'cascade' }),
    criterionId: uuid()
      .notNull()
      .references(() => rubricCriteria.id, { onDelete: 'cascade' }),
    points: real().notNull(),
  },
  (t) => [primaryKey({ columns: [t.reviewId, t.criterionId] })],
);

// ---------- Fiches, signalements, journal ----------

export const notes = pgTable(
  'notes',
  {
    id: id(),
    userId: uuid()
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    weekId: uuid()
      .notNull()
      .references(() => weeks.id, { onDelete: 'cascade' }),
    contentMarkdown: text().notNull(),
    updatedAt: updatedAt(),
  },
  (t) => [uniqueIndex('notes_user_week_key').on(t.userId, t.weekId)],
);

export const reports = pgTable(
  'reports',
  {
    id: id(),
    userId: uuid()
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    weekId: uuid().references(() => weeks.id, { onDelete: 'set null' }),
    lessonId: uuid().references(() => lessons.id, { onDelete: 'set null' }),
    questionId: uuid().references(() => questions.id, { onDelete: 'set null' }),
    exerciseId: uuid().references(() => exercises.id, { onDelete: 'set null' }),
    message: text().notNull(),
    status: reportStatusEnum().notNull().default('OPEN'),
    resolvedById: uuid().references(() => users.id, { onDelete: 'set null' }),
    resolutionNote: text(),
    createdAt: createdAt(),
    resolvedAt: timestamp({ withTimezone: true }),
  },
  (t) => [index('reports_status_idx').on(t.status)],
);

export const auditLogs = pgTable(
  'audit_logs',
  {
    id: id(),
    /** Nul quand le compte de l'auteur a été supprimé : l'action reste au journal. */
    actorId: uuid().references(() => users.id, { onDelete: 'set null' }),
    /** Par exemple « BLOCK_UNLOCKED_MANUALLY ». */
    action: varchar({ length: 80 }).notNull(),
    entityType: varchar({ length: 80 }).notNull(),
    entityId: varchar({ length: 80 }).notNull(),
    details: jsonb(),
    createdAt: createdAt(),
  },
  (t) => [index('audit_logs_entity_idx').on(t.entityType, t.entityId)],
);

// ---------- Relations (pour les requêtes avec jointures) ----------

export const usersRelations = relations(users, ({ many }) => ({
  roles: many(userRoles),
  sessions: many(sessions),
}));

export const userRolesRelations = relations(userRoles, ({ one }) => ({
  user: one(users, { fields: [userRoles.userId], references: [users.id] }),
}));

export const sessionsRelations = relations(sessions, ({ one }) => ({
  user: one(users, { fields: [sessions.userId], references: [users.id] }),
}));

/** Utile aux tests d'intégration : liste des tables à vider, enfants d'abord. */
export const ALL_TABLES_SQL = sql.raw(
  [
    'audit_logs',
    'reports',
    'notes',
    'review_scores',
    'reviews',
    'submissions',
    'stored_files',
    'rubric_criteria',
    'projects',
    'block_unlocks',
    'lesson_progress',
    'week_progress',
    'attempt_answers',
    'attempts',
    'assessment_questions',
    'assessments',
    'questions',
    'exercises',
    'lessons',
    'resources',
    'weeks',
    'blocks',
    'enrollments',
    'courses',
    'auth_tokens',
    'sessions',
    'user_roles',
    'users',
  ].join(', '),
);
