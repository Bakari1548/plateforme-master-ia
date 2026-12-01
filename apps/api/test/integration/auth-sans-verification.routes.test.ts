import request from 'supertest';
import { afterAll, beforeEach, describe, expect, it } from 'vitest';
import { createTestContext, resetWithCurriculum } from './helpers.js';

// Configuration de production actuelle : pas de service d'e-mails, donc pas de confirmation.
const ctx = createTestContext({ EMAIL_VERIFICATION_REQUIRED: 'false' });
// Même base, ancienne configuration : pour créer un compte resté en attente de confirmation.
const before = createTestContext({ EMAIL_VERIFICATION_REQUIRED: 'true' });
const learner = { name: 'Awa Diop', email: 'awa@example.sn', password: 'motdepasse42' };

beforeEach(async () => {
  await resetWithCurriculum(ctx.connection);
  ctx.notifier.verifications.length = 0;
});

afterAll(async () => {
  await ctx.connection.close();
  await before.connection.close();
});

describe('Inscription sans confirmation d’e-mail', () => {
  it('connecte l’apprenant tout de suite et l’inscrit à la formation', async () => {
    const agent = request.agent(ctx.app);
    const res = await agent.post('/api/v1/auth/register').send(learner).expect(201);
    expect(res.body.user).toMatchObject({ email: learner.email, emailVerified: true });
    expect(res.headers['set-cookie']?.[0]).toMatch(/HttpOnly/);
    expect(ctx.notifier.verifications).toHaveLength(0);

    await agent.get('/api/v1/auth/me').expect(200);
    const course = await agent.get('/api/v1/courses/parcours-master-ia').expect(200);
    expect(course.body.blocks[0]).toMatchObject({ number: 0, state: 'OPEN' });
  });

  it('permet ensuite de se reconnecter normalement', async () => {
    await request(ctx.app).post('/api/v1/auth/register').send(learner).expect(201);
    await request(ctx.app)
      .post('/api/v1/auth/login')
      .send({ email: learner.email, password: learner.password })
      .expect(200);
  });

  it('active à la connexion un compte créé quand la confirmation était exigée', async () => {
    await request(before.app).post('/api/v1/auth/register').send(learner).expect(201);
    const agent = request.agent(ctx.app);
    const res = await agent
      .post('/api/v1/auth/login')
      .send({ email: learner.email, password: learner.password })
      .expect(200);
    expect(res.body).toMatchObject({ email: learner.email, emailVerified: true });
    const course = await agent.get('/api/v1/courses/parcours-master-ia').expect(200);
    expect(course.body.blocks[0]).toMatchObject({ number: 0, state: 'OPEN' });
  });
});
