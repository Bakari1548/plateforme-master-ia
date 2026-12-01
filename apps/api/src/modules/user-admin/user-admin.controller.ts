import type { CurrentUser, UserAccessInput } from '@mia/shared';
import type { Request, Response } from 'express';
import type { UserAdminService } from './user-admin.service.js';

export class UserAdminController {
  constructor(private readonly service: UserAdminService) {}

  stats = async (_req: Request, res: Response): Promise<void> => {
    res.json(await this.service.overview());
  };

  updateAccess = async (req: Request, res: Response): Promise<void> => {
    await this.service.updateAccess(
      res.locals.user as CurrentUser,
      String(req.params.id),
      req.body as UserAccessInput,
    );
    res.status(204).end();
  };
}
