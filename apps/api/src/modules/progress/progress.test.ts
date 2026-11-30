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

  it('une semaine avec quiz demande le TP et la réussite au quiz (RG-02)', async () => {
    expect(await service.setLabDone(learner, 'w1', true)).toEqual({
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

  it('sans quiz publié, le TP suffit', async () => {
    hasQuiz = false;
    expect((await service.setLabDone(learner, 'w1', true)).completed).toBe(true);
  });

  it('garde le meilleur score et une réussite acquise', async () => {
    await service.recordQuizResult('u1', 'w1', 90, true);
    await service.recordQuizResult('u1', 'w1', 40, false);
    expect(await repo.find('u1', 'w1')).toMatchObject({ quizPassed: true, bestQuizScore: 90 });
  });

  it("conserve la date d'achèvement, et l'efface si le TP est décoché", async () => {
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
