import type {
  BlockRecord,
  BlockRef,
  EvaluationState,
  CourseRecord,
  WeekDetailRecord,
  WeekProgressRecord,
  WeekRef,
} from './curriculum.types.js';

/** Une semaine a-t-elle un quiz publié ? (sinon, le TP suffit pour la terminer : RG-02). */
export interface QuizPresenceReader {
  hasPublishedQuiz(weekId: string): Promise<boolean>;
}

/** Lecture du contenu de la formation. */
export interface CourseReadRepository extends QuizPresenceReader {
  findCourse(slug: string): Promise<CourseRecord | null>;
  /** Blocs triés par numéro, avec leurs semaines triées (brouillons compris : le service filtre). */
  listBlocksWithWeeks(courseId: string): Promise<BlockRecord[]>;
  findWeekByNumber(courseId: string, number: number): Promise<WeekDetailRecord | null>;
  findWeekRefById(weekId: string): Promise<WeekRef | null>;
  findBlockRef(blockId: string): Promise<BlockRef | null>;
  findBlockByNumber(courseId: string, number: number): Promise<BlockRef | null>;
}

/** Ce qu'il faut savoir de l'avancement d'un apprenant pour afficher le parcours. */
export interface LearnerProgressReader {
  unlockedBlockIds(userId: string, courseId: string): Promise<Set<string>>;
  completedWeekIds(userId: string, courseId: string): Promise<Set<string>>;
  weekProgress(userId: string, weekId: string): Promise<WeekProgressRecord | null>;
  /** Cours de la semaine que l'apprenant a marqués comme terminés. */
  completedLessonIds(userId: string, weekId: string): Promise<Set<string>>;
  evaluationState(userId: string, courseId: string): Promise<EvaluationState>;
}

export interface EnrollmentRepository {
  /** Inscrit l'utilisateur et ouvre le premier bloc ; sans effet si c'est déjà fait. */
  enroll(userId: string, courseSlug: string, firstBlockNumber: number): Promise<void>;
}
