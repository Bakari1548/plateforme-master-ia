import type { BlockRecord, CourseRecord, WeekDetailRecord } from './curriculum.types.js';

/** Lecture du contenu de la formation. */
export interface CourseReadRepository {
  findCourse(slug: string): Promise<CourseRecord | null>;
  /** Blocs triés par numéro, avec leurs semaines triées (brouillons compris : le service filtre). */
  listBlocksWithWeeks(courseId: string): Promise<BlockRecord[]>;
  findWeekByNumber(courseId: string, number: number): Promise<WeekDetailRecord | null>;
}

/** Ce qu'il faut savoir de l'avancement d'un apprenant pour afficher le parcours. */
export interface LearnerProgressReader {
  unlockedBlockIds(userId: string, courseId: string): Promise<Set<string>>;
  completedWeekIds(userId: string, courseId: string): Promise<Set<string>>;
}

export interface EnrollmentRepository {
  /** Inscrit l'utilisateur et ouvre le premier bloc ; sans effet si c'est déjà fait. */
  enroll(userId: string, courseSlug: string, firstBlockNumber: number): Promise<void>;
}
