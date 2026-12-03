import type { ContentBundleInput, CourseOverview, ImportReport, WeekDetail } from '@mia/shared';
import { eq } from 'drizzle-orm';
import request from 'supertest';
import { afterAll, beforeEach, describe, expect, it } from 'vitest';
import {
  auditLogs,
  blockUnlocks,
  enrollments,
  users,
} from '../../src/infrastructure/database/schema.js';
import { createTestContext, resetWithCurriculum, signedInAgent } from './helpers.js';

const ctx = createTestContext();
const COURSE = '/api/v1/courses/parcours-master-ia';

const bundle: ContentBundleInput = {
  weeks: [
    {
      blockNumber: 0,
      number: 1,
      title: 'Test de diagnostic en maths',
      objective: 'Savoir où vous en êtes.',
      estimatedHours: 10,
      lessonMarkdown: '# Diagnostic\n\nLa formule $e^{i\\pi} + 1 = 0$.',
      labMarkdown: 'Faites le test.',
      resources: [
        {
          title: 'Khan Academy',
          url: 'https://fr.khanacademy.org',
          type: 'COURSE',
          language: 'fr',
        },
      ],
      exercises: [{ statementMarkdown: 'Dériver $x^2$.', solutionMarkdown: '$2x$' }],
    },
    {
      blockNumber: 1,
      number: 3,
      title: 'Vecteurs et espaces vectoriels',
      objective: 'Manipuler des vecteurs.',
      lessonMarkdown: '# Vecteurs',
    },
  ],
};

beforeEach(async () => {
  await resetWithCurriculum(ctx.connection);
  ctx.notifier.verifications.length = 0;
});

afterAll(async () => {
  await ctx.connection.close();
});

function importBundle(admin: request.Agent, dryRun = false, data = bundle) {
  return admin.post('/api/v1/admin/import').send({ dryRun, bundle: data });
}

async function weekId(admin: request.Agent, number: number): Promise<string> {
  const res = await admin.get(`${COURSE}/weeks/${number}?preview=true`).expect(200);
  return (res.body as WeekDetail).id;
}

describe('Inscription automatique (RG-01)', () => {
  it('la confirmation de l’adresse inscrit à la formation et ouvre le bloc 0', async () => {
    await signedInAgent(ctx, 'awa@example.sn');
    const [user] = await ctx.connection.db
      .select()
      .from(users)
      .where(eq(users.email, 'awa@example.sn'));
    const enrolled = await ctx.connection.db
      .select()
      .from(enrollments)
      .where(eq(enrollments.userId, user!.id));
    const unlocks = await ctx.connection.db
      .select()
      .from(blockUnlocks)
      .where(eq(blockUnlocks.userId, user!.id));
    expect(enrolled).toHaveLength(1);
    expect(unlocks).toHaveLength(1);
    expect(unlocks[0]!.reason).toBe('AUTOMATIC');
  });
});

describe('GET /courses/:slug (PAR-01)', () => {
  it('exige une session', async () => {
    await request(ctx.app).get(COURSE).expect(401);
  });

  it('montre les 7 blocs : le bloc 0 ouvert, les autres verrouillés', async () => {
    const learner = await signedInAgent(ctx, 'awa@example.sn');
    const res = await learner.get(COURSE).expect(200);
    const overview = res.body as CourseOverview;
    expect(overview.blocks.map((b) => b.state)).toEqual(['OPEN', ...Array(6).fill('LOCKED')]);
  });

  it('un administrateur voit le parcours comme un apprenant, sauf en aperçu', async () => {
    const admin = await signedInAgent(ctx, 'admin@example.sn', { admin: true });
    const normal = (await admin.get(COURSE).expect(200)).body as CourseOverview;
    expect(normal.blocks.filter((b) => b.state === 'OPEN')).toHaveLength(1);
    const preview = (await admin.get(`${COURSE}?preview=true`).expect(200)).body as CourseOverview;
    expect(preview.blocks.every((b) => b.state === 'OPEN')).toBe(true);
  });

  it('l’aperçu est ignoré pour un apprenant', async () => {
    const learner = await signedInAgent(ctx, 'awa@example.sn');
    const res = await learner.get(`${COURSE}?preview=true`).expect(200);
    expect((res.body as CourseOverview).blocks.filter((b) => b.state === 'OPEN')).toHaveLength(1);
  });

  it('répond 404 pour une formation inconnue', async () => {
    const learner = await signedInAgent(ctx, 'awa@example.sn');
    await learner.get('/api/v1/courses/inconnue').expect(404);
  });
});

describe('Import du contenu (ADM-05)', () => {
  it('la simulation ne modifie rien ; l’import crée les semaines en brouillon', async () => {
    const admin = await signedInAgent(ctx, 'admin@example.sn', { admin: true });

    const dry = (await importBundle(admin, true).expect(200)).body as ImportReport;
    expect(dry).toMatchObject({ dryRun: true, created: 2, updated: 0, unchanged: 0 });
    await admin.get(`${COURSE}/weeks/1?preview=true`).expect(404);

    const real = (await importBundle(admin).expect(200)).body as ImportReport;
    expect(real).toMatchObject({ dryRun: false, created: 2 });
    const week = (await admin.get(`${COURSE}/weeks/1?preview=true`).expect(200)).body as WeekDetail;
    expect(week).toMatchObject({ status: 'DRAFT', version: 1 });
    expect(week.resources).toHaveLength(1);
    expect(week.exercises).toHaveLength(1);
  });

  it('réimporter le même fichier ne change rien ; un contenu modifié passe à la version suivante et garde son statut', async () => {
    const admin = await signedInAgent(ctx, 'admin@example.sn', { admin: true });
    await importBundle(admin).expect(200);
    await admin
      .patch(`/api/v1/admin/weeks/${await weekId(admin, 1)}`)
      .send({ status: 'PUBLISHED' })
      .expect(204);

    const same = (await importBundle(admin).expect(200)).body as ImportReport;
    expect(same).toMatchObject({ created: 0, updated: 0, unchanged: 2 });

    const changed = structuredClone(bundle);
    changed.weeks[0]!.lessonMarkdown = '# Diagnostic (corrigé)';
    const lessonId = (
      (await admin.get(`${COURSE}/weeks/1?preview=true`).expect(200)).body as WeekDetail
    ).lessons[0]!.id;
    const report = (await importBundle(admin, false, changed).expect(200)).body as ImportReport;
    expect(report.weeks[0]).toMatchObject({ action: 'UPDATE', newWeekVersion: 2 });
    const week = (await admin.get(`${COURSE}/weeks/1?preview=true`).expect(200)).body as WeekDetail;
    expect(week).toMatchObject({ version: 2, status: 'PUBLISHED' });
    // Le cours est mis à jour sur place : même identifiant, nouvelle version.
    expect(week.lessons).toEqual([
      expect.objectContaining({
        id: lessonId,
        version: 2,
        contentMarkdown: '# Diagnostic (corrigé)',
      }),
    ]);
  });

  it('refuse un bloc inconnu ou une semaine en double (400), sans rien écrire', async () => {
    const admin = await signedInAgent(ctx, 'admin@example.sn', { admin: true });
    const badBlock = { weeks: [{ ...bundle.weeks[1]!, blockNumber: 42 }] };
    const res = await importBundle(admin, false, badBlock).expect(400);
    expect(res.body.error.message).toMatch(/bloc 42/);
    await importBundle(admin, false, { weeks: [bundle.weeks[0]!, bundle.weeks[0]!] }).expect(400);
    await admin.get(`${COURSE}/weeks/1?preview=true`).expect(404);
  });
});

describe('Accès d’un apprenant aux semaines (PAR-02, RG-13)', () => {
  it('ne voit une semaine qu’une fois publiée, et seulement dans un bloc ouvert', async () => {
    const admin = await signedInAgent(ctx, 'admin@example.sn', { admin: true });
    const learner = await signedInAgent(ctx, 'awa@example.sn');
    await importBundle(admin).expect(200);

    await learner.get(`${COURSE}/weeks/1`).expect(404);
    await admin
      .patch(`/api/v1/admin/weeks/${await weekId(admin, 1)}`)
      .send({ status: 'PUBLISHED' })
      .expect(204);
    await admin
      .patch(`/api/v1/admin/weeks/${await weekId(admin, 3)}`)
      .send({ status: 'PUBLISHED' })
      .expect(204);

    const week = (await learner.get(`${COURSE}/weeks/1`).expect(200)).body as WeekDetail;
    // Un fichier à l'ancien format (leçon unique) donne un seul cours, titré comme la semaine.
    expect(week.lessons).toHaveLength(1);
    expect(week.lessons[0]).toMatchObject({ position: 1, title: week.title, completed: false });
    expect(week.lessons[0]!.contentMarkdown).toContain('e^{i\\pi}');
    expect(week.progress).toMatchObject({ lessonsCompleted: 0, lessonsTotal: 1 });
    expect(week.nextWeekNumber).toBe(3);

    const locked = await learner.get(`${COURSE}/weeks/3`).expect(403);
    expect(locked.body.error.code).toBe('FORBIDDEN');
  });

  it('refuse un numéro de semaine invalide (400)', async () => {
    const learner = await signedInAgent(ctx, 'awa@example.sn');
    await learner.get(`${COURSE}/weeks/abc`).expect(400);
  });
});

describe('Administration du contenu (ADM-01, NF-03)', () => {
  it('est interdite aux apprenants (403)', async () => {
    const learner = await signedInAgent(ctx, 'awa@example.sn');
    await learner.post('/api/v1/admin/import').send({ dryRun: true, bundle }).expect(403);
    await learner.get('/api/v1/admin/audit-logs').expect(403);
  });

  it('gère une semaine, ses ressources et ses exercices, et trace chaque action', async () => {
    const admin = await signedInAgent(ctx, 'admin@example.sn', { admin: true });
    const overview = (await admin.get(`${COURSE}?preview=true`).expect(200)).body as CourseOverview;
    const block0 = overview.blocks[0]!.id;

    const created = await admin
      .post('/api/v1/admin/weeks')
      .send({
        blockId: block0,
        number: 2,
        title: 'Python scientifique',
        objective: 'NumPy et Pandas.',
      })
      .expect(201);
    const id = created.body.id as string;
    await admin
      .post('/api/v1/admin/weeks')
      .send({ blockId: block0, number: 2, title: 'Doublon', objective: 'Même numéro.' })
      .expect(409);

    await admin.patch(`/api/v1/admin/weeks/${id}`).send({ labMarkdown: '# TP NumPy' }).expect(204);
    let week = (await admin.get(`${COURSE}/weeks/2?preview=true`).expect(200)).body as WeekDetail;
    expect(week.version).toBe(2);

    await admin
      .post(`/api/v1/admin/weeks/${id}/resources`)
      .send({ title: 'Lien', url: 'javascript:alert(1)', type: 'OTHER' })
      .expect(400);
    const resource = await admin
      .post(`/api/v1/admin/weeks/${id}/resources`)
      .send({
        title: 'Documentation NumPy',
        url: 'https://numpy.org/doc/',
        type: 'TOOL',
        language: 'en',
      })
      .expect(201);
    const exercise = await admin
      .post(`/api/v1/admin/weeks/${id}/exercises`)
      .send({ statementMarkdown: 'Créer un tableau 3×3.', solutionMarkdown: '`np.zeros((3, 3))`' })
      .expect(201);
    const updated = await admin
      .patch(`/api/v1/admin/exercises/${exercise.body.id}`)
      .send({
        statementMarkdown: 'Créer une matrice 3×3 de zéros.',
        solutionMarkdown: '`np.zeros((3, 3))`',
      })
      .expect(200);
    expect(updated.body.version).toBe(2);

    await admin.delete(`/api/v1/admin/resources/${resource.body.id}`).expect(204);
    week = (await admin.get(`${COURSE}/weeks/2?preview=true`).expect(200)).body as WeekDetail;
    expect(week.resources).toHaveLength(0);
    expect(week.exercises).toHaveLength(1);

    await admin.delete(`/api/v1/admin/weeks/${id}`).expect(204);
    await admin.get(`${COURSE}/weeks/2?preview=true`).expect(404);

    const actions = (
      await ctx.connection.db.select({ action: auditLogs.action }).from(auditLogs)
    ).map((r) => r.action);
    expect(actions).toEqual(
      expect.arrayContaining([
        'WEEK_CREATED',
        'WEEK_UPDATED',
        'RESOURCE_CREATED',
        'EXERCISE_CREATED',
        'EXERCISE_UPDATED',
        'RESOURCE_DELETED',
        'WEEK_DELETED',
      ]),
    );
    const logs = await admin.get('/api/v1/admin/audit-logs').expect(200);
    expect(logs.body.length).toBe(actions.length);
  });

  it('accepte une leçon longue (plus de 100 Ko)', async () => {
    const admin = await signedInAgent(ctx, 'admin@example.sn', { admin: true });
    await importBundle(admin).expect(200);
    const longLesson = '# Leçon\n\n' + 'Une phrase de la leçon. '.repeat(6000);
    expect(longLesson.length).toBeGreaterThan(100_000);
    await admin
      .patch(`/api/v1/admin/weeks/${await weekId(admin, 1)}`)
      .send({ lessonMarkdown: longLesson })
      .expect(204);
  });

  it('refuse un identifiant mal formé (400) et un identifiant inconnu (404)', async () => {
    const admin = await signedInAgent(ctx, 'admin@example.sn', { admin: true });
    await admin.patch('/api/v1/admin/weeks/pas-un-uuid').send({ title: 'Titre' }).expect(400);
    await admin
      .patch('/api/v1/admin/weeks/00000000-0000-4000-8000-000000000000')
      .send({ title: 'Titre' })
      .expect(404);
  });
});
