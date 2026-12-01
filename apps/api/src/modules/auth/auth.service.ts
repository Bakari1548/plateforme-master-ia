import type {
  CurrentUser,
  ForgotPasswordInput,
  LoginInput,
  RegisterInput,
  ResetPasswordInput,
} from '@mia/shared';
import {
  BusinessRuleError,
  ConflictError,
  ForbiddenError,
  UnauthenticatedError,
} from '../../shared/errors.js';
import type { EventBus } from '../../shared/events.js';
import type { Clock, Notifier, PasswordHasher, TokenService } from '../../shared/ports.js';
import type {
  AuthTokenRepository,
  SessionRepository,
  UserRepository,
} from './auth.repositories.js';
import type { AuthUser } from './auth.types.js';

export interface AuthServiceDeps {
  users: UserRepository;
  sessions: SessionRepository;
  tokens: AuthTokenRepository;
  hasher: PasswordHasher;
  tokenService: TokenService;
  notifier: Notifier;
  clock: Clock;
  events: EventBus;
  config: AuthConfig;
}

export interface AuthConfig {
  /** Adresse de l'interface, pour construire les liens envoyés par e-mail. */
  webUrl: string;
  sessionTtlDays: number;
  /** Faux : le compte est actif dès l'inscription, sans lien de confirmation (AUTH-01). */
  emailVerificationRequired: boolean;
}

export interface CreatedSession {
  token: string;
  expiresAt: Date;
  user: CurrentUser;
}

const HOUR_MS = 60 * 60 * 1000;
const EMAIL_VERIFICATION_TTL_MS = 24 * HOUR_MS;
const PASSWORD_RESET_TTL_MS = 1 * HOUR_MS;

const INVALID_CREDENTIALS = 'E-mail ou mot de passe incorrect.';
const INVALID_LINK = 'Ce lien est invalide ou a expiré. Demandez-en un nouveau.';

/**
 * Règles métier de l'authentification (AUTH-01 à AUTH-03).
 * Ne connaît ni Express ni la base de données : uniquement des interfaces.
 */
export class AuthService {
  private dummyHash: Promise<string> | null = null;

  constructor(private readonly deps: AuthServiceDeps) {}

  /**
   * Crée le compte. Avec confirmation : envoie le lien et renvoie null. Sans confirmation : active
   * le compte et ouvre directement une session.
   */
  async register(
    input: RegisterInput,
    userAgent: string | null = null,
  ): Promise<CreatedSession | null> {
    const { users, hasher, config } = this.deps;
    if (await users.findByEmail(input.email)) {
      throw new ConflictError('Un compte existe déjà avec cette adresse e-mail.');
    }
    const user = await users.create({
      name: input.name,
      email: input.email,
      passwordHash: await hasher.hash(input.password),
      roles: ['LEARNER'],
    });
    if (config.emailVerificationRequired) {
      await this.sendVerificationEmail(user);
      return null;
    }
    return this.openSession(await this.activate(user), userAgent);
  }

  /** Renvoie un lien de confirmation ; même réponse que le compte existe ou non. */
  async resendVerification(email: string): Promise<void> {
    const user = await this.deps.users.findByEmail(email);
    if (user && user.status === 'PENDING_VERIFICATION') {
      await this.sendVerificationEmail(user);
    }
  }

  async verifyEmail(token: string): Promise<void> {
    const { tokens, users, tokenService, clock } = this.deps;
    const now = clock.now();
    const userId = await tokens.consume(tokenService.fingerprint(token), 'EMAIL_VERIFICATION', now);
    if (!userId) throw new BusinessRuleError(INVALID_LINK);
    await users.markEmailVerified(userId, now);
    await this.deps.events.publish({ type: 'UserEmailVerified', userId, occurredAt: now });
  }

  /** Confirme le compte sans lien (confirmation désactivée) ; mêmes effets qu'un lien cliqué. */
  private async activate(user: AuthUser): Promise<AuthUser> {
    const now = this.deps.clock.now();
    await this.deps.users.markEmailVerified(user.id, now);
    await this.deps.events.publish({ type: 'UserEmailVerified', userId: user.id, occurredAt: now });
    return { ...user, status: 'ACTIVE', emailVerifiedAt: now };
  }

  async login(input: LoginInput, userAgent: string | null): Promise<CreatedSession> {
    const { users, hasher } = this.deps;
    const user = await users.findByEmail(input.email);
    if (!user) {
      // Même durée de calcul que pour un compte existant : on ne révèle pas quelles adresses sont inscrites.
      await hasher.verify(await this.getDummyHash(), input.password);
      throw new UnauthenticatedError(INVALID_CREDENTIALS);
    }
    if (!(await hasher.verify(user.passwordHash, input.password))) {
      throw new UnauthenticatedError(INVALID_CREDENTIALS);
    }
    if (user.status === 'DISABLED') {
      throw new ForbiddenError('Ce compte est désactivé.');
    }
    if (user.status === 'PENDING_VERIFICATION' && !this.deps.config.emailVerificationRequired) {
      // Compte créé quand la confirmation était exigée : il s'active à la première connexion.
      return this.openSession(await this.activate(user), userAgent);
    }
    if (user.status === 'PENDING_VERIFICATION') {
      throw new ForbiddenError('Confirmez votre adresse e-mail avant de vous connecter.', {
        reason: 'EMAIL_NOT_VERIFIED',
      });
    }
    return this.openSession(user, userAgent);
  }

  async logout(sessionToken: string): Promise<void> {
    await this.deps.sessions.delete(this.deps.tokenService.fingerprint(sessionToken));
  }

  /** Utilisateur de la session, ou null si la session est absente, expirée ou le compte inactif. */
  async getSessionUser(sessionToken: string): Promise<CurrentUser | null> {
    const { sessions, users, tokenService, clock } = this.deps;
    const sessionId = tokenService.fingerprint(sessionToken);
    const session = await sessions.findById(sessionId);
    if (!session) return null;
    if (session.expiresAt <= clock.now()) {
      await sessions.delete(sessionId);
      return null;
    }
    const user = await users.findById(session.userId);
    if (!user || user.status !== 'ACTIVE') return null;
    return toCurrentUser(user);
  }

  /** Même réponse que le compte existe ou non (pas de divulgation des adresses inscrites). */
  async requestPasswordReset(input: ForgotPasswordInput): Promise<void> {
    const { users, tokens, tokenService, notifier, clock, config } = this.deps;
    const user = await users.findByEmail(input.email);
    if (!user || user.status !== 'ACTIVE') return;

    const now = clock.now();
    await tokens.invalidateAllForUser(user.id, 'PASSWORD_RESET', now);
    const token = tokenService.generate();
    await tokens.create({
      userId: user.id,
      type: 'PASSWORD_RESET',
      tokenHash: tokenService.fingerprint(token),
      expiresAt: new Date(now.getTime() + PASSWORD_RESET_TTL_MS),
    });
    await notifier.sendPasswordReset({
      to: user.email,
      name: user.name,
      link: buildLink(config.webUrl, '/reinitialiser-mot-de-passe', token),
    });
  }

  /** Change le mot de passe et ferme toutes les sessions ouvertes du compte. */
  async resetPassword(input: ResetPasswordInput): Promise<void> {
    const { tokens, users, sessions, hasher, tokenService, clock } = this.deps;
    const userId = await tokens.consume(
      tokenService.fingerprint(input.token),
      'PASSWORD_RESET',
      clock.now(),
    );
    if (!userId) throw new BusinessRuleError(INVALID_LINK);
    await users.updatePasswordHash(userId, await hasher.hash(input.password));
    await sessions.deleteAllForUser(userId);
  }

  private async sendVerificationEmail(user: AuthUser): Promise<void> {
    const { tokens, tokenService, notifier, clock, config } = this.deps;
    const now = clock.now();
    await tokens.invalidateAllForUser(user.id, 'EMAIL_VERIFICATION', now);
    const token = tokenService.generate();
    await tokens.create({
      userId: user.id,
      type: 'EMAIL_VERIFICATION',
      tokenHash: tokenService.fingerprint(token),
      expiresAt: new Date(now.getTime() + EMAIL_VERIFICATION_TTL_MS),
    });
    await notifier.sendEmailVerification({
      to: user.email,
      name: user.name,
      link: buildLink(config.webUrl, '/verifier-email', token),
    });
  }

  private async openSession(user: AuthUser, userAgent: string | null): Promise<CreatedSession> {
    const { sessions, tokenService, clock, config } = this.deps;
    const token = tokenService.generate();
    const expiresAt = new Date(clock.now().getTime() + config.sessionTtlDays * 24 * HOUR_MS);
    await sessions.create({
      id: tokenService.fingerprint(token),
      userId: user.id,
      expiresAt,
      userAgent: userAgent?.slice(0, 255) ?? null,
    });
    return { token, expiresAt, user: toCurrentUser(user) };
  }

  private getDummyHash(): Promise<string> {
    this.dummyHash ??= this.deps.hasher.hash('mot-de-passe-factice-pour-temps-constant');
    return this.dummyHash;
  }
}

export function toCurrentUser(user: AuthUser): CurrentUser {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    roles: user.roles,
    emailVerified: user.emailVerifiedAt !== null,
  };
}

function buildLink(webUrl: string, path: string, token: string): string {
  const url = new URL(path, webUrl);
  url.searchParams.set('token', token);
  return url.toString();
}
