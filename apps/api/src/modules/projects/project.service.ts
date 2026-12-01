import {
  MAX_REPORT_BYTES,
  type CurrentUser,
  type ProjectDto,
  type ReviewInput,
  type SubmissionInput,
} from '@mia/shared';
import {
  BusinessRuleError,
  ConflictError,
  NotFoundError,
  ValidationError,
} from '../../shared/errors.js';
import type { EventBus } from '../../shared/events.js';
import type { Clock, FileStorage, StoredFile } from '../../shared/ports.js';
import type { EvaluationAccess } from '../assessments/assessments.repositories.js';
import { toSubmissionDto } from './presenters.js';
import type { ProjectReadRepository, SubmissionRepository } from './projects.repositories.js';
import type { ProjectRecord, SubmissionRecord } from './projects.types.js';
import { gradeWithRubric } from './rubric.js';

export interface ProjectServiceDeps {
  projects: ProjectReadRepository;
  submissions: SubmissionRepository;
  access: Pick<EvaluationAccess, 'checkBlockAccess'>;
  files: FileStorage;
  clock: Clock;
  events: EventBus;
}

export interface UploadedFile {
  fileName: string;
  data: Buffer;
}

const NOT_FOUND = 'Projet introuvable.';
const SUBMISSION_NOT_FOUND = 'Dépôt introuvable.';
const DRAFT_ONLY =
  'Ce dépôt est déjà envoyé : il ne se modifie plus. Créez une nouvelle version s’il est « à corriger ».';

/**
 * Projets de fin de bloc côté apprenant (PROJ-01 à PROJ-05) :
 * - un dépôt se prépare en brouillon (lien GitHub, rapport PDF, lien de démo facultatif) ;
 * - l'auto-évaluation avec la grille est obligatoire avant l'envoi (PROJ-03) ;
 * - en mode solo, l'auto-évaluation décide (RG-08) ; sinon un correcteur évalue le dépôt ;
 * - une nouvelle version n'est possible que si la précédente est « à corriger » (PROJ-05).
 * Chaque réponse renvoie le projet à jour avec toutes mes versions.
 */
export class ProjectService {
  constructor(private readonly deps: ProjectServiceDeps) {}

  async getProject(viewer: CurrentUser, projectId: string): Promise<ProjectDto> {
    const project = await this.requireProject(viewer, projectId);
    return this.present(viewer, project);
  }

  async createSubmission(
    viewer: CurrentUser,
    projectId: string,
    input: SubmissionInput,
  ): Promise<ProjectDto> {
    const project = await this.requireProject(viewer, projectId);
    const [latest] = await this.deps.submissions.listForUser(project.id, viewer.id);
    if (latest?.status === 'VALIDATED') throw new BusinessRuleError('Ce projet est déjà validé.');
    if (latest && latest.status !== 'CHANGES_REQUESTED') {
      throw new ConflictError(
        'Une version est déjà en cours : terminez-la avant d’en créer une autre.',
      );
    }
    try {
      await this.deps.submissions.create(project.id, viewer.id, (latest?.version ?? 0) + 1, input);
    } catch (error) {
      // Deux créations simultanées : l'index unique (projet, apprenant, version) en refuse une.
      if (error instanceof ConflictError) {
        throw new ConflictError('Cette version vient d’être créée.');
      }
      throw error;
    }
    return this.present(viewer, project);
  }

  async updateSubmission(
    viewer: CurrentUser,
    submissionId: string,
    input: SubmissionInput,
  ): Promise<ProjectDto> {
    const { submission, project } = await this.requireOwnDraft(viewer, submissionId);
    await this.deps.submissions.update(submission.id, input);
    return this.present(viewer, project);
  }

  async uploadReport(
    viewer: CurrentUser,
    submissionId: string,
    file: UploadedFile,
  ): Promise<ProjectDto> {
    const { submission, project } = await this.requireOwnDraft(viewer, submissionId);
    if (file.data.length === 0) throw new ValidationError('Le fichier est vide.');
    if (file.data.length > MAX_REPORT_BYTES) {
      throw new ValidationError('Le rapport dépasse 5 Mo : compressez-le avant de l’envoyer.');
    }
    if (file.data.subarray(0, 5).toString('latin1') !== '%PDF-') {
      throw new ValidationError('Le rapport doit être un fichier PDF.');
    }
    const key = `submissions/${submission.id}/rapport.pdf`;
    await this.deps.files.put(key, {
      fileName: safeFileName(file.fileName),
      contentType: 'application/pdf',
      size: file.data.length,
      data: file.data,
    });
    await this.deps.submissions.setReport(submission.id, key);
    return this.present(viewer, project);
  }

  /** Rapport PDF : à son auteur, et aux correcteurs et administrateurs une fois le dépôt envoyé. */
  async getReport(viewer: CurrentUser, submissionId: string): Promise<StoredFile> {
    const submission = await this.deps.submissions.find(submissionId);
    if (!submission) throw new NotFoundError(SUBMISSION_NOT_FOUND);
    const isOwner = submission.userId === viewer.id;
    const isReviewer = viewer.roles.includes('REVIEWER') || viewer.roles.includes('ADMIN');
    if (!isOwner && !(isReviewer && submission.status !== 'DRAFT')) {
      throw new NotFoundError(SUBMISSION_NOT_FOUND);
    }
    const file = submission.reportFileKey
      ? await this.deps.files.get(submission.reportFileKey)
      : null;
    if (!file) throw new NotFoundError('Aucun rapport pour ce dépôt.');
    return file;
  }

  async saveSelfReview(
    viewer: CurrentUser,
    submissionId: string,
    input: ReviewInput,
  ): Promise<ProjectDto> {
    const { submission, project } = await this.requireOwnDraft(viewer, submissionId);
    const result = gradeWithRubric(project, input);
    await this.deps.submissions.saveSelfReview({
      submissionId: submission.id,
      authorId: viewer.id,
      type: 'SELF',
      comment: input.comment?.trim() || null,
      totalScore: result.scorePercent,
      scores: input.scores,
    });
    return this.present(viewer, project);
  }

  /**
   * Envoie le dépôt (PROJ-05). En mode solo, l'auto-évaluation décide aussitôt (RG-07, RG-08) ;
   * avec correcteur obligatoire, le dépôt passe « déposé » et les correcteurs sont prévenus.
   */
  async submit(viewer: CurrentUser, submissionId: string): Promise<ProjectDto> {
    const { submission, project } = await this.requireOwnDraft(viewer, submissionId);
    const self = submission.reviews.find((r) => r.type === 'SELF');
    const missing = [
      ...(submission.reportFileKey ? [] : ['le rapport PDF']),
      ...(self ? [] : ['l’auto-évaluation avec la grille']),
    ];
    if (missing.length > 0) {
      throw new BusinessRuleError(`Avant d’envoyer, ajoutez ${missing.join(' et ')}.`);
    }

    const now = this.deps.clock.now();
    const mode = await this.deps.projects.reviewMode(project.courseId);
    if (mode === 'SOLO') {
      const { passed } = gradeWithRubric(project, { scores: self!.scores });
      const decision = passed ? 'VALIDATED' : 'CHANGES_REQUESTED';
      if (!(await this.deps.submissions.transition(submission.id, ['DRAFT'], decision, now))) {
        throw new ConflictError('Ce dépôt vient d’être envoyé.');
      }
      await this.deps.events.publish({
        type: 'SubmissionReviewed',
        submissionId: submission.id,
        userId: viewer.id,
        blockId: project.blockId,
        decision,
        decidedBy: 'SELF',
        occurredAt: now,
      });
    } else {
      if (!(await this.deps.submissions.transition(submission.id, ['DRAFT'], 'SUBMITTED', now))) {
        throw new ConflictError('Ce dépôt vient d’être envoyé.');
      }
      await this.deps.events.publish({
        type: 'SubmissionSubmitted',
        submissionId: submission.id,
        userId: viewer.id,
        occurredAt: now,
      });
    }
    return this.present(viewer, project);
  }

  private async present(viewer: CurrentUser, project: ProjectRecord): Promise<ProjectDto> {
    const [list, reviewMode] = await Promise.all([
      this.deps.submissions.listForUser(project.id, viewer.id),
      this.deps.projects.reviewMode(project.courseId),
    ]);
    const latest = list[0];
    return {
      id: project.id,
      blockNumber: project.blockNumber,
      blockTitle: project.blockTitle,
      title: project.title,
      statementMarkdown: project.statementMarkdown,
      deliverablesMarkdown: project.deliverablesMarkdown,
      passScore: project.passScore,
      criteria: project.criteria,
      reviewMode,
      submissions: list.map((s) => toSubmissionDto(s, project)),
      canCreateVersion: !latest || latest.status === 'CHANGES_REQUESTED',
    };
  }

  /** Projet publié d'un bloc ouvert pour l'apprenant. */
  private async requireProject(viewer: CurrentUser, projectId: string): Promise<ProjectRecord> {
    const project = await this.deps.projects.findProject(projectId);
    if (!project || project.status !== 'PUBLISHED') throw new NotFoundError(NOT_FOUND);
    await this.deps.access.checkBlockAccess(project.blockId, viewer);
    return project;
  }

  /** Mon dépôt, encore en brouillon. Le dépôt d'un autre apprenant est traité comme inexistant. */
  private async requireOwnDraft(
    viewer: CurrentUser,
    submissionId: string,
  ): Promise<{ submission: SubmissionRecord; project: ProjectRecord }> {
    const submission = await this.deps.submissions.find(submissionId);
    if (!submission || submission.userId !== viewer.id) {
      throw new NotFoundError(SUBMISSION_NOT_FOUND);
    }
    const project = await this.requireProject(viewer, submission.projectId);
    if (submission.status !== 'DRAFT') throw new BusinessRuleError(DRAFT_ONLY);
    return { submission, project };
  }
}

/** Nom de fichier affichable : sans chemin ni caractères de contrôle. */
function safeFileName(name: string): string {
  const base =
    name
      .split(/[\\/]/)
      .pop()
      ?.split('')
      .filter((c) => c.charCodeAt(0) >= 32 && c !== '"')
      .join('')
      .trim() ?? '';
  const clipped = base.slice(0, 200) || 'rapport.pdf';
  return clipped.toLowerCase().endsWith('.pdf') ? clipped : `${clipped}.pdf`;
}
