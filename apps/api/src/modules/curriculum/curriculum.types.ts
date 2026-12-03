import type {
  ContentStatus,
  ExerciseDto,
  LessonDto,
  ResourceDto,
  SubmissionStatus,
} from '@mia/shared';

export interface CourseRecord {
  id: string;
  slug: string;
  title: string;
  description: string;
}

export interface WeekRecord {
  id: string;
  number: number;
  title: string;
  estimatedHours: number | null;
  status: ContentStatus;
}

export interface BlockRecord {
  id: string;
  number: number;
  title: string;
  objective: string;
  hasProject: boolean;
  status: ContentStatus;
  /** Évaluations publiées rattachées au bloc. */
  hasExam: boolean;
  hasDiagnostic: boolean;
  /** Projet publié du bloc. */
  project: { id: string; title: string } | null;
  weeks: WeekRecord[];
}

export interface WeekDetailRecord extends WeekRecord {
  objective: string;
  /** Cours dans l'ordre ; `completed` est propre à chaque apprenant et ajouté par le service. */
  lessons: Omit<LessonDto, 'completed'>[];
  labMarkdown: string;
  version: number;
  updatedAt: Date;
  block: { id: string; number: number; title: string; status: ContentStatus };
  resources: ResourceDto[];
  exercises: ExerciseDto[];
}

/** Référence minimale d'une semaine, pour vérifier l'accès d'un apprenant. */
export interface WeekRef {
  id: string;
  number: number;
  status: ContentStatus;
  courseId: string;
  block: { id: string; number: number; status: ContentStatus };
}

/** Référence minimale d'un bloc, pour l'examen de bilan et l'ouverture des blocs. */
export interface BlockRef {
  id: string;
  number: number;
  status: ContentStatus;
  hasProject: boolean;
  courseId: string;
}

/** Résultats d'évaluation qui s'affichent sur le parcours. */
export interface EvaluationState {
  diagnosticDone: boolean;
  passedExamBlockIds: Set<string>;
  /** Statut de mon dernier dépôt, par projet. */
  submissionStatusByProject: Map<string, SubmissionStatus>;
}

export interface WeekProgressRecord {
  labDone: boolean;
  quizPassed: boolean;
  bestQuizScore: number | null;
  completedAt: Date | null;
}
