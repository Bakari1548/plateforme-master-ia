import type { CurrentUser } from '@mia/shared';
import { beforeEach, describe, expect, it } from 'vitest';
import { FixedClock } from '../../../test/fakes.js';
import { InMemoryEventBus } from '../../infrastructure/in-memory-event-bus.js';
import { ForbiddenError } from '../../shared/errors.js';
import type { WeekAccessChecker } from '../assessments/assessments.repositories.js';
import type { WeekProgressRecord } from '../curriculum/curriculum.types.js';
import { type ProgressRepository, ProgressService, registerProgressListener } from './progress.js';

const learner: CurrentUser = {
  id: 'u1',
  name: 'Awa',
  email: 'a@b.sn',
  roles: ['LEARNER'],
  emailVerified: true,
};

class FakeProgress implements ProgressRepository {
  readonly rows = new Map<string, WeekProgressRecord>();
  /** Cours par semaine, et cours terminés (« utilisateur:cours »). */
  readonly lessons = new Map<string, string[]>([['w1', ['l1', 'l2']]]);
  readonly done = new Set<string>();
  async lessonWeekId(lessonId: string) {
    for (const [weekId, ids] of this.lessons) if (ids.includes(lessonId)) return weekId;
    return null;
  }
  async setLessonDone(userId: string, lessonId: string, done: boolean) {
    if (done) this.done.add(`${userId}:${lessonId}`);
    else this.done.delete(`${userId}:${lessonId}`);
  }
  async lessonCounts(userId: string, weekId: string) {
    const ids = this.lessons.get(weekId) ?? [];
    return {
      completed: ids.filter((id) => this.done.has(`${userId}:${id}`)).length,
      total: ids.length,
    };
  }
  async find(userId: string, weekId: string) {
    const row = this.rows.get(`${userId}:${weekId}`);
    return row ? { ...row } : null;
  }
  async save(userId: string, weekId: string, progress: WeekProgressRecord) {
    this.rows.set(`${userId}:${weekId}`, { ...progress });
  }
}

describe('ProgressService', () => {
  let repo: FakeProgress;
  let clock: FixedClock;
  let hasQuiz: boolean;
  let locked: boolean;
  let service: ProgressService;

  beforeEach(() => {
    repo = new FakeProgress();
    clock = new FixedClock();
    hasQuiz = true;
    locked = false;
    const access: WeekAccessChecker = {
      checkWeekAccess: async () => {
        if (locked) throw new ForbiddenError('Semaine verrouillée.');
        return {} as never;
      },
    };
    service = new ProgressService(repo, access, { hasPublishedQuiz: async () => hasQuiz }, clock);
  });

  it('une semaine avec quiz demande les cours, le TP et la réussite au quiz (RG-02)', async () => {
    await service.setLessonDone(learner, 'l1', true);
    await service.setLessonDone(learner, 'l2', true);
    expect(await service.setLabDone(learner, 'w1', true)).toEqual({
      lessonsCompleted: 2,
      lessonsTotal: 2,
      labDone: true,
      quizPassed: false,
      bestQuizScore: null,
      completed: false,
    });
    await service.recordQuizResult('u1', 'w1', 80, true);
    const row = await repo.find('u1', 'w1');
    expect(row).toMatchObject({ quizPassed: true, bestQuizScore: 80 });
    expect(row!.completedAt).toEqual(clock.now());
  });

  it('sans quiz publié, les cours et le TP suffisent', async () => {
    hasQuiz = false;
    expect((await service.setLabDone(learner, 'w1', true)).completed).toBe(false);
    await service.setLessonDone(learner, 'l1', true);
    const progress = await service.setLessonDone(learner, 'l2', true);
    expect(progress).toMatchObject({ lessonsCompleted: 2, lessonsTotal: 2, completed: true });
    // Décocher un cours rouvre la semaine.
    expect((await service.setLessonDone(learner, 'l2', false)).completed).toBe(false);
  });

  it('refuse un cours inconnu ou d’une semaine fermée', async () => {
    await expect(service.setLessonDone(learner, 'inconnu', true)).rejects.toThrow(
      'Cours introuvable.',
    );
    locked = true;
    await expect(service.setLessonDone(learner, 'l1', true)).rejects.toBeInstanceOf(ForbiddenError);
    expect(repo.done.size).toBe(0);
  });

  it('garde le meilleur score et une réussite acquise', async () => {
    await service.recordQuizResult('u1', 'w1', 90, true);
    await service.recordQuizResult('u1', 'w1', 40, false);
    expect(await repo.find('u1', 'w1')).toMatchObject({ quizPassed: true, bestQuizScore: 90 });
  });

  it("conserve la date d'achèvement, et l'efface si le TP est décoché", async () => {
    await service.setLessonDone(learner, 'l1', true);
    await service.setLessonDone(learner, 'l2', true);
    await service.recordQuizResult('u1', 'w1', 100, true);
    await service.setLabDone(learner, 'w1', true);
    const first = (await repo.find('u1', 'w1'))!.completedAt;
    clock.advance(60_000);
    await service.recordQuizResult('u1', 'w1', 100, true);
    expect((await repo.find('u1', 'w1'))!.completedAt).toEqual(first);
    expect((await service.setLabDone(learner, 'w1', false)).completed).toBe(false);
    expect((await repo.find('u1', 'w1'))!.completedAt).toBeNull();
  });

  it('refuse de cocher le TP d’une semaine verrouillée', async () => {
    locked = true;
    await expect(service.setLabDone(learner, 'w1', true)).rejects.toBeInstanceOf(ForbiddenError);
  });

  it('réagit à QuizCompleted', async () => {
    const events = new InMemoryEventBus();
    registerProgressListener(events, service);
    await events.publish({
      type: 'QuizCompleted',
      userId: 'u1',
      weekId: 'w1',
      scorePercent: 75,
      passed: true,
      occurredAt: clock.now(),
    });
    expect(await repo.find('u1', 'w1')).toMatchObject({ quizPassed: true, bestQuizScore: 75 });
  });
});
