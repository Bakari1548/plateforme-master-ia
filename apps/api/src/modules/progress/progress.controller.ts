import type { CurrentUser } from '@mia/shared';
import type { Request, Response } from 'express';
import { z } from 'zod';
import type { ProgressService } from './progress.js';

export const labSchema = z.object({ done: z.boolean() });

export class ProgressController {
  constructor(private readonly progress: ProgressService) {}

  setLesson = async (req: Request, res: Response): Promise<void> => {
    const { done } = req.body as z.infer<typeof labSchema>;
    res.json(
      await this.progress.setLessonDone(
        res.locals.user as CurrentUser,
        String(req.params.id),
        done,
      ),
    );
  };

  setLab = async (req: Request, res: Response): Promise<void> => {
    const { done } = req.body as z.infer<typeof labSchema>;
    res.json(
      await this.progress.setLabDone(res.locals.user as CurrentUser, String(req.params.id), done),
    );
  };
}
