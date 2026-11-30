import type { AnswerValue, AssessmentType, CurrentUser, HistoryEntry } from '@mia/shared';
import type { BlockRef, WeekRef } from '../curriculum/curriculum.types.js';
import type {
  AssessmentRecord,
  AttemptGrading,
  AttemptStats,
  NewAttempt,
  StoredAttempt,
} from './assessments.types.js';

export interface AssessmentReadRepository {
  findPublishedQuizForWeek(weekId: string): Promise<AssessmentRecord | null>;
  /** Diagnostic (rattaché au bloc 0) ou examen de bilan publié d'un bloc. */
  findPublishedForBlock(
    type: Exclude<AssessmentType, 'QUIZ'>,
    blockId: string,
  ): Promise<AssessmentRecord | null>;
  findAssessment(id: string): Promise<AssessmentRecord | null>;
}

/** Ancien nom. */
export type QuizReadRepository = AssessmentReadRepository;

export interface AttemptRepository {
  create(attempt: NewAttempt): Promise<string>;
  find(id: string): Promise<StoredAttempt | null>;
  /** Enregistre une réponse d'une tentative non corrigée ; renvoie false si elle est déjà corrigée. */
  saveAnswer(attemptId: string, questionId: string, answer: AnswerValue | null): Promise<boolean>;
  /** Enregistre la correction si la tentative n'est pas déjà corrigée ; renvoie false sinon. */
  saveGrading(id: string, grading: AttemptGrading): Promise<boolean>;
  stats(userId: string, assessmentId: string): Promise<AttemptStats>;
  history(userId: string, limit: number): Promise<HistoryEntry[]>;
}

/** Vérifications d'accès fournies par le module parcours (semaine ou bloc ouvert). */
export interface WeekAccessChecker {
  checkWeekAccess(weekId: string, viewer: CurrentUser): Promise<WeekRef>;
}

export interface EvaluationAccess extends WeekAccessChecker {
  checkBlockAccess(blockId: string, viewer: CurrentUser): Promise<BlockRef>;
  /** Bloc d'une formation par son numéro, après vérification de l'accès. */
  resolveBlock(slug: string, number: number, viewer: CurrentUser): Promise<BlockRef>;
}
