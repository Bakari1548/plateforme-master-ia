import type {
  AdminProject,
  CourseSettingsInput,
  CriterionInput,
  CurrentUser,
  ProjectInput,
  ReviewMode,
} from '@mia/shared';
import { projectInputSchema } from '@mia/shared';
import { BusinessRuleError, NotFoundError } from '../../shared/errors.js';
import type { AuditLog } from '../audit/audit.js';
import type { ProjectAdminRepository } from './projects.repositories.js';
import type { ProjectRecord } from './projects.types.js';

/**
 * Administration des projets et de leurs grilles (ADM-03), et du mode de correction (RG-08).
 * Un critère déjà utilisé dans une correction ne peut être ni supprimé ni changer de barème :
 * les notes passées garderaient sinon un sens différent.
 */
export class ProjectAdminService {
  constructor(
    private readonly repo: ProjectAdminRepository,
    private readonly audit: AuditLog,
    private readonly courseSlug: string,
  ) {}

  async getForBlock(blockId: string): Promise<AdminProject | null> {
    await this.requireBlock(blockId);
    const project = await this.repo.findByBlock(blockId);
    return project ? present(project) : null;
  }

  async saveForBlock(
    actor: CurrentUser,
    blockId: string,
    input: ProjectInput,
  ): Promise<AdminProject> {
    await this.requireBlock(blockId);
    const values = projectInputSchema.parse(input);
    const existing = await this.repo.findByBlock(blockId);
    if (values.status === 'PUBLISHED' && (existing?.criteria.length ?? 0) === 0) {
      throw new BusinessRuleError(
        'Ajoutez au moins un critère à la grille avant de publier le projet.',
      );
    }
    const id = await this.repo.upsertForBlock(blockId, values);
    await this.audit.record({
      actorId: actor.id,
      action: existing ? 'PROJECT_UPDATED' : 'PROJECT_CREATED',
      entityType: 'project',
      entityId: id,
      details: { status: values.status },
    });
    return present((await this.repo.findById(id))!);
  }

  async replaceCriteria(
    actor: CurrentUser,
    projectId: string,
    criteria: CriterionInput[],
  ): Promise<AdminProject> {
    const project = await this.repo.findById(projectId);
    if (!project) throw new NotFoundError('Projet introuvable.');
    const inUse = await this.repo.criteriaInUse(projectId);
    const kept = new Map(criteria.filter((c) => c.id).map((c) => [c.id!, c]));
    for (const current of project.criteria) {
      if (!inUse.has(current.id)) continue;
      const next = kept.get(current.id);
      if (!next) {
        throw new BusinessRuleError(
          `« ${current.label} » a déjà servi dans une correction : il ne peut pas être retiré.`,
        );
      }
      if (next.maxPoints !== current.maxPoints) {
        throw new BusinessRuleError(
          `« ${current.label} » a déjà servi dans une correction : son barème ne peut plus changer.`,
        );
      }
    }
    const unknown = criteria.filter((c) => c.id && !project.criteria.some((p) => p.id === c.id));
    if (unknown.length > 0) throw new NotFoundError('Critère introuvable dans ce projet.');

    await this.repo.replaceCriteria(projectId, criteria);
    await this.audit.record({
      actorId: actor.id,
      action: 'RUBRIC_UPDATED',
      entityType: 'project',
      entityId: projectId,
      details: { criteria: criteria.length },
    });
    return present((await this.repo.findById(projectId))!);
  }

  getReviewMode(): Promise<ReviewMode> {
    return this.repo.getReviewMode(this.courseSlug);
  }

  async setReviewMode(actor: CurrentUser, input: CourseSettingsInput): Promise<ReviewMode> {
    await this.repo.setReviewMode(this.courseSlug, input.reviewMode);
    await this.audit.record({
      actorId: actor.id,
      action: 'REVIEW_MODE_CHANGED',
      entityType: 'course',
      entityId: this.courseSlug,
      details: { reviewMode: input.reviewMode },
    });
    return input.reviewMode;
  }

  private async requireBlock(blockId: string) {
    const block = await this.repo.findBlock(blockId);
    if (!block) throw new NotFoundError('Bloc introuvable.');
    return block;
  }
}

function present(project: ProjectRecord & { submissionCount: number }): AdminProject {
  return {
    id: project.id,
    blockId: project.blockId,
    blockNumber: project.blockNumber,
    title: project.title,
    statementMarkdown: project.statementMarkdown,
    deliverablesMarkdown: project.deliverablesMarkdown,
    passScore: project.passScore,
    status: project.status,
    criteria: project.criteria,
    submissionCount: project.submissionCount,
  };
}
