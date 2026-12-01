import type {
  CurrentUser,
  ForgotPasswordInput,
  LoginInput,
  MessageResponse,
  RegisterResponse,
  RegisterInput,
  ResetPasswordInput,
  VerifyEmailInput,
} from '@mia/shared';
import type { Request, Response } from 'express';
import {
  clearSessionCookie,
  setSessionCookie,
  type SessionCookieConfig,
} from '../../shared/http/session.js';
import type { AuthService } from './auth.service.js';

/** Traduit les requêtes HTTP en appels au service ; aucune règle métier ici. */
export class AuthController {
  constructor(
    private readonly auth: AuthService,
    private readonly cookie: SessionCookieConfig,
  ) {}

  register = async (req: Request, res: Response<RegisterResponse>): Promise<void> => {
    const session = await this.auth.register(
      req.body as RegisterInput,
      req.get('user-agent') ?? null,
    );
    if (session) {
      setSessionCookie(res, session.token, session.expiresAt, this.cookie);
      res.status(201).json({ message: 'Compte créé. Bienvenue !', user: session.user });
      return;
    }
    res.status(201).json({
      message: 'Compte créé. Un lien de confirmation vient de vous être envoyé par e-mail.',
      user: null,
    });
  };

  resendVerification = async (req: Request, res: Response<MessageResponse>): Promise<void> => {
    await this.auth.resendVerification((req.body as ForgotPasswordInput).email);
    res.json({
      message: 'Si un compte en attente existe pour cette adresse, un nouveau lien a été envoyé.',
    });
  };

  verifyEmail = async (req: Request, res: Response<MessageResponse>): Promise<void> => {
    await this.auth.verifyEmail((req.body as VerifyEmailInput).token);
    res.json({ message: 'Adresse confirmée. Vous pouvez vous connecter.' });
  };

  login = async (req: Request, res: Response<CurrentUser>): Promise<void> => {
    const session = await this.auth.login(req.body as LoginInput, req.get('user-agent') ?? null);
    setSessionCookie(res, session.token, session.expiresAt, this.cookie);
    res.json(session.user);
  };

  logout = async (_req: Request, res: Response): Promise<void> => {
    if (res.locals.sessionToken) await this.auth.logout(res.locals.sessionToken);
    clearSessionCookie(res, this.cookie);
    res.status(204).end();
  };

  me = (_req: Request, res: Response<CurrentUser>): void => {
    // requireAuth garantit la présence de l'utilisateur.
    res.json(res.locals.user as CurrentUser);
  };

  forgotPassword = async (req: Request, res: Response<MessageResponse>): Promise<void> => {
    await this.auth.requestPasswordReset(req.body as ForgotPasswordInput);
    res.json({
      message: 'Si un compte existe pour cette adresse, un lien de réinitialisation a été envoyé.',
    });
  };

  resetPassword = async (req: Request, res: Response<MessageResponse>): Promise<void> => {
    await this.auth.resetPassword(req.body as ResetPasswordInput);
    clearSessionCookie(res, this.cookie);
    res.json({ message: 'Mot de passe modifié. Vous pouvez vous connecter.' });
  };
}
