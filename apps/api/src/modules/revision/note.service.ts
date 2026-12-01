import type { BlockNotesDto, CurrentUser, NoteDto } from '@mia/shared';
import { NotFoundError } from '../../shared/errors.js';
import type { Clock } from '../../shared/ports.js';
import type { EvaluationAccess } from '../assessments/assessments.repositories.js';
import type { NoteRepository, UserNameReader } from './revision.repositories.js';

/**
 * Fiches de révision (FICHE-01, FICHE-02) : l'apprenant écrit une fiche par semaine, sur les
 * semaines qui lui sont ouvertes, et relit ou imprime d'un coup toutes les fiches d'un bloc.
 */
export class NoteService {
  constructor(
    private readonly notes: NoteRepository,
    private readonly access: Pick<EvaluationAccess, 'checkWeekAccess' | 'resolveBlock'>,
    private readonly users: UserNameReader,
    private readonly clock: Clock,
  ) {}

  async get(viewer: CurrentUser, weekId: string): Promise<NoteDto> {
    await this.access.checkWeekAccess(weekId, viewer);
    const note = await this.notes.find(viewer.id, weekId);
    return toDto(weekId, note);
  }

  /** Une fiche vidée est supprimée : elle ne s'imprime plus avec les autres. */
  async save(viewer: CurrentUser, weekId: string, contentMarkdown: string): Promise<NoteDto> {
    await this.access.checkWeekAccess(weekId, viewer);
    if (contentMarkdown.trim() === '') {
      await this.notes.delete(viewer.id, weekId);
      return toDto(weekId, null);
    }
    const note = await this.notes.save(viewer.id, weekId, contentMarkdown, this.clock.now());
    return toDto(weekId, note);
  }

  async forBlock(
    viewer: CurrentUser,
    courseSlug: string,
    blockNumber: number,
  ): Promise<BlockNotesDto> {
    const block = await this.access.resolveBlock(courseSlug, blockNumber, viewer);
    const notes = await this.notes.listForBlock(viewer.id, block.id);
    if (!notes) throw new NotFoundError('Bloc introuvable.');
    return { ...notes, learnerName: await this.users.nameOf(viewer.id) };
  }
}

function toDto(weekId: string, note: { contentMarkdown: string; updatedAt: Date } | null): NoteDto {
  return {
    weekId,
    contentMarkdown: note?.contentMarkdown ?? '',
    updatedAt: note?.updatedAt.toISOString() ?? null,
  };
}
