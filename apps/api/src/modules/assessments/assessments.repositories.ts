import type { CurrentUser, HistoryEntry } from '@mia/shared';
import type { WeekRef } from '../curriculum/curriculum.types.js';
import type {
  AttemptGrading,
  AttemptStats,
  NewAttempt,
  QuizRecord,
  StoredAttempt,
} from './assessments.types.js';

export interface QuizReadRepository {
  findPublishedQuizForWeek(weekId: string): Promise<QuizRecord | null>;
  findAssessment(id: string): Promise<QuizRecord | null>;
}

export interface AttemptRepository {
  create(attempt: NewAttempt): Promise<string>;
  find(id: string): Promise<StoredAttempt | null>;
  /** Enregistre la correction si la tentative n'est pas déjà corrigée ; renvoie false sinon. */
  saveGrading(id: string, grading: AttemptGrading): Promise<boolean>;
  stats(userId: string, assessmentId: string): Promise<AttemptStats>;
  history(userId: string, limit: number): Promise<HistoryEntry[]>;
}

/** Vérification d'accès à une semaine, fournie par le module parcours. */
export interface WeekAccessChecker {
  checkWeekAccess(weekId: string, viewer: CurrentUser): Promise<WeekRef>;
}
