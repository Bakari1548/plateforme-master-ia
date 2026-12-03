import type { CurrentUser, WeekProgressDto } from '@mia/shared';
import { NotFoundError } from '../../shared/errors.js';
import type { EventBus } from '../../shared/events.js';
import type { Clock } from '../../shared/ports.js';
import type { WeekAccessChecker } from '../assessments/assessments.repositories.js';
import type { QuizPresenceReader } from '../curriculum/curriculum.repositories.js';
import type { WeekProgressRecord } from '../curriculum/curriculum.types.js';

export interface ProgressRepository {
  find(userId: string, weekId: string): Promise<WeekProgressRecord | null>;
  save(userId: string, weekId: string, progress: WeekProgressRecord): Promise<void>;
  /** Semaine d'un cours, ou null s'il n'existe pas. */
  lessonWeekId(lessonId: string): Promise<string | null>;
  setLessonDone(userId: string, lessonId: string, done: boolean): Promise<void>;
  /** Cours terminés par l'apprenant et nombre total de cours de la semaine. */
  lessonCounts(userId: string, weekId: string): Promise<{ completed: number; total: number }>;
}

/**
 * Avancement des semaines (PAR-04, RG-02) : une semaine est terminée quand tous ses cours sont
 * marqués comme terminés, que le TP est fait et que le quiz est réussi (au moins le seuil, 70 %
 * par défaut). Sans quiz publié, les cours et le TP suffisent.
 */
export class ProgressService {
  constructor(
    private readonly repo: ProgressRepository,
    private readonly access: WeekAccessChecker,
    private readonly quizzes: QuizPresenceReader,
    private readonly clock: Clock,
  ) {}

  async setLabDone(
    viewer: CurrentUser,
    weekId: string,
    labDone: boolean,
  ): Promise<WeekProgressDto> {
    await this.access.checkWeekAccess(weekId, viewer);
    return this.update(viewer.id, weekId, (current) => ({ ...current, labDone }));
  }

  /** Marque un cours comme terminé (ou non) ; renvoie l'avancement de sa semaine. */
  async setLessonDone(
    viewer: CurrentUser,
    lessonId: string,
    done: boolean,
  ): Promise<WeekProgressDto> {
    const weekId = await this.repo.lessonWeekId(lessonId);
    if (!weekId) throw new NotFoundError('Cours introuvable.');
    await this.access.checkWeekAccess(weekId, viewer);
    await this.repo.setLessonDone(viewer.id, lessonId, done);
    return this.update(viewer.id, weekId, (current) => current);
  }

  /** Réaction à un quiz corrigé : on garde le meilleur score, et une réussite reste acquise. */
  async recordQuizResult(
    userId: string,
    weekId: string,
    scorePercent: number,
    passed: boolean,
  ): Promise<void> {
    await this.update(userId, weekId, (current) => ({
      ...current,
      quizPassed: current.quizPassed || passed,
      bestQuizScore: Math.max(current.bestQuizScore ?? 0, scorePercent),
    }));
  }

  private async update(
    userId: string,
    weekId: string,
    change: (current: WeekProgressRecord) => WeekProgressRecord,
  ): Promise<WeekProgressDto> {
    const current = (await this.repo.find(userId, weekId)) ?? {
      labDone: false,
      quizPassed: false,
      bestQuizScore: null,
      completedAt: null,
    };
    const next = change(current);
    const lessons = await this.repo.lessonCounts(userId, weekId);
    const complete =
      lessons.completed >= lessons.total &&
      next.labDone &&
      (next.quizPassed || !(await this.quizzes.hasPublishedQuiz(weekId)));
    next.completedAt = complete ? (current.completedAt ?? this.clock.now()) : null;
    await this.repo.save(userId, weekId, next);
    return {
      lessonsCompleted: lessons.completed,
      lessonsTotal: lessons.total,
      labDone: next.labDone,
      quizPassed: next.quizPassed,
      bestQuizScore: next.bestQuizScore,
      completed: complete,
    };
  }
}

export function registerProgressListener(events: EventBus, progress: ProgressService): void {
  events.subscribe('QuizCompleted', async ({ userId, weekId, scorePercent, passed }) => {
    await progress.recordQuizResult(userId, weekId, scorePercent, passed);
  });
}
