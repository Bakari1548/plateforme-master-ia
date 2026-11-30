import type {
  BlockUpdateInput,
  ContentStatus,
  ExerciseDto,
  ExerciseInput,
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
  lessonMarkdown: string;
  labMarkdown: string;
  status: ContentStatus;
}

export type WeekPatch = Partial<Omit<NewWeek, 'blockId'>> & { version?: number };

/** État actuel d'une semaine, pour comparer avec un fichier d'import. */
export interface ImportableWeek {
  id: string;
  blockId: string;
  number: number;
  title: string;
  objective: string;
  estimatedHours: number | null;
  lessonMarkdown: string;
  labMarkdown: string;
  version: number;
  resources: ResourceInput[];
  exercises: ExerciseInput[];
  /** Quiz actuel (questions actives dans l'ordre), ou null s'il n'y en a pas. */
  quiz: QuizBundle | null;
}

export interface ImportPlanItem {
  action: 'CREATE' | 'UPDATE';
  weekId: string | null;
  data: NewWeek & { version: number };
  resources: ResourceInput[];
  exercises: ExerciseInput[];
  /** Quiz à synchroniser ; null : le fichier n'en contient pas, le quiz existant n'est pas touché. */
  quiz: QuizBundle | null;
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

  findExercise(id: string): Promise<{ weekId: string; version: number } | null>;
  createExercise(weekId: string, input: ExerciseInput): Promise<ExerciseDto>;
  updateExercise(id: string, input: ExerciseInput, version: number): Promise<ExerciseDto>;
  deleteExercise(id: string): Promise<void>;

  findWeeksForImport(courseId: string, numbers: number[]): Promise<Map<number, ImportableWeek>>;
  /** Applique tout le plan dans une seule transaction : tout ou rien. */
  applyImport(plan: ImportPlanItem[]): Promise<void>;
}
