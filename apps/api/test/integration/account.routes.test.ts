import type { ProfileDto } from '@mia/shared';
import { eq } from 'drizzle-orm';
import supertest from 'supertest';
import { afterAll, beforeEach, describe, expect, it } from 'vitest';
import { auditLogs, storedFiles, users } from '../../src/infrastructure/database/schema.js';
import { createTestContext, resetWithCurriculum, signedInAgent } from './helpers.js';

const ctx = createTestContext();
const API = '/api/v1';
const PASSWORD = 'motdepasse42';

beforeEach(async () => {
  await resetWithCurriculum(ctx.connection);
  ctx.notifier.verifications.length = 0;
});

afterAll(async () => {
  await ctx.connection.close();
});

describe('Mon compte : profil et mot de passe', () => {
  it('lit et modifie le profil', async () => {
    const learner = await signedInAgent(ctx, 'moussa@example.sn', { name: 'Moussa' });
    const before = (await learner.get(`${API}/me/profile`).expect(200)).body as ProfileDto;
    expect(before).toMatchObject({ name: 'Moussa', email: 'moussa@example.sn', goal: null });

    const after = (
      await learner
        .patch(`${API}/me/profile`)
        .send({ name: 'Moussa Ndiaye', educationLevel: 'Licence 3', goal: '  ' })
        .expect(200)
    ).body as ProfileDto;
    expect(after).toMatchObject({ name: 'Moussa Ndiaye', educationLevel: 'Licence 3', goal: null });
    expect((await learner.get(`${API}/auth/me`)).body.name).toBe('Moussa Ndiaye');
    await learner.patch(`${API}/me/profile`).send({ name: 'M' }).expect(400);
  });

  it('change le mot de passe et ferme les autres sessions', async () => {
    const phone = await signedInAgent(ctx, 'moussa@example.sn');
    const laptop = supertest.agent(ctx.app);
    await laptop
      .post(`${API}/auth/login`)
      .send({ email: 'moussa@example.sn', password: PASSWORD })
      .expect(200);

    const wrong = await phone
      .post(`${API}/me/password`)
      .send({ currentPassword: 'mauvais123', newPassword: 'nouveau2026' })
      .expect(400);
    expect(wrong.body.error.details.fields.currentPassword).toBe('Mot de passe incorrect.');

    await phone
      .post(`${API}/me/password`)
      .send({ currentPassword: PASSWORD, newPassword: 'nouveau2026' })
      .expect(204);
    await phone.get(`${API}/auth/me`).expect(200);
    await laptop.get(`${API}/auth/me`).expect(401);
    await supertest(ctx.app)
      .post(`${API}/auth/login`)
      .send({ email: 'moussa@example.sn', password: 'nouveau2026' })
      .expect(200);
  });

  it('exige une session', async () => {
    await supertest(ctx.app).get(`${API}/me/profile`).expect(401);
    await supertest(ctx.app).get(`${API}/me/export`).expect(401);
  });
});

describe('Mon compte : export et suppression', () => {
  it('exporte mes données en JSON, sans mot de passe', async () => {
    const learner = await signedInAgent(ctx, 'moussa@example.sn', { name: 'Moussa' });
    const res = await learner.get(`${API}/me/export`).expect(200);
    expect(res.headers['content-disposition']).toMatch(
      /attachment; filename="?mes-donnees-master-ia-/,
    );
    expect(res.headers['cache-control']).toBe('no-store');
    const data = JSON.parse(res.text);
    expect(data.profile).toMatchObject({ email: 'moussa@example.sn' });
    expect(data.unlockedBlocks).toEqual([expect.objectContaining({ block: 0 })]);
    expect(Object.keys(data)).toEqual(
      expect.arrayContaining(['attempts', 'projectSubmissions', 'notes', 'contentReports']),
    );
    expect(res.text).not.toMatch(/passwordHash|argon|password_hash/i);
  });

  it('supprime le compte et ses fichiers, après confirmation', async () => {
    const learner = await signedInAgent(ctx, 'moussa@example.sn');
    const [user] = await ctx.connection.db
      .select({ id: users.id })
      .from(users)
      .where(eq(users.email, 'moussa@example.sn'));
    // Un rapport de projet stocké pour ce compte doit partir avec lui.
    const key = `submissions/${user!.id}/rapport.pdf`;
    await ctx.connection.db.insert(storedFiles).values({
      key,
      fileName: 'rapport.pdf',
      contentType: 'application/pdf',
      size: 5,
      data: Buffer.from('%PDF-'),
    });
    await ctx.connection.db.execute(
      `with p as (
         insert into projects (block_id, title, statement_markdown, deliverables)
         select id, 'Projet', 'Énoncé', 'Livrables' from blocks where number = 2
         returning id
       )
       insert into submissions (project_id, user_id, version, github_url, report_file_key, status)
       select p.id, '${user!.id}', 1, 'https://github.com/a/b', '${key}', 'DRAFT' from p`,
    );
    await learner
      .post(`${API}/me/delete`)
      .send({ password: PASSWORD, confirmation: 'supprimer' })
      .expect(400);
    await learner
      .post(`${API}/me/delete`)
      .send({ password: 'mauvais123', confirmation: 'SUPPRIMER' })
      .expect(400);
    const done = await learner
      .post(`${API}/me/delete`)
      .send({ password: PASSWORD, confirmation: 'SUPPRIMER' })
      .expect(204);
    expect(done.headers['set-cookie']?.[0]).toMatch(/mia_session=;/);

    expect(await ctx.connection.db.select().from(users).where(eq(users.id, user!.id))).toHaveLength(
      0,
    );
    expect(
      await ctx.connection.db.select().from(storedFiles).where(eq(storedFiles.key, key)),
    ).toHaveLength(0);
    await learner.get(`${API}/auth/me`).expect(401);
    await supertest(ctx.app)
      .post(`${API}/auth/login`)
      .send({ email: 'moussa@example.sn', password: PASSWORD })
      .expect(401);
  });

  it('le seul administrateur ne peut pas supprimer son compte ; ses actions restent au journal', async () => {
    const admin = await signedInAgent(ctx, 'awa@example.sn', { admin: true, name: 'Awa' });
    await admin
      .post(`${API}/me/delete`)
      .send({ password: PASSWORD, confirmation: 'SUPPRIMER' })
      .expect(422);

    const second = await signedInAgent(ctx, 'fatou@example.sn', { admin: true, name: 'Fatou' });
    const learner = await signedInAgent(ctx, 'moussa@example.sn');
    const [moussa] = await ctx.connection.db
      .select({ id: users.id })
      .from(users)
      .where(eq(users.email, 'moussa@example.sn'));
    await second
      .post(`${API}/admin/users/${moussa!.id}/unlocks`)
      .send({ blockNumber: 1 })
      .expect(201);
    await second
      .post(`${API}/me/delete`)
      .send({ password: PASSWORD, confirmation: 'SUPPRIMER' })
      .expect(204);

    const logs = await ctx.connection.db.select().from(auditLogs);
    expect(logs.some((l) => l.actorId === null && l.action === 'BLOCK_UNLOCKED')).toBe(true);
    const journal = await admin.get(`${API}/admin/audit-logs`).expect(200);
    expect(journal.body[0]).toMatchObject({ actorId: null, actorName: null });
    await learner.get(`${API}/auth/me`).expect(200);
  });
});
