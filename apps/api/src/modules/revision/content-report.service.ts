import {
  MAX_OPEN_REPORTS_PER_USER,
  type ContentReportDto,
  type ContentReportInput,
  type ContentReportResolution,
  type ContentReportStatus,
  type CurrentUser,
} from '@mia/shared';
import { BusinessRuleError, NotFoundError } from '../../shared/errors.js';
import type { EventBus } from '../../shared/events.js';
import type { Clock } from '../../shared/ports.js';
import type { WeekAccessChecker } from '../assessments/assessments.repositories.js';
import type { AuditLog } from '../audit/audit.js';
import type { ContentReportRepository } from './revision.repositories.js';

const NOT_FOUND = 'Signalement introuvable.';
const TARGET_NOT_FOUND = {
  LESSON: 'Cours introuvable.',
  QUESTION: 'Question introuvable.',
  EXERCISE: 'Exercice introuvable.',
} as const;

/**
 * Signalements d'erreurs dans le contenu (PAR-06) : un apprenant signale une erreur dans une
 * semaine, une question ou un exercice ; un administrateur la traite (corrigée ou rejetée).
 */
export class ContentReportService {
  constructor(
    private readonly reports: ContentReportRepository,
    private readonly access: WeekAccessChecker,
    private readonly audit: AuditLog,
    private readonly clock: Clock,
    private readonly events: EventBus,
  ) {}

  async create(viewer: CurrentUser, input: ContentReportInput): Promise<{ id: string }> {
    if ((await this.reports.countOpen(viewer.id)) >= MAX_OPEN_REPORTS_PER_USER) {
      throw new BusinessRuleError(
        `Vous avez déjà ${MAX_OPEN_REPORTS_PER_USER} signalements en attente : merci de patienter le temps qu’ils soient traités.`,
      );
    }
    const weekId = await this.resolveWeek(input);
    // On ne signale que ce qu'on peut voir : la semaine doit être ouverte pour l'apprenant.
    if (weekId) await this.access.checkWeekAccess(weekId, viewer);
    const id = await this.reports.create({
      userId: viewer.id,
      weekId,
      lessonId: input.lessonId ?? null,
      questionId: input.questionId ?? null,
      exerciseId: input.exerciseId ?? null,
      message: input.message,
    });
    await this.events.publish({
      type: 'ContentReported',
      reportId: id,
      userId: viewer.id,
      occurredAt: this.clock.now(),
    });
    return { id };
  }

  list(status: ContentReportStatus | null): Promise<ContentReportDto[]> {
    return this.reports.list(status, 200);
  }

  async resolve(
    admin: CurrentUser,
    id: string,
    input: ContentReportResolution,
  ): Promise<ContentReportDto> {
    const report = await this.reports.find(id);
    if (!report) throw new NotFoundError(NOT_FOUND);
    const resolutionNote = input.resolutionNote?.trim() || null;
    const done = await this.reports.resolve(id, {
      status: input.status,
      resolutionNote,
      resolvedById: admin.id,
      resolvedAt: this.clock.now(),
    });
    if (!done) throw new BusinessRuleError('Ce signalement a déjà été traité.');
    await this.audit.record({
      actorId: admin.id,
      action: 'REPORT_RESOLVED',
      entityType: 'report',
      entityId: id,
      details: { status: input.status },
    });
    return (await this.reports.find(id))!;
  }

  /**
   * Semaine concernée : celle de la question ou de l'exercice signalé (qui doit exister), sinon
   * celle donnée.
   */
  private async resolveWeek(input: ContentReportInput): Promise<string | null> {
    let targetWeek: string | null = null;
    if (input.lessonId) targetWeek = await this.targetWeek('LESSON', input.lessonId);
    if (input.questionId) targetWeek = await this.targetWeek('QUESTION', input.questionId);
    if (input.exerciseId) targetWeek = await this.targetWeek('EXERCISE', input.exerciseId);
    return input.weekId ?? targetWeek;
  }

  private async targetWeek(
    kind: 'LESSON' | 'QUESTION' | 'EXERCISE',
    id: string,
  ): Promise<string | null> {
    const weekId = await this.reports.findTargetWeek(kind, id);
    if (weekId === undefined) throw new NotFoundError(TARGET_NOT_FOUND[kind]);
    return weekId;
  }
}
