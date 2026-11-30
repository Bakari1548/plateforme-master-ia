import type { BlockSummary, CourseOverview, CurrentUser, WeekDetail } from '@mia/shared';
import { FIRST_BLOCK_NUMBER } from '../../config/constants.js';
import { ForbiddenError, NotFoundError } from '../../shared/errors.js';
import type { CourseReadRepository, LearnerProgressReader } from './curriculum.repositories.js';
import type { BlockRecord, CourseRecord } from './curriculum.types.js';

/**
 * Règles d'accès au parcours (PAR-01, PAR-02, RG-01, RG-13) :
 * - un apprenant ne voit que le contenu publié ;
 * - le bloc 0 est toujours ouvert, les autres seulement après ouverture (examen et projet : itération 3) ;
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
    const [blocks, unlocked, completed] = await Promise.all([
      this.courses.listBlocksWithWeeks(course.id),
      this.progress.unlockedBlockIds(viewer.id, course.id),
      this.progress.completedWeekIds(viewer.id, course.id),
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
        weeks: block.weeks
          .filter((week) => isAdmin || week.status === 'PUBLISHED')
          .map((week) => ({ ...week, completed: completed.has(week.id) })),
      }));

    return {
      slug: course.slug,
      title: course.title,
      description: course.description,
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
    const visible =
      week && (isAdmin || (week.status === 'PUBLISHED' && week.block.status === 'PUBLISHED'));
    if (!week || !visible)
      throw new NotFoundError('Cette semaine n’existe pas ou n’est pas encore publiée.');

    if (!isAdmin) {
      const unlocked = await this.progress.unlockedBlockIds(viewer.id, course.id);
      if (!isOpen(week.block, unlocked)) {
        throw new ForbiddenError(
          'Ce bloc n’est pas encore ouvert. Terminez d’abord le bloc précédent.',
        );
      }
    }

    const neighbours = await this.neighbourWeekNumbers(course, number, isAdmin);
    return {
      id: week.id,
      number: week.number,
      title: week.title,
      objective: week.objective,
      estimatedHours: week.estimatedHours,
      lessonMarkdown: week.lessonMarkdown,
      labMarkdown: week.labMarkdown,
      version: week.version,
      status: week.status,
      block: { id: week.block.id, number: week.block.number, title: week.block.title },
      resources: week.resources,
      exercises: week.exercises,
      previousWeekNumber: neighbours.previous,
      nextWeekNumber: neighbours.next,
    };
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
