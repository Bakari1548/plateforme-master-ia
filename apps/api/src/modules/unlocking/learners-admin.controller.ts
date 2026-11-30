import type { CurrentUser, ManualUnlockInput } from '@mia/shared';
import type { Request, Response } from 'express';
import { NotFoundError } from '../../shared/errors.js';
import type { LearnerDirectory, UnlockRepository, UnlockService } from './unlocking.js';

/** Suivi des apprenants et ouverture manuelle d'un bloc (ADM-04 en partie, RG-11). */
export class LearnersAdminController {
  constructor(
    private readonly unlocks: UnlockService,
    private readonly directory: LearnerDirectory & Pick<UnlockRepository, 'findCourseId'>,
    private readonly courseSlug: string,
  ) {}

  list = async (_req: Request, res: Response): Promise<void> => {
    const courseId = await this.directory.findCourseId(this.courseSlug);
    if (!courseId) throw new NotFoundError('Formation introuvable.');
    res.json(await this.directory.listLearners(courseId));
  };

  unlock = async (req: Request, res: Response): Promise<void> => {
    const { blockNumber } = req.body as ManualUnlockInput;
    const result = await this.unlocks.manualUnlock(
      res.locals.user as CurrentUser,
      String(req.params.id),
      blockNumber,
    );
    res.status(result.created ? 201 : 200).json(result);
  };
}
