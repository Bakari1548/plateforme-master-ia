import type { CurrentUser, LearnerSummary } from '@mia/shared';
import { NotFoundError } from '../../shared/errors.js';
import type { EventBus } from '../../shared/events.js';
import type { AuditLog } from '../audit/audit.js';
import type { BlockRef } from '../curriculum/curriculum.types.js';

export interface UnlockRepository {
  findCourseId(slug: string): Promise<string | null>;
  findBlock(blockId: string): Promise<BlockRef | null>;
  findBlockByNumber(courseId: string, number: number): Promise<BlockRef | null>;
  userExists(userId: string): Promise<boolean>;
  hasPassedExam(userId: string, blockId: string): Promise<boolean>;
  hasValidatedProject(userId: string, blockId: string): Promise<boolean>;
  /** Ouvre le bloc ; renvoie false s'il l'était déjà (sans rien modifier). */
  unlock(
    userId: string,
    blockId: string,
    reason: 'AUTOMATIC' | 'MANUAL',
    grantedById: string | null,
  ): Promise<boolean>;
}

export interface LearnerDirectory {
  listLearners(courseId: string): Promise<LearnerSummary[]>;
}

/**
 * Ouverture des blocs (TEST-03, RG-10, RG-11) :
 * - le bloc 1 s'ouvre dès que le test de diagnostic est fait ;
 * - le bloc N+1 s'ouvre quand l'examen du bloc N est réussi et, pour un bloc à projet (2, 3 et 6),
 *   quand ce projet est validé : le second des deux événements ouvre le bloc ;
 * - un administrateur peut ouvrir un bloc à la main ; l'action est tracée.
 */
export class UnlockService {
  constructor(
    private readonly repo: UnlockRepository,
    private readonly audit: AuditLog,
    private readonly courseSlug: string,
  ) {}

  async onDiagnosticCompleted(userId: string): Promise<void> {
    const courseId = await this.repo.findCourseId(this.courseSlug);
    if (!courseId) return;
    const block1 = await this.repo.findBlockByNumber(courseId, 1);
    if (block1) await this.repo.unlock(userId, block1.id, 'AUTOMATIC', null);
  }

  async onExamPassed(userId: string, blockId: string): Promise<void> {
    const block = await this.repo.findBlock(blockId);
    if (!block) return;
    if (block.hasProject && !(await this.repo.hasValidatedProject(userId, blockId))) return;
    await this.openNext(userId, block);
  }

  async onProjectValidated(userId: string, blockId: string): Promise<void> {
    const block = await this.repo.findBlock(blockId);
    if (!block || !(await this.repo.hasPassedExam(userId, blockId))) return;
    await this.openNext(userId, block);
  }

  private async openNext(userId: string, block: BlockRef): Promise<void> {
    const next = await this.repo.findBlockByNumber(block.courseId, block.number + 1);
    if (next) await this.repo.unlock(userId, next.id, 'AUTOMATIC', null);
  }

  async manualUnlock(
    actor: CurrentUser,
    userId: string,
    blockNumber: number,
  ): Promise<{ created: boolean }> {
    if (!(await this.repo.userExists(userId))) throw new NotFoundError('Utilisateur introuvable.');
    const courseId = await this.repo.findCourseId(this.courseSlug);
    const block = courseId ? await this.repo.findBlockByNumber(courseId, blockNumber) : null;
    if (!block) throw new NotFoundError('Bloc introuvable.');
    const created = await this.repo.unlock(userId, block.id, 'MANUAL', actor.id);
    if (created) {
      await this.audit.record({
        actorId: actor.id,
        action: 'BLOCK_UNLOCKED',
        entityType: 'user',
        entityId: userId,
        details: { blockNumber },
      });
    }
    return { created };
  }
}

export function registerUnlockListeners(events: EventBus, unlocks: UnlockService): void {
  events.subscribe('DiagnosticCompleted', async ({ userId }) => {
    await unlocks.onDiagnosticCompleted(userId);
  });
  events.subscribe('ExamPassed', async ({ userId, blockId }) => {
    await unlocks.onExamPassed(userId, blockId);
  });
  events.subscribe('SubmissionReviewed', async ({ userId, blockId, decision }) => {
    if (decision === 'VALIDATED') await unlocks.onProjectValidated(userId, blockId);
  });
}
