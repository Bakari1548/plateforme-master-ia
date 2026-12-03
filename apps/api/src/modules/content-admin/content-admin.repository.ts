import type {
  BlockUpdateInput,
  BundleExercise,
  BundleLesson,
  ContentStatus,
  LessonDto,
  LessonInput,
  ExerciseDto,
  ExerciseInput,
  DrawRule,
  QuestionInput,
  QuizBundle,
  ResourceDto,
  ResourceInput,
} from '@mia/shared';

export interface AdminBlock {
  id: string;
  courseId: string;
  number: number;
}

export interface AdminWeek {
  id: string;
  courseId: string;
  blockId: string;
  number: number;
  version: number;
}

export interface NewWeek {
  blockId: string;
  number: number;
  title: string;
  objective: string;
  estimatedHours: number | null;
  labMarkdown: string;
  status: ContentStatus;
}

/** Cours tel que l'administration le voit (sans l'avancement d'un apprenant). */
export type AdminLesson = Omit<LessonDto, 'completed'>;

export type WeekPatch = Partial<Omit<NewWeek, 'blockId'>> & { version?: number };

/** État actuel d'une semaine, pour comparer avec un fichier d'import. */
export interface ImportableWeek {
  id: string;
  blockId: string;
  number: number;
  title: string;
  objective: string;
  estimatedHours: number | null;
  labMarkdown: string;
  version: number;
  resources: ResourceInput[];
  /** Cours dans l'ordre, chacun avec ses exercices. */
  lessons: BundleLesson[];
  /** Exercices de la semaine sans cours. */
  exercises: BundleExercise[];
  /** Quiz actuel (questions actives dans l'ordre), ou null s'il n'y en a pas. */
  quiz: QuizBundle | null;
}

export interface ImportPlanItem {
  action: 'CREATE' | 'UPDATE';
  weekId: string | null;
  data: NewWeek & { version: number };
  resources: ResourceInput[];
  lessons: BundleLesson[];
  exercises: BundleExercise[];
  /** Quiz à synchroniser ; null : le fichier n'en contient pas, le quiz existant n'est pas touché. */
  quiz: QuizBundle | null;
}

/** Réglages et questions d'un diagnostic ou d'un examen, tels qu'à l'import (pour comparer). */
export interface ImportableAssessment {
  passThreshold: number;
  durationMinutes: number | null;
  retryDelayHours: number | null;
  drawRules: DrawRule[] | null;
  /** Dans l'ordre ; `weekNumber` renseigné pour les questions d'examen rattachées à une semaine. */
  questions: QuestionInput[];
}

export interface AssessmentImportItem extends ImportableAssessment {
  type: 'DIAGNOSTIC' | 'EXAM';
  blockId: string;
  blockNumber: number;
  /** Une nouvelle évaluation arrive en brouillon ; une existante garde son statut. */
  title: string;
}

/** Écritures de l'administration du contenu (ADM-01, ADM-05). */
export interface ContentAdminRepository {
  findCourseId(slug: string): Promise<string | null>;
  findBlock(id: string): Promise<AdminBlock | null>;
  blockIdsByNumber(courseId: string): Promise<Map<number, string>>;
  updateBlock(id: string, patch: BlockUpdateInput): Promise<void>;

  findWeek(id: string): Promise<AdminWeek | null>;
  /** Vrai si une autre semaine de la formation porte déjà ce numéro. */
  isWeekNumberTaken(courseId: string, number: number, exceptWeekId?: string): Promise<boolean>;
  createWeek(week: NewWeek): Promise<string>;
  updateWeek(id: string, patch: WeekPatch): Promise<void>;
  deleteWeek(id: string): Promise<void>;

  findResourceWeekId(resourceId: string): Promise<string | null>;
  createResource(weekId: string, input: ResourceInput): Promise<ResourceDto>;
  updateResource(id: string, input: ResourceInput): Promise<ResourceDto>;
  deleteResource(id: string): Promise<void>;

  findLesson(id: string): Promise<{ weekId: string; version: number } | null>;
  /** Identifiants des cours d'une semaine, dans l'ordre. */
  lessonIds(weekId: string): Promise<string[]>;
  /** Ajoute un cours à la fin de la semaine. */
  createLesson(weekId: string, input: LessonInput): Promise<AdminLesson>;
  updateLesson(id: string, input: LessonInput, version: number): Promise<AdminLesson>;
  /** Supprime un cours et renumérote les suivants ; ses exercices deviennent des exercices de la semaine. */
  deleteLesson(id: string): Promise<void>;
  /** Range les cours dans l'ordre donné (tous les cours de la semaine). */
  reorderLessons(weekId: string, lessonIds: string[]): Promise<void>;

  findExercise(id: string): Promise<{ weekId: string; version: number } | null>;
  createExercise(weekId: string, input: ExerciseInput): Promise<ExerciseDto>;
  updateExercise(id: string, input: ExerciseInput, version: number): Promise<ExerciseDto>;
  deleteExercise(id: string): Promise<void>;

  findWeeksForImport(courseId: string, numbers: number[]): Promise<Map<number, ImportableWeek>>;
  /** Numéro de bloc de chaque semaine existante (pour rattacher les questions d'examen). */
  weekBlockNumbers(courseId: string): Promise<Map<number, number>>;
  /** Diagnostic et examens actuels, par numéro de bloc. */
  findAssessmentsForImport(
    courseId: string,
  ): Promise<{ diagnostic: ImportableAssessment | null; exams: Map<number, ImportableAssessment> }>;
  /** Applique tout le plan dans une seule transaction : tout ou rien. */
  applyImport(plan: ImportPlanItem[], assessments: AssessmentImportItem[]): Promise<void>;
}
