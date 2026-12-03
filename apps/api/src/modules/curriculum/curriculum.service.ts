import type { BlockSummary, CourseOverview, CurrentUser, WeekDetail } from '@mia/shared';
import { FIRST_BLOCK_NUMBER } from '../../config/constants.js';
import { ForbiddenError, NotFoundError } from '../../shared/errors.js';
import type { CourseReadRepository, LearnerProgressReader } from './curriculum.repositories.js';
import type { BlockRecord, BlockRef, CourseRecord, WeekRef } from './curriculum.types.js';

const WEEK_NOT_FOUND = 'Cette semaine n’existe pas ou n’est pas encore publiée.';
const BLOCK_NOT_FOUND = 'Ce bloc n’existe pas ou n’est pas encore publié.';
/** Message d'un bloc fermé : le bloc 1 s'ouvre avec le diagnostic, les suivants avec l'examen (RG-10). */
const lockedMessage = (blockNumber: number) =>
  blockNumber === 1
    ? 'Ce bloc s’ouvre dès que vous avez passé le test de diagnostic.'
    : 'Ce bloc n’est pas encore ouvert. Terminez d’abord le bloc précédent.';

/**
 * Règles d'accès au parcours (PAR-01, PAR-02, RG-01, RG-13) :
 * - un apprenant ne voit que le contenu publié ;
 * - le bloc 0 est toujours ouvert, les autres une fois ouverts (diagnostic, examen et projet : RG-10, RG-11) ;
 * - en mode aperçu, un administrateur voit tout, brouillons compris, pour relire le contenu.
 *   Sans aperçu, il voit le parcours comme un apprenant (le porteur du projet est aussi apprenant).
 */
export class CurriculumService {
  constructor(
    private readonly courses: CourseReadRepository,
    private readonly progress: LearnerProgressReader,
  ) {}

  async getOverview(slug: string, viewer: CurrentUser, preview = false): Promise<CourseOverview> {
    const course = await this.requireCourse(slug);
    const isAdmin = preview && isAdministrator(viewer);
    const [blocks, unlocked, completed, evaluations] = await Promise.all([
      this.courses.listBlocksWithWeeks(course.id),
      this.progress.unlockedBlockIds(viewer.id, course.id),
      this.progress.completedWeekIds(viewer.id, course.id),
      this.progress.evaluationState(viewer.id, course.id),
    ]);

    const visibleBlocks: BlockSummary[] = blocks
      .filter((block) => isAdmin || block.status === 'PUBLISHED')
      .map((block) => ({
        id: block.id,
        number: block.number,
        title: block.title,
        objective: block.objective,
        hasProject: block.hasProject,
        status: block.status,
        state: isAdmin || isOpen(block, unlocked) ? 'OPEN' : 'LOCKED',
        hasExam: block.hasExam,
        examPassed: evaluations.passedExamBlockIds.has(block.id),
        project: block.project
          ? {
              ...block.project,
              status: evaluations.submissionStatusByProject.get(block.project.id) ?? null,
            }
          : null,
        weeks: block.weeks
          .filter((week) => isAdmin || week.status === 'PUBLISHED')
          .map((week) => ({ ...week, completed: completed.has(week.id) })),
      }));

    return {
      slug: course.slug,
      title: course.title,
      description: course.description,
      diagnostic: {
        available: blocks.some((b) => b.hasDiagnostic && b.status === 'PUBLISHED'),
        done: evaluations.diagnosticDone,
      },
      blocks: visibleBlocks,
    };
  }

  async getWeek(
    slug: string,
    number: number,
    viewer: CurrentUser,
    preview = false,
  ): Promise<WeekDetail> {
    const course = await this.requireCourse(slug);
    const isAdmin = preview && isAdministrator(viewer);
    const week = await this.courses.findWeekByNumber(course.id, number);
    if (!week) throw new NotFoundError(WEEK_NOT_FOUND);
    await this.assertAccess({ ...week, courseId: course.id }, viewer, isAdmin);

    const [neighbours, progress, hasQuiz, doneLessons] = await Promise.all([
      this.neighbourWeekNumbers(course, number, isAdmin),
      this.progress.weekProgress(viewer.id, week.id),
      this.courses.hasPublishedQuiz(week.id),
      this.progress.completedLessonIds(viewer.id, week.id),
    ]);
    const lessons = week.lessons.map((l) => ({ ...l, completed: doneLessons.has(l.id) }));
    return {
      id: week.id,
      number: week.number,
      title: week.title,
      objective: week.objective,
      estimatedHours: week.estimatedHours,
      lessons,
      labMarkdown: week.labMarkdown,
      version: week.version,
      status: week.status,
      block: { id: week.block.id, number: week.block.number, title: week.block.title },
      resources: week.resources,
      exercises: week.exercises,
      previousWeekNumber: neighbours.previous,
      nextWeekNumber: neighbours.next,
      hasQuiz,
      progress: {
        lessonsCompleted: lessons.filter((l) => l.completed).length,
        lessonsTotal: lessons.length,
        labDone: progress?.labDone ?? false,
        quizPassed: progress?.quizPassed ?? false,
        bestQuizScore: progress?.bestQuizScore ?? null,
        completed: Boolean(progress?.completedAt),
      },
    };
  }

  /**
   * Vérifie qu'un apprenant peut travailler sur une semaine (quiz, TP) : semaine publiée,
   * dans un bloc publié et ouvert pour lui. Utilisé par les modules quiz et progression.
   */
  async checkWeekAccess(weekId: string, viewer: CurrentUser, preview = false): Promise<WeekRef> {
    const week = await this.courses.findWeekRefById(weekId);
    if (!week) throw new NotFoundError(WEEK_NOT_FOUND);
    await this.assertAccess(week, viewer, preview && isAdministrator(viewer));
    return week;
  }

  /** Vérifie qu'un apprenant peut passer l'évaluation d'un bloc : bloc publié et ouvert pour lui. */
  async checkBlockAccess(blockId: string, viewer: CurrentUser): Promise<BlockRef> {
    const block = await this.courses.findBlockRef(blockId);
    if (!block) throw new NotFoundError(BLOCK_NOT_FOUND);
    await this.assertBlockAccess(block, viewer);
    return block;
  }

  async resolveBlock(slug: string, number: number, viewer: CurrentUser): Promise<BlockRef> {
    const course = await this.requireCourse(slug);
    const block = await this.courses.findBlockByNumber(course.id, number);
    if (!block) throw new NotFoundError(BLOCK_NOT_FOUND);
    await this.assertBlockAccess(block, viewer);
    return block;
  }

  private async assertBlockAccess(block: BlockRef, viewer: CurrentUser): Promise<void> {
    if (block.status !== 'PUBLISHED') throw new NotFoundError(BLOCK_NOT_FOUND);
    const unlocked = await this.progress.unlockedBlockIds(viewer.id, block.courseId);
    if (!isOpen(block, unlocked)) throw new ForbiddenError(lockedMessage(block.number));
  }

  private async assertAccess(
    week: Pick<WeekRef, 'status' | 'courseId' | 'block'>,
    viewer: CurrentUser,
    isAdmin: boolean,
  ): Promise<void> {
    if (isAdmin) return;
    if (week.status !== 'PUBLISHED' || week.block.status !== 'PUBLISHED') {
      throw new NotFoundError(WEEK_NOT_FOUND);
    }
    const unlocked = await this.progress.unlockedBlockIds(viewer.id, week.courseId);
    if (!isOpen(week.block, unlocked)) {
      throw new ForbiddenError(lockedMessage(week.block.number));
    }
  }

  private async requireCourse(slug: string): Promise<CourseRecord> {
    const course = await this.courses.findCourse(slug);
    if (!course) throw new NotFoundError('Formation introuvable.');
    return course;
  }

  /** Semaines voisines visibles par ce lecteur (pour les liens « précédente » et « suivante »). */
  private async neighbourWeekNumbers(
    course: CourseRecord,
    number: number,
    isAdmin: boolean,
  ): Promise<{ previous: number | null; next: number | null }> {
    const blocks = await this.courses.listBlocksWithWeeks(course.id);
    const numbers = blocks
      .filter((b) => isAdmin || b.status === 'PUBLISHED')
      .flatMap((b) => b.weeks.filter((w) => isAdmin || w.status === 'PUBLISHED'))
      .map((w) => w.number)
      .sort((a, b) => a - b);
    const index = numbers.indexOf(number);
    return {
      previous: index > 0 ? (numbers[index - 1] ?? null) : null,
      next: index >= 0 && index < numbers.length - 1 ? (numbers[index + 1] ?? null) : null,
    };
  }
}

function isAdministrator(user: CurrentUser): boolean {
  return user.roles.includes('ADMIN');
}

function isOpen(block: Pick<BlockRecord, 'id' | 'number'>, unlocked: Set<string>): boolean {
  return block.number === FIRST_BLOCK_NUMBER || unlocked.has(block.id);
}
