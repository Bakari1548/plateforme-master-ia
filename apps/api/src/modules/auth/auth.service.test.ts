import { beforeEach, describe, expect, it } from 'vitest';
import {
  BusinessRuleError,
  ConflictError,
  ForbiddenError,
  UnauthenticatedError,
} from '../../shared/errors.js';
import {
  FakePasswordHasher,
  FixedClock,
  InMemoryAuthTokenRepository,
  InMemorySessionRepository,
  InMemoryUserRepository,
  RecordingNotifier,
  SequentialTokenService,
} from '../../../test/fakes.js';
import { InMemoryEventBus } from '../../infrastructure/in-memory-event-bus.js';
import { AuthService } from './auth.service.js';

const HOUR = 60 * 60 * 1000;
const learner = { name: 'Awa Diop', email: 'awa@example.sn', password: 'motdepasse42' };

function setup({ emailVerificationRequired = true } = {}) {
  const users = new InMemoryUserRepository();
  const sessions = new InMemorySessionRepository();
  const tokens = new InMemoryAuthTokenRepository();
  const notifier = new RecordingNotifier();
  const clock = new FixedClock();
  const events = new InMemoryEventBus();
  const verifiedUserIds: string[] = [];
  events.subscribe('UserEmailVerified', async (e) => void verifiedUserIds.push(e.userId));
  const service = new AuthService({
    events,
    users,
    sessions,
    tokens,
    notifier,
    clock,
    hasher: new FakePasswordHasher(),
    tokenService: new SequentialTokenService(),
    config: { webUrl: 'http://localhost:5173', sessionTtlDays: 14, emailVerificationRequired },
  });
  return { service, users, sessions, tokens, notifier, clock, verifiedUserIds };
}

async function registerAndVerify(ctx: ReturnType<typeof setup>) {
  await ctx.service.register(learner);
  const link = ctx.notifier.verifications.at(-1)!.link;
  await ctx.service.verifyEmail(RecordingNotifier.tokenFrom(link));
}

describe('AuthService — inscription et confirmation (AUTH-01)', () => {
  let ctx: ReturnType<typeof setup>;
  beforeEach(() => {
    ctx = setup();
  });

  it('crée un apprenant en attente de confirmation et envoie un lien', async () => {
    await ctx.service.register(learner);
    const user = await ctx.users.findByEmail(learner.email);
    expect(user).toMatchObject({ status: 'PENDING_VERIFICATION', roles: ['LEARNER'] });
    expect(user!.passwordHash).not.toBe(learner.password);
    expect(ctx.notifier.verifications).toHaveLength(1);
    expect(ctx.notifier.verifications[0]!.link).toMatch(
      /^http:\/\/localhost:5173\/verifier-email\?token=/,
    );
  });

  it('refuse une adresse déjà utilisée', async () => {
    await ctx.service.register(learner);
    await expect(ctx.service.register(learner)).rejects.toBeInstanceOf(ConflictError);
  });

  it('active le compte avec un lien valide, une seule fois', async () => {
    await ctx.service.register(learner);
    const token = RecordingNotifier.tokenFrom(ctx.notifier.verifications[0]!.link);
    await ctx.service.verifyEmail(token);
    const user = (await ctx.users.findByEmail(learner.email))!;
    expect(user.status).toBe('ACTIVE');
    expect(ctx.verifiedUserIds).toEqual([user.id]);
    await expect(ctx.service.verifyEmail(token)).rejects.toBeInstanceOf(BusinessRuleError);
  });

  it('refuse un lien expiré (plus de 24 h)', async () => {
    await ctx.service.register(learner);
    const token = RecordingNotifier.tokenFrom(ctx.notifier.verifications[0]!.link);
    ctx.clock.advance(24 * HOUR + 1);
    await expect(ctx.service.verifyEmail(token)).rejects.toBeInstanceOf(BusinessRuleError);
  });

  it('un nouveau lien annule le précédent', async () => {
    await ctx.service.register(learner);
    const first = RecordingNotifier.tokenFrom(ctx.notifier.verifications[0]!.link);
    await ctx.service.resendVerification(learner.email);
    await expect(ctx.service.verifyEmail(first)).rejects.toBeInstanceOf(BusinessRuleError);
    const second = RecordingNotifier.tokenFrom(ctx.notifier.verifications[1]!.link);
    await expect(ctx.service.verifyEmail(second)).resolves.toBeUndefined();
  });

  it('ne renvoie rien pour une adresse inconnue', async () => {
    await ctx.service.resendVerification('inconnu@example.sn');
    expect(ctx.notifier.verifications).toHaveLength(0);
  });
});

describe('AuthService — inscription sans confirmation d’e-mail', () => {
  it('active le compte, ouvre une session et n’envoie aucun lien', async () => {
    const ctx = setup({ emailVerificationRequired: false });
    const session = await ctx.service.register(learner, 'Firefox');
    const user = (await ctx.users.findByEmail(learner.email))!;
    expect(user.status).toBe('ACTIVE');
    expect(user.emailVerifiedAt).not.toBeNull();
    expect(session?.user).toMatchObject({ email: learner.email, emailVerified: true });
    expect(await ctx.service.getSessionUser(session!.token)).toMatchObject({ id: user.id });
    // Même effet qu'un lien cliqué : l'inscription à la formation suit l'événement.
    expect(ctx.verifiedUserIds).toEqual([user.id]);
    expect(ctx.notifier.verifications).toHaveLength(0);
  });

  it('active à la connexion un compte resté en attente de confirmation', async () => {
    const before = setup();
    await before.service.register(learner);
    const after = setup({ emailVerificationRequired: false });
    await after.users.create({
      name: learner.name,
      email: 'ancien@example.sn',
      passwordHash: (await before.users.findByEmail(learner.email))!.passwordHash,
      roles: ['LEARNER'],
    });
    const session = await after.service.login(
      { email: 'ancien@example.sn', password: learner.password },
      null,
    );
    expect(session.user.emailVerified).toBe(true);
    expect((await after.users.findByEmail('ancien@example.sn'))!.status).toBe('ACTIVE');
    expect(after.verifiedUserIds).toHaveLength(1);
  });

  it('avec confirmation exigée, l’inscription ne connecte pas', async () => {
    const ctx = setup();
    await expect(ctx.service.register(learner)).resolves.toBeNull();
  });
});

describe('AuthService — connexion et session (AUTH-02)', () => {
  let ctx: ReturnType<typeof setup>;
  beforeEach(() => {
    ctx = setup();
  });

  it('refuse la connexion tant que l’adresse n’est pas confirmée', async () => {
    await ctx.service.register(learner);
    await expect(ctx.service.login(learner, null)).rejects.toBeInstanceOf(ForbiddenError);
  });

  it('ouvre une session et retrouve l’utilisateur', async () => {
    await registerAndVerify(ctx);
    const session = await ctx.service.login(learner, 'navigateur');
    expect(session.user).toMatchObject({ email: learner.email, emailVerified: true });
    expect(await ctx.service.getSessionUser(session.token)).toMatchObject({ email: learner.email });
  });

  it('refuse un mauvais mot de passe ou une adresse inconnue avec le même message', async () => {
    await registerAndVerify(ctx);
    const wrongPassword = ctx.service.login({ ...learner, password: 'mauvais123' }, null);
    const unknown = ctx.service.login({ ...learner, email: 'x@example.sn' }, null);
    await expect(wrongPassword).rejects.toThrow('E-mail ou mot de passe incorrect.');
    await expect(unknown).rejects.toBeInstanceOf(UnauthenticatedError);
  });

  it('refuse un compte désactivé', async () => {
    await registerAndVerify(ctx);
    const user = (await ctx.users.findByEmail(learner.email))!;
    ctx.users.users.set(user.id, { ...user, status: 'DISABLED' });
    await expect(ctx.service.login(learner, null)).rejects.toBeInstanceOf(ForbiddenError);
  });

  it('une session expirée n’est plus valide et est supprimée', async () => {
    await registerAndVerify(ctx);
    const session = await ctx.service.login(learner, null);
    ctx.clock.advance(14 * 24 * HOUR);
    expect(await ctx.service.getSessionUser(session.token)).toBeNull();
    expect(ctx.sessions.sessions.size).toBe(0);
  });

  it('la déconnexion ferme la session', async () => {
    await registerAndVerify(ctx);
    const session = await ctx.service.login(learner, null);
    await ctx.service.logout(session.token);
    expect(await ctx.service.getSessionUser(session.token)).toBeNull();
  });

  it('ne stocke jamais le jeton de session en clair', async () => {
    await registerAndVerify(ctx);
    const session = await ctx.service.login(learner, null);
    expect(ctx.sessions.sessions.has(session.token)).toBe(false);
  });
});

describe('AuthService — mot de passe oublié (AUTH-03)', () => {
  let ctx: ReturnType<typeof setup>;
  beforeEach(() => {
    ctx = setup();
  });

  it('n’envoie rien pour une adresse inconnue', async () => {
    await ctx.service.requestPasswordReset({ email: 'inconnu@example.sn' });
    expect(ctx.notifier.resets).toHaveLength(0);
  });

  it('change le mot de passe et ferme toutes les sessions', async () => {
    await registerAndVerify(ctx);
    const oldSession = await ctx.service.login(learner, null);
    await ctx.service.requestPasswordReset({ email: learner.email });
    const token = RecordingNotifier.tokenFrom(ctx.notifier.resets[0]!.link);

    await ctx.service.resetPassword({ token, password: 'nouveaumdp99' });

    expect(await ctx.service.getSessionUser(oldSession.token)).toBeNull();
    await expect(ctx.service.login(learner, null)).rejects.toBeInstanceOf(UnauthenticatedError);
    await expect(
      ctx.service.login({ ...learner, password: 'nouveaumdp99' }, null),
    ).resolves.toBeDefined();
  });

  it('refuse un lien de réinitialisation expiré (plus d’1 h)', async () => {
    await registerAndVerify(ctx);
    await ctx.service.requestPasswordReset({ email: learner.email });
    const token = RecordingNotifier.tokenFrom(ctx.notifier.resets[0]!.link);
    ctx.clock.advance(HOUR + 1);
    await expect(
      ctx.service.resetPassword({ token, password: 'nouveaumdp99' }),
    ).rejects.toBeInstanceOf(BusinessRuleError);
  });

  it('un lien de confirmation d’e-mail ne permet pas de réinitialiser le mot de passe', async () => {
    await ctx.service.register(learner);
    const token = RecordingNotifier.tokenFrom(ctx.notifier.verifications[0]!.link);
    await expect(
      ctx.service.resetPassword({ token, password: 'nouveaumdp99' }),
    ).rejects.toBeInstanceOf(BusinessRuleError);
  });
});
