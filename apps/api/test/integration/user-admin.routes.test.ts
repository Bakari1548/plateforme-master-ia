import type { AdminStatsDto, LearnerSummary } from '@mia/shared';
import { eq } from 'drizzle-orm';
import { afterAll, beforeEach, describe, expect, it } from 'vitest';
import { auditLogs, users } from '../../src/infrastructure/database/schema.js';
import { createTestContext, resetWithCurriculum, signedInAgent } from './helpers.js';

const ctx = createTestContext();
const API = '/api/v1';

beforeEach(async () => {
  await resetWithCurriculum(ctx.connection);
  ctx.notifier.verifications.length = 0;
});

afterAll(async () => {
  await ctx.connection.close();
});

const idOf = async (email: string) =>
  (await ctx.connection.db.select({ id: users.id }).from(users).where(eq(users.email, email)))[0]!
    .id;

describe('Rôles et statut des comptes (ADM-04)', () => {
  it('donne le rôle correcteur, puis désactive un compte et ferme ses sessions', async () => {
    const admin = await signedInAgent(ctx, 'awa@example.sn', { admin: true, name: 'Awa' });
    const learner = await signedInAgent(ctx, 'moussa@example.sn');
    const id = await idOf('moussa@example.sn');

    await admin
      .patch(`${API}/admin/users/${id}`)
      .send({ roles: ['REVIEWER'] })
      .expect(204);
    expect((await learner.get(`${API}/auth/me`)).body.roles.sort()).toEqual([
      'LEARNER',
      'REVIEWER',
    ]);
    await learner.get(`${API}/reviewer/submissions`).expect(200);

    await admin.patch(`${API}/admin/users/${id}`).send({ status: 'DISABLED' }).expect(204);
    await learner.get(`${API}/auth/me`).expect(401);
    const list = (await admin.get(`${API}/admin/learners`)).body as LearnerSummary[];
    expect(list.find((l) => l.id === id)).toMatchObject({ status: 'DISABLED' });

    await admin.patch(`${API}/admin/users/${id}`).send({ roles: [], status: 'ACTIVE' }).expect(204);
    const audit = await ctx.connection.db
      .select()
      .from(auditLogs)
      .where(eq(auditLogs.action, 'USER_ACCESS_UPDATED'));
    expect(audit).toHaveLength(3);
  });

  it('un administrateur ne peut ni se retirer le rôle ni se désactiver', async () => {
    const admin = await signedInAgent(ctx, 'awa@example.sn', { admin: true });
    const self = await idOf('awa@example.sn');
    await admin
      .patch(`${API}/admin/users/${self}`)
      .send({ roles: ['REVIEWER'] })
      .expect(422);
    await admin.patch(`${API}/admin/users/${self}`).send({ status: 'DISABLED' }).expect(422);
  });

  it('valide la demande et la réserve aux administrateurs', async () => {
    const admin = await signedInAgent(ctx, 'awa@example.sn', { admin: true });
    const learner = await signedInAgent(ctx, 'moussa@example.sn');
    const id = await idOf('moussa@example.sn');
    await admin.patch(`${API}/admin/users/${id}`).send({}).expect(400);
    await admin
      .patch(`${API}/admin/users/${id}`)
      .send({ roles: ['LEARNER'] })
      .expect(400);
    await admin
      .patch(`${API}/admin/users/00000000-0000-4000-8000-000000000000`)
      .send({ status: 'ACTIVE' })
      .expect(404);
    await learner
      .patch(`${API}/admin/users/${id}`)
      .send({ roles: ['ADMIN'] })
      .expect(403);
  });
});

describe('Vue d’ensemble (ADM-06)', () => {
  it('compte les apprenants, les blocs ouverts et la file de travail', async () => {
    const admin = await signedInAgent(ctx, 'awa@example.sn', { admin: true });
    await signedInAgent(ctx, 'moussa@example.sn');
    const stats = (await admin.get(`${API}/admin/stats`).expect(200)).body as AdminStatsDto;
    expect(stats.learners).toMatchObject({ total: 2, newLast7Days: 2, disabled: 0 });
    expect(stats.evaluations).toEqual({
      attemptsLast30Days: 0,
      averageScore: null,
      passRate: null,
    });
    expect(stats.toDo).toEqual({ submissionsToReview: 0, openReports: 0 });
    expect(stats.blocks[0]).toMatchObject({
      number: 0,
      opened: 2,
      examPassed: 0,
      projectValidated: null,
    });
    expect(stats.blocks.find((b) => b.number === 2)?.projectValidated).toBe(0);
  });
});
