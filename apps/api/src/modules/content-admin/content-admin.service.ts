import type {
  BlockUpdateInput,
  ContentBundle,
  CurrentUser,
  ExerciseDto,
  ExerciseInput,
  ImportAction,
  ImportReport,
  ResourceDto,
  ResourceInput,
  WeekCreateInput,
  WeekUpdateInput,
} from '@mia/shared';
import { ConflictError, NotFoundError, ValidationError } from '../../shared/errors.js';
import { canonicalQuestion } from '../assessments/question-mapping.js';
import type { AuditLog } from '../audit/audit.js';
import type {
  ContentAdminRepository,
  ImportPlanItem,
  ImportableWeek,
  WeekPatch,
} from './content-admin.repository.js';

/**
 * Administration du contenu (ADM-01, ADM-05, NF-03) : chaque modification est tracée dans le journal.
 * Toute modification du contenu d'une semaine incrémente sa version.
 */
export class ContentAdminService {
  constructor(
    private readonly repo: ContentAdminRepository,
    private readonly audit: AuditLog,
    private readonly courseSlug: string,
  ) {}

  async updateBlock(actor: CurrentUser, blockId: string, input: BlockUpdateInput): Promise<void> {
    if (!(await this.repo.findBlock(blockId))) throw new NotFoundError('Bloc introuvable.');
    await this.repo.updateBlock(blockId, input);
    await this.log(actor, 'BLOCK_UPDATED', 'block', blockId, { fields: Object.keys(input) });
  }

  async createWeek(actor: CurrentUser, input: WeekCreateInput): Promise<{ id: string }> {
    const block = await this.repo.findBlock(input.blockId);
    if (!block)
      throw new ValidationError('Bloc introuvable.', { fields: { blockId: 'Bloc introuvable.' } });
    await this.assertNumberFree(block.courseId, input.number);
    const id = await this.repo.createWeek(input);
    await this.log(actor, 'WEEK_CREATED', 'week', id, { number: input.number });
    return { id };
  }

  async updateWeek(actor: CurrentUser, weekId: string, input: WeekUpdateInput): Promise<void> {
    const week = await this.requireWeek(weekId);
    if (input.number !== undefined && input.number !== week.number) {
      await this.assertNumberFree(week.courseId, input.number, week.id);
    }
    const patch: WeekPatch = { ...input };
    if (input.lessonMarkdown !== undefined || input.labMarkdown !== undefined) {
      patch.version = week.version + 1;
    }
    await this.repo.updateWeek(weekId, patch);
    await this.log(actor, 'WEEK_UPDATED', 'week', weekId, { fields: Object.keys(input) });
  }

  async deleteWeek(actor: CurrentUser, weekId: string): Promise<void> {
    const week = await this.requireWeek(weekId);
    await this.repo.deleteWeek(weekId);
    await this.log(actor, 'WEEK_DELETED', 'week', weekId, { number: week.number });
  }

  async addResource(
    actor: CurrentUser,
    weekId: string,
    input: ResourceInput,
  ): Promise<ResourceDto> {
    await this.requireWeek(weekId);
    const resource = await this.repo.createResource(weekId, input);
    await this.log(actor, 'RESOURCE_CREATED', 'resource', resource.id, { weekId });
    return resource;
  }

  async updateResource(actor: CurrentUser, id: string, input: ResourceInput): Promise<ResourceDto> {
    if (!(await this.repo.findResourceWeekId(id)))
      throw new NotFoundError('Ressource introuvable.');
    const resource = await this.repo.updateResource(id, input);
    await this.log(actor, 'RESOURCE_UPDATED', 'resource', id);
    return resource;
  }

  async deleteResource(actor: CurrentUser, id: string): Promise<void> {
    if (!(await this.repo.findResourceWeekId(id)))
      throw new NotFoundError('Ressource introuvable.');
    await this.repo.deleteResource(id);
    await this.log(actor, 'RESOURCE_DELETED', 'resource', id);
  }

  async addExercise(
    actor: CurrentUser,
    weekId: string,
    input: ExerciseInput,
  ): Promise<ExerciseDto> {
    await this.requireWeek(weekId);
    const exercise = await this.repo.createExercise(weekId, input);
    await this.log(actor, 'EXERCISE_CREATED', 'exercise', exercise.id, { weekId });
    return exercise;
  }

  async updateExercise(actor: CurrentUser, id: string, input: ExerciseInput): Promise<ExerciseDto> {
    const current = await this.repo.findExercise(id);
    if (!current) throw new NotFoundError('Exercice introuvable.');
    const exercise = await this.repo.updateExercise(id, input, current.version + 1);
    await this.log(actor, 'EXERCISE_UPDATED', 'exercise', id, { version: exercise.version });
    return exercise;
  }

  async deleteExercise(actor: CurrentUser, id: string): Promise<void> {
    if (!(await this.repo.findExercise(id))) throw new NotFoundError('Exercice introuvable.');
    await this.repo.deleteExercise(id);
    await this.log(actor, 'EXERCISE_DELETED', 'exercise', id);
  }

  /**
   * Import d'un fichier de contenu (ADM-05). En simulation, rien n'est écrit : le rapport dit ce qui
   * serait créé ou modifié. Une nouvelle semaine arrive en brouillon ; une semaine existante garde son statut.
   */
  async importContent(
    actor: CurrentUser,
    bundle: ContentBundle,
    dryRun: boolean,
  ): Promise<ImportReport> {
    const courseId = await this.repo.findCourseId(this.courseSlug);
    if (!courseId) throw new NotFoundError('Formation introuvable.');

    const numbers = bundle.weeks.map((w) => w.number);
    const duplicates = numbers.filter((n, i) => numbers.indexOf(n) !== i);
    if (duplicates.length > 0) {
      throw new ValidationError(
        `Semaines en double dans le fichier : ${[...new Set(duplicates)].join(', ')}.`,
      );
    }
    const blockIds = await this.repo.blockIdsByNumber(courseId);
    const unknownBlocks = bundle.weeks.filter((w) => !blockIds.has(w.blockNumber));
    if (unknownBlocks.length > 0) {
      const list = unknownBlocks
        .map((w) => `semaine ${w.number} → bloc ${w.blockNumber}`)
        .join(', ');
      throw new ValidationError(`Blocs inconnus : ${list}.`);
    }

    const existing = await this.repo.findWeeksForImport(courseId, numbers);
    const plan: ImportPlanItem[] = [];
    const report: ImportReport = { dryRun, weeks: [], created: 0, updated: 0, unchanged: 0 };

    for (const week of bundle.weeks) {
      const blockId = blockIds.get(week.blockNumber)!;
      const current = existing.get(week.number);
      const data = {
        blockId,
        number: week.number,
        title: week.title,
        objective: week.objective,
        estimatedHours: week.estimatedHours,
        lessonMarkdown: week.lessonMarkdown,
        labMarkdown: week.labMarkdown,
        status: 'DRAFT' as const,
      };

      const quiz = week.quiz ?? null;
      const children = { resources: week.resources, exercises: week.exercises, quiz };
      const quizQuestions = quiz?.questions.length ?? 0;
      const line = (action: ImportAction, newWeekVersion: number | null) => ({
        number: week.number,
        title: week.title,
        action,
        newWeekVersion,
        quizQuestions,
      });

      if (!current) {
        plan.push({ action: 'CREATE', weekId: null, data: { ...data, version: 1 }, ...children });
        report.weeks.push(line('CREATE', 1));
        report.created += 1;
      } else if (hasChanged(current, { ...data, ...children })) {
        const version = current.version + 1;
        plan.push({
          action: 'UPDATE',
          weekId: current.id,
          data: { ...data, version },
          ...children,
        });
        report.weeks.push(line('UPDATE', version));
        report.updated += 1;
      } else {
        report.weeks.push(line('UNCHANGED', null));
        report.unchanged += 1;
      }
    }

    if (!dryRun && plan.length > 0) {
      await this.repo.applyImport(plan);
      await this.log(actor, 'CONTENT_IMPORTED', 'course', courseId, {
        created: report.created,
        updated: report.updated,
        weeks: plan.map((p) => p.data.number),
      });
    }
    return report;
  }

  private async requireWeek(id: string) {
    const week = await this.repo.findWeek(id);
    if (!week) throw new NotFoundError('Semaine introuvable.');
    return week;
  }

  private async assertNumberFree(
    courseId: string,
    number: number,
    exceptWeekId?: string,
  ): Promise<void> {
    if (await this.repo.isWeekNumberTaken(courseId, number, exceptWeekId)) {
      throw new ConflictError(`La semaine ${number} existe déjà.`, {
        fields: { number: 'Ce numéro est déjà utilisé.' },
      });
    }
  }

  private log(
    actor: CurrentUser,
    action: string,
    entityType: string,
    entityId: string,
    details?: Record<string, unknown>,
  ): Promise<void> {
    return this.audit.record({ actorId: actor.id, action, entityType, entityId, details });
  }
}

/**
 * Compare le contenu (le statut n'est pas importé pour une semaine existante).
 * Un fichier sans quiz ne modifie pas le quiz existant : on ne le compare alors pas.
 */
function hasChanged(
  current: ImportableWeek,
  next: Omit<ImportableWeek, 'id' | 'version'>,
): boolean {
  return (
    (next.quiz !== null && quizChanged(current.quiz, next.quiz)) ||
    current.blockId !== next.blockId ||
    current.title !== next.title ||
    current.objective !== next.objective ||
    current.estimatedHours !== next.estimatedHours ||
    current.lessonMarkdown !== next.lessonMarkdown ||
    current.labMarkdown !== next.labMarkdown ||
    JSON.stringify(current.resources) !== JSON.stringify(next.resources) ||
    JSON.stringify(current.exercises) !== JSON.stringify(next.exercises)
  );
}

function quizChanged(
  current: ImportableWeek['quiz'],
  next: NonNullable<ImportableWeek['quiz']>,
): boolean {
  if (!current || current.passThreshold !== next.passThreshold) return true;
  if (current.questions.length !== next.questions.length) return true;
  return current.questions.some(
    (q, i) => canonicalQuestion(q) !== canonicalQuestion(next.questions[i]!),
  );
}
