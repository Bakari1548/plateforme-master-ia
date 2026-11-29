import { eq } from 'drizzle-orm';
import request from 'supertest';
import { afterAll, beforeEach, describe, expect, it } from 'vitest';
import { authTokens, sessions, users } from '../../src/infrastructure/database/schema.js';
import { RecordingNotifier } from '../fakes.js';
import { createTestContext, resetDatabase, WEB_URL } from './helpers.js';

const ctx = createTestContext();
const learner = { name: 'Awa Diop', email: 'awa@example.sn', password: 'motdepasse42' };

beforeEach(async () => {
  await resetDatabase(ctx.connection);
  ctx.notifier.verifications.length = 0;
  ctx.notifier.resets.length = 0;
});

afterAll(async () => {
  await ctx.connection.close();
});

async function registerAndVerify() {
  await request(ctx.app).post('/api/v1/auth/register').send(learner).expect(201);
  const token = RecordingNotifier.tokenFrom(ctx.notifier.verifications.at(-1)!.link);
  await request(ctx.app).post('/api/v1/auth/verify-email').send({ token }).expect(200);
}

describe('API — santé et erreurs génériques', () => {
  it('répond sur /health', async () => {
    const res = await request(ctx.app).get('/api/v1/health').expect(200);
    expect(res.body).toEqual({ status: 'ok' });
  });

  it('renvoie le format d’erreur commun pour une route inconnue', async () => {
    const res = await request(ctx.app).get('/api/v1/inconnue').expect(404);
    expect(res.body).toEqual({ error: { code: 'NOT_FOUND', message: 'Ressource introuvable.' } });
  });

  it('refuse un corps JSON mal formé avec un 400', async () => {
    const res = await request(ctx.app)
      .post('/api/v1/auth/login')
      .set('Content-Type', 'application/json')
      .send('{pas du json')
      .expect(400);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
  });
});

describe('POST /auth/register', () => {
  it('crée le compte, avec le rôle apprenant, en attente de confirmation', async () => {
    await request(ctx.app).post('/api/v1/auth/register').send(learner).expect(201);
    const user = await ctx.connection.db.query.users.findFirst({
      where: eq(users.email, learner.email),
      with: { roles: true },
    });
    expect(user?.status).toBe('PENDING_VERIFICATION');
    expect(user?.roles.map((r) => r.role)).toEqual(['LEARNER']);
    expect(ctx.notifier.verifications).toHaveLength(1);
  });

  it('ne stocke que l’empreinte du jeton de confirmation', async () => {
    await request(ctx.app).post('/api/v1/auth/register').send(learner).expect(201);
    const token = RecordingNotifier.tokenFrom(ctx.notifier.verifications[0]!.link);
    const stored = await ctx.connection.db.select().from(authTokens);
    expect(stored).toHaveLength(1);
    expect(stored[0]!.tokenHash).not.toBe(token);
    expect(stored[0]!.tokenHash).toMatch(/^[0-9a-f]{64}$/);
  });

  it('renvoie les erreurs par champ (400)', async () => {
    const res = await request(ctx.app)
      .post('/api/v1/auth/register')
      .send({ name: 'A', email: 'pas-un-email', password: 'court' })
      .expect(400);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
    expect(Object.keys(res.body.error.details.fields).sort()).toEqual([
      'email',
      'name',
      'password',
    ]);
  });

  it('deux inscriptions simultanées avec la même adresse : une réussit, l’autre reçoit un 409', async () => {
    const [a, b] = await Promise.all([
      request(ctx.app).post('/api/v1/auth/register').send(learner),
      request(ctx.app).post('/api/v1/auth/register').send(learner),
    ]);
    expect([a.status, b.status].sort()).toEqual([201, 409]);
    expect(await ctx.connection.db.select().from(users)).toHaveLength(1);
  });

  it('refuse une adresse déjà utilisée (409), quelle que soit la casse', async () => {
    await request(ctx.app).post('/api/v1/auth/register').send(learner).expect(201);
    const res = await request(ctx.app)
      .post('/api/v1/auth/register')
      .send({ ...learner, email: 'AWA@example.sn' })
      .expect(409);
    expect(res.body.error.code).toBe('CONFLICT');
  });
});

describe('Parcours complet : confirmation, connexion, session, déconnexion', () => {
  it('fonctionne de bout en bout', async () => {
    await request(ctx.app).post('/api/v1/auth/register').send(learner).expect(201);

    const blocked = await request(ctx.app).post('/api/v1/auth/login').send(learner).expect(403);
    expect(blocked.body.error.details).toEqual({ reason: 'EMAIL_NOT_VERIFIED' });

    const token = RecordingNotifier.tokenFrom(ctx.notifier.verifications[0]!.link);
    await request(ctx.app).post('/api/v1/auth/verify-email').send({ token }).expect(200);
    await request(ctx.app).post('/api/v1/auth/verify-email').send({ token }).expect(422);

    const agent = request.agent(ctx.app);
    const login = await agent.post('/api/v1/auth/login').send(learner).expect(200);
    expect(login.body).toMatchObject({
      email: learner.email,
      roles: ['LEARNER'],
      emailVerified: true,
    });
    const cookie = login.headers['set-cookie']?.[0] ?? '';
    expect(cookie).toMatch(/^mia_session=/);
    expect(cookie).toMatch(/HttpOnly/);
    expect(cookie).toMatch(/SameSite=Lax/);

    const me = await agent.get('/api/v1/auth/me').expect(200);
    expect(me.body.email).toBe(learner.email);
    expect(me.body).not.toHaveProperty('passwordHash');

    await agent.post('/api/v1/auth/logout').expect(204);
    await agent.get('/api/v1/auth/me').expect(401);
    expect(await ctx.connection.db.select().from(sessions)).toHaveLength(0);
  });

  it('refuse /auth/me sans session (401)', async () => {
    const res = await request(ctx.app).get('/api/v1/auth/me').expect(401);
    expect(res.body.error.code).toBe('UNAUTHENTICATED');
  });

  it('refuse un mauvais mot de passe (401) sans révéler si le compte existe', async () => {
    await registerAndVerify();
    const wrong = await request(ctx.app)
      .post('/api/v1/auth/login')
      .send({ ...learner, password: 'mauvais123' })
      .expect(401);
    const unknown = await request(ctx.app)
      .post('/api/v1/auth/login')
      .send({ ...learner, email: 'inconnu@example.sn' })
      .expect(401);
    expect(wrong.body).toEqual(unknown.body);
  });

  it('invalide la session quand le compte est désactivé', async () => {
    await registerAndVerify();
    const agent = request.agent(ctx.app);
    await agent.post('/api/v1/auth/login').send(learner).expect(200);
    await ctx.connection.db
      .update(users)
      .set({ status: 'DISABLED' })
      .where(eq(users.email, learner.email));
    await agent.get('/api/v1/auth/me').expect(401);
  });
});

describe('Mot de passe oublié et réinitialisation', () => {
  it('répond pareil pour une adresse inconnue, sans envoyer d’e-mail', async () => {
    const res = await request(ctx.app)
      .post('/api/v1/auth/forgot-password')
      .send({ email: 'inconnu@example.sn' })
      .expect(200);
    expect(res.body.message).toMatch(/Si un compte existe/);
    expect(ctx.notifier.resets).toHaveLength(0);
  });

  it('change le mot de passe et ferme les sessions ouvertes', async () => {
    await registerAndVerify();
    const agent = request.agent(ctx.app);
    await agent.post('/api/v1/auth/login').send(learner).expect(200);

    await request(ctx.app)
      .post('/api/v1/auth/forgot-password')
      .send({ email: learner.email })
      .expect(200);
    const token = RecordingNotifier.tokenFrom(ctx.notifier.resets[0]!.link);
    await request(ctx.app)
      .post('/api/v1/auth/reset-password')
      .send({ token, password: 'nouveaumdp99' })
      .expect(200);

    await agent.get('/api/v1/auth/me').expect(401);
    await request(ctx.app).post('/api/v1/auth/login').send(learner).expect(401);
    await request(ctx.app)
      .post('/api/v1/auth/login')
      .send({ ...learner, password: 'nouveaumdp99' })
      .expect(200);
  });

  it('refuse un lien expiré (422)', async () => {
    await registerAndVerify();
    await request(ctx.app)
      .post('/api/v1/auth/forgot-password')
      .send({ email: learner.email })
      .expect(200);
    const token = RecordingNotifier.tokenFrom(ctx.notifier.resets[0]!.link);
    ctx.clock.advance(60 * 60 * 1000 + 1);
    const res = await request(ctx.app)
      .post('/api/v1/auth/reset-password')
      .send({ token, password: 'nouveaumdp99' })
      .expect(422);
    expect(res.body.error.code).toBe('BUSINESS_RULE');
  });
});

describe('Sécurité', () => {
  it('refuse une requête de modification venant d’une autre origine (CSRF)', async () => {
    const res = await request(ctx.app)
      .post('/api/v1/auth/login')
      .set('Origin', 'https://site-malveillant.example')
      .send(learner)
      .expect(403);
    expect(res.body.error.code).toBe('FORBIDDEN');
  });

  it('accepte l’origine de l’interface', async () => {
    await registerAndVerify();
    await request(ctx.app)
      .post('/api/v1/auth/login')
      .set('Origin', WEB_URL)
      .send(learner)
      .expect(200);
  });

  it('envoie les en-têtes de sécurité (helmet)', async () => {
    const res = await request(ctx.app).get('/api/v1/health');
    expect(res.headers['x-content-type-options']).toBe('nosniff');
    expect(res.headers['x-powered-by']).toBeUndefined();
  });
});
