import type {
  AccountDeletionInput,
  CurrentUser,
  PasswordChangeInput,
  ProfileInput,
} from '@mia/shared';
import type { Request, Response } from 'express';
import { clearSessionCookie, type SessionCookieConfig } from '../../shared/http/session.js';
import type { AccountService } from './account.service.js';

const viewer = (res: Response) => res.locals.user as CurrentUser;

export class AccountController {
  constructor(
    private readonly accounts: AccountService,
    private readonly cookie: SessionCookieConfig,
  ) {}

  profile = async (_req: Request, res: Response): Promise<void> => {
    res.json(await this.accounts.profile(viewer(res)));
  };

  updateProfile = async (req: Request, res: Response): Promise<void> => {
    res.json(await this.accounts.updateProfile(viewer(res), req.body as ProfileInput));
  };

  changePassword = async (req: Request, res: Response): Promise<void> => {
    const { currentPassword, newPassword } = req.body as PasswordChangeInput;
    await this.accounts.changePassword(
      viewer(res),
      res.locals.sessionToken as string,
      currentPassword,
      newPassword,
    );
    res.status(204).end();
  };

  /** Téléchargement d'un fichier JSON (droit d'accès et de portabilité). */
  export = async (_req: Request, res: Response): Promise<void> => {
    const data = await this.accounts.export(viewer(res));
    const day = new Date().toISOString().slice(0, 10);
    res
      .set('Cache-Control', 'no-store')
      .attachment(`mes-donnees-master-ia-${day}.json`)
      .type('application/json')
      .send(JSON.stringify(data, null, 2));
  };

  delete = async (req: Request, res: Response): Promise<void> => {
    await this.accounts.delete(viewer(res), (req.body as AccountDeletionInput).password);
    clearSessionCookie(res, this.cookie);
    res.status(204).end();
  };
}
