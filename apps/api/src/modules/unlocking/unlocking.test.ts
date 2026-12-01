import type { CurrentUser } from '@mia/shared';
import { beforeEach, describe, expect, it } from 'vitest';
import { InMemoryEventBus } from '../../infrastructure/in-memory-event-bus.js';
import { NotFoundError } from '../../shared/errors.js';
import type { AuditEntry, AuditLog } from '../audit/audit.js';
import type { BlockRef } from '../curriculum/curriculum.types.js';
import { type UnlockRepository, UnlockService, registerUnlockListeners } from './unlocking.js';

const admin: CurrentUser = {
  id: 'admin',
  name: 'Admin',
  email: 'admin@b.sn',
  roles: ['ADMIN'],
  emailVerified: true,
};

const block = (number: number, hasProject = false): BlockRef => ({
  id: `b${number}`,
  number,
  status: 'PUBLISHED',
  hasProject,
  courseId: 'c',
});

class FakeUnlocks implements UnlockRepository {
  readonly blocks = [block(0), block(1), block(2, true), block(3, true)];
  readonly opened: { userId: string; blockId: string; reason: string }[] = [];
  readonly passedExams = new Set<string>();
  readonly validatedProjects = new Set<string>();
  async hasPassedExam(_userId: string, blockId: string) {
    return this.passedExams.has(blockId);
  }
  async hasValidatedProject(_userId: string, blockId: string) {
    return this.validatedProjects.has(blockId);
  }
  async findCourseId(slug: string) {
    return slug === 'parcours' ? 'c' : null;
  }
  async findBlock(id: string) {
    return this.blocks.find((b) => b.id === id) ?? null;
  }
  async findBlockByNumber(_c: string, number: number) {
    return this.blocks.find((b) => b.number === number) ?? null;
  }
  async userExists(id: string) {
    return id === 'u1';
  }
  async unlock(userId: string, blockId: string, reason: 'AUTOMATIC' | 'MANUAL') {
    if (this.opened.some((o) => o.userId === userId && o.blockId === blockId)) return false;
    this.opened.push({ userId, blockId, reason });
    return true;
  }
}

describe('UnlockService (RG-10, RG-11)', () => {
  let repo: FakeUnlocks;
  let audit: AuditEntry[];
  let service: UnlockService;

  beforeEach(() => {
    repo = new FakeUnlocks();
    audit = [];
    const log: AuditLog = {
      record: async (entry: AuditEntry) => {
        audit.push(entry);
      },
      list: async () => [],
    } as unknown as AuditLog;
    service = new UnlockService(repo, log, 'parcours');
  });

  it('le diagnostic ouvre le bloc 1 ; un examen réussi ouvre le bloc suivant', async () => {
    const events = new InMemoryEventBus();
    registerUnlockListeners(events, service);
    await events.publish({ type: 'DiagnosticCompleted', userId: 'u1', occurredAt: new Date() });
    await events.publish({
      type: 'ExamPassed',
      userId: 'u1',
      blockId: 'b1',
      occurredAt: new Date(),
    });
    expect(repo.opened.map((o) => o.blockId)).toEqual(['b1', 'b2']);
  });

  it('un bloc à projet ne s’ouvre pas sur le seul examen', async () => {
    await service.onExamPassed('u1', 'b2');
    expect(repo.opened).toEqual([]);
  });

  it('bloc à projet : le second des deux (examen, projet validé) ouvre le bloc suivant', async () => {
    const events = new InMemoryEventBus();
    registerUnlockListeners(events, service);
    const reviewed = (decision: 'VALIDATED' | 'CHANGES_REQUESTED') =>
      events.publish({
        type: 'SubmissionReviewed',
        submissionId: 's1',
        userId: 'u1',
        blockId: 'b2',
        decision,
        decidedBy: 'REVIEWER',
        occurredAt: new Date(),
      });

    // Projet validé avant l'examen : rien ne s'ouvre encore.
    repo.validatedProjects.add('b2');
    await reviewed('VALIDATED');
    expect(repo.opened).toEqual([]);

    // Examen réussi ensuite : le bloc 3 s'ouvre.
    repo.passedExams.add('b2');
    await events.publish({
      type: 'ExamPassed',
      userId: 'u1',
      blockId: 'b2',
      occurredAt: new Date(),
    });
    expect(repo.opened.map((o) => o.blockId)).toEqual(['b3']);
  });

  it('examen réussi d’abord, puis projet validé', async () => {
    repo.passedExams.add('b2');
    await service.onExamPassed('u1', 'b2');
    expect(repo.opened).toEqual([]);
    await service.onProjectValidated('u1', 'b2');
    expect(repo.opened.map((o) => o.blockId)).toEqual(['b3']);
  });

  it('l’ouverture manuelle est tracée une seule fois', async () => {
    expect(await service.manualUnlock(admin, 'u1', 3)).toEqual({ created: true });
    expect(await service.manualUnlock(admin, 'u1', 3)).toEqual({ created: false });
    expect(audit).toEqual([
      expect.objectContaining({
        action: 'BLOCK_UNLOCKED',
        entityId: 'u1',
        details: { blockNumber: 3 },
      }),
    ]);
    await expect(service.manualUnlock(admin, 'inconnu', 1)).rejects.toBeInstanceOf(NotFoundError);
    await expect(service.manualUnlock(admin, 'u1', 9)).rejects.toBeInstanceOf(NotFoundError);
  });
});
