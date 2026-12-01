import type {
  CurrentUser,
  ReviewInput,
  ReviewerQueueItem,
  ReviewerSubmissionDto,
} from '@mia/shared';
import {
  BusinessRuleError,
  ConflictError,
  NotFoundError,
  ValidationError,
} from '../../shared/errors.js';
import type { EventBus } from '../../shared/events.js';
import type { Clock } from '../../shared/ports.js';
import { toSubmissionDto } from './presenters.js';
import type { ProjectReadRepository, SubmissionRepository } from './projects.repositories.js';
import type { ProjectRecord, SubmissionRecord } from './projects.types.js';
import { gradeWithRubric } from './rubric.js';

const NOT_FOUND = 'Dépôt introuvable.';
const REVIEWABLE = ['SUBMITTED', 'IN_REVIEW'] as const;

/**
 * Correction des projets (PROJ-04) par un correcteur ou un administrateur : note par critère et
 * commentaire. Un correcteur ne corrige pas son propre projet, sauf en mode solo (RG-09).
 */
export class ReviewService {
  constructor(
    private readonly deps: {
      projects: ProjectReadRepository;
      submissions: SubmissionRepository;
      courseIdForQueue: () => Promise<string | null>;
      clock: Clock;
      events: EventBus;
    },
  ) {}

  async queue(viewer: CurrentUser): Promise<ReviewerQueueItem[]> {
    const courseId = await this.deps.courseIdForQueue();
    const solo = courseId ? (await this.deps.projects.reviewMode(courseId)) === 'SOLO' : false;
    return this.deps.submissions.queue(solo ? null : viewer.id);
  }

  async get(viewer: CurrentUser, submissionId: string): Promise<ReviewerSubmissionDto> {
    const { submission, project, solo } = await this.load(viewer, submissionId);
    return present(viewer, submission, project, solo);
  }

  /** « Je prends ce dépôt » : il passe « en correction ». */
  async claim(viewer: CurrentUser, submissionId: string): Promise<ReviewerSubmissionDto> {
    const { submission, solo } = await this.load(viewer, submissionId);
    assertCanReview(viewer, submission, solo);
    if (submission.status === 'SUBMITTED') {
      await this.deps.submissions.transition(submission.id, ['SUBMITTED'], 'IN_REVIEW');
    }
    return this.get(viewer, submission.id);
  }

  async review(
    viewer: CurrentUser,
    submissionId: string,
    input: ReviewInput,
  ): Promise<ReviewerSubmissionDto> {
    const { submission, project, solo } = await this.load(viewer, submissionId);
    assertCanReview(viewer, submission, solo);
    const comment = input.comment?.trim() ?? '';
    if (comment.length < 10) {
      throw new ValidationError(
        'Rédigez un commentaire d’au moins quelques mots pour l’apprenant.',
        {
          fields: { comment: 'Commentaire obligatoire.' },
        },
      );
    }
    const result = gradeWithRubric(project, input);
    const decision = result.passed ? 'VALIDATED' : 'CHANGES_REQUESTED';
    // La transition d'abord : deux corrections simultanées n'aboutissent qu'une fois.
    if (!(await this.deps.submissions.transition(submission.id, [...REVIEWABLE], decision))) {
      throw new ConflictError('Ce dépôt vient d’être corrigé.');
    }
    await this.deps.submissions.addReview({
      submissionId: submission.id,
      authorId: viewer.id,
      type: 'REVIEWER',
      comment,
      totalScore: result.scorePercent,
      scores: input.scores,
    });
    await this.deps.events.publish({
      type: 'SubmissionReviewed',
      submissionId: submission.id,
      userId: submission.userId,
      blockId: project.blockId,
      decision,
      decidedBy: 'REVIEWER',
      occurredAt: this.deps.clock.now(),
    });
    return this.get(viewer, submission.id);
  }

  private async load(viewer: CurrentUser, submissionId: string) {
    const submission = await this.deps.submissions.find(submissionId);
    // Un brouillon n'existe pas pour un correcteur.
    if (!submission || submission.status === 'DRAFT') throw new NotFoundError(NOT_FOUND);
    const project = await this.deps.projects.findProject(submission.projectId);
    if (!project) throw new NotFoundError(NOT_FOUND);
    const solo = (await this.deps.projects.reviewMode(project.courseId)) === 'SOLO';
    // Hors mode solo, son propre dépôt ne se consulte pas depuis l'espace de correction (RG-09).
    if (!solo && submission.userId === viewer.id) throw new NotFoundError(NOT_FOUND);
    return { submission, project, solo };
  }
}

function canReview(viewer: CurrentUser, submission: SubmissionRecord, solo: boolean): boolean {
  return (
    (REVIEWABLE as readonly string[]).includes(submission.status) &&
    (solo || submission.userId !== viewer.id)
  );
}

function assertCanReview(viewer: CurrentUser, submission: SubmissionRecord, solo: boolean): void {
  if (!canReview(viewer, submission, solo)) {
    throw new BusinessRuleError('Ce dépôt n’est pas (ou plus) à corriger.');
  }
}

function present(
  viewer: CurrentUser,
  submission: SubmissionRecord,
  project: ProjectRecord,
  solo: boolean,
): ReviewerSubmissionDto {
  return {
    submission: toSubmissionDto(submission, project),
    project: {
      id: project.id,
      title: project.title,
      blockNumber: project.blockNumber,
      passScore: project.passScore,
      criteria: project.criteria,
      deliverablesMarkdown: project.deliverablesMarkdown,
    },
    learnerName: submission.userName,
    canReview: canReview(viewer, submission, solo),
  };
}
