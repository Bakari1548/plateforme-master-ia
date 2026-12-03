import type { ContentBundleInput, ContentReportDto, WeekDetail } from '@mia/shared';
import { eq } from 'drizzle-orm';
import { afterAll, beforeEach, describe, expect, it } from 'vitest';
import { auditLogs } from '../../src/infrastructure/database/schema.js';
import { createTestContext, resetWithCurriculum, signedInAgent } from './helpers.js';

const ctx = createTestContext();
const API = '/api/v1';
const COURSE = `${API}/courses/parcours-master-ia`;

const exercise = (n: number) => ({
  statementMarkdown: `Énoncé ${n}`,
  solutionMarkdown: `Correction ${n}`,
});

const bundle = (): ContentBundleInput => ({
  weeks: [
    {
      blockNumber: 0,
      number: 2,
      title: 'Python scientifique',
      objective: 'NumPy, pandas, graphiques.',
      lessons: [
        {
          title: 'Tableaux NumPy',
          estimatedMinutes: 45,
          contentMarkdown: '## Créer un tableau',
          exercises: [exercise(1)],
        },
        {
          title: 'Broadcasting',
          estimatedMinutes: 30,
          contentMarkdown: '## Étirer les formes',
          exercises: [exercise(2), exercise(3)],
        },
      ],
      exercises: [exercise(4)],
      labMarkdown: '## TP',
    },
    {
      blockNumber: 1,
      number: 5,
      title: 'Vecteurs',
      objective: 'Bloc fermé.',
      lessons: [
        {
          title: 'Vecteurs',
          estimatedMinutes: null,
          contentMarkdown: '## Vecteurs',
          exercises: [],
        },
      ],
    },
  ],
});

beforeEach(async () => {
  await resetWithCurriculum(ctx.connection);
  ctx.notifier.verifications.length = 0;
});

afterAll(async () => {
  await ctx.connection.close();
});

async function setup() {
  const admin = await signedInAgent(ctx, 'admin@example.sn', { admin: true, name: 'Awa' });
  await admin.post(`${API}/admin/import`).send({ dryRun: false, bundle: bundle() }).expect(200);
  const preview = async (n: number) =>
    (await admin.get(`${COURSE}/weeks/${n}?preview=true`).expect(200)).body as WeekDetail;
  for (const n of [2, 5]) {
    await admin
      .patch(`${API}/admin/weeks/${(await preview(n)).id}`)
      .send({ status: 'PUBLISHED' })
      .expect(204);
  }
  const learner = await signedInAgent(ctx, 'moussa@example.sn');
  return { admin, learner, preview };
}

describe('Cours d’une semaine : import et lecture', () => {
  it('importe les cours dans l’ordre, chacun avec ses exercices', async () => {
    const { learner } = await setup();
    const week = (await learner.get(`${COURSE}/weeks/2`).expect(200)).body as WeekDetail;
    expect(week.lessons.map((l) => [l.position, l.title, l.estimatedMinutes])).toEqual([
      [1, 'Tableaux NumPy', 45],
      [2, 'Broadcasting', 30],
    ]);
    const byLesson = (id: string | null) =>
      week.exercises.filter((e) => e.lessonId === id).map((e) => e.statementMarkdown);
    expect(byLesson(week.lessons[0]!.id)).toEqual(['Énoncé 1']);
    expect(byLesson(week.lessons[1]!.id)).toEqual(['Énoncé 2', 'Énoncé 3']);
    expect(byLesson(null)).toEqual(['Énoncé 4']);
    expect(week.progress).toMatchObject({ lessonsCompleted: 0, lessonsTotal: 2 });
  });

  it('un réimport identique ne change rien ; un cours modifié garde l’avancement', async () => {
    const { admin, learner } = await setup();
    const week = (await learner.get(`${COURSE}/weeks/2`).expect(200)).body as WeekDetail;
    await learner
      .put(`${API}/lessons/${week.lessons[0]!.id}/progress`)
      .send({ done: true })
      .expect(200);

    const same = await admin
      .post(`${API}/admin/import`)
      .send({ dryRun: false, bundle: bundle() })
      .expect(200);
    expect(same.body).toMatchObject({ unchanged: 2 });
    expect(same.body.weeks[0]).toMatchObject({ lessons: 2 });

    const changed = bundle();
    changed.weeks[0]!.lessons![0]!.contentMarkdown = '## Créer un tableau (corrigé)';
    changed.weeks[0]!.lessons!.push({ title: 'pandas', contentMarkdown: '## DataFrame' });
    const report = await admin
      .post(`${API}/admin/import`)
      .send({ dryRun: false, bundle: changed })
      .expect(200);
    expect(report.body.weeks[0]).toMatchObject({ action: 'UPDATE', lessons: 3 });

    const after = (await learner.get(`${COURSE}/weeks/2`).expect(200)).body as WeekDetail;
    expect(after.lessons).toHaveLength(3);
    expect(after.lessons[0]).toMatchObject({
      id: week.lessons[0]!.id,
      version: 2,
      completed: true,
    });
    expect(after.progress).toMatchObject({ lessonsCompleted: 1, lessonsTotal: 3 });
  });
});

describe('Cours : suivi par l’apprenant', () => {
  it('marque un cours comme terminé, puis l’annule', async () => {
    const { learner } = await setup();
    const week = (await learner.get(`${COURSE}/weeks/2`).expect(200)).body as WeekDetail;
    const first = week.lessons[0]!.id;
    const done = await learner
      .put(`${API}/lessons/${first}/progress`)
      .send({ done: true })
      .expect(200);
    expect(done.body).toMatchObject({ lessonsCompleted: 1, lessonsTotal: 2, completed: false });
    // Deux fois de suite : sans effet.
    await learner.put(`${API}/lessons/${first}/progress`).send({ done: true }).expect(200);
    const undone = await learner
      .put(`${API}/lessons/${first}/progress`)
      .send({ done: false })
      .expect(200);
    expect(undone.body).toMatchObject({ lessonsCompleted: 0 });
  });

  it('refuse un cours d’un bloc fermé, inconnu, ou sans session', async () => {
    const { learner, preview } = await setup();
    const closed = (await preview(5)).lessons[0]!.id;
    await learner.put(`${API}/lessons/${closed}/progress`).send({ done: true }).expect(403);
    await learner
      .put(`${API}/lessons/00000000-0000-4000-8000-000000000000/progress`)
      .send({ done: true })
      .expect(404);
    await learner.put(`${API}/lessons/pas-un-uuid/progress`).send({ done: true }).expect(400);
  });
});

describe('Cours : administration', () => {
  it('ajoute, modifie, réordonne et supprime des cours, et trace chaque action', async () => {
    const { admin, preview } = await setup();
    const week = await preview(2);

    const added = await admin
      .post(`${API}/admin/weeks/${week.id}/lessons`)
      .send({ title: 'pandas', estimatedMinutes: 60, contentMarkdown: '## DataFrame' })
      .expect(201);
    expect(added.body).toMatchObject({ position: 3, title: 'pandas', version: 1 });
    expect((await preview(2)).version).toBe(week.version + 1);

    await admin
      .post(`${API}/admin/weeks/${week.id}/lessons`)
      .send({ title: 'Vide', contentMarkdown: '' })
      .expect(400);
    const updated = await admin
      .patch(`${API}/admin/lessons/${added.body.id}`)
      .send({
        title: 'pandas en pratique',
        estimatedMinutes: 50,
        contentMarkdown: '## DataFrame et Series',
      })
      .expect(200);
    expect(updated.body).toMatchObject({ version: 2, title: 'pandas en pratique' });

    const [l1, l2] = week.lessons;
    await admin
      .put(`${API}/admin/weeks/${week.id}/lessons/order`)
      .send({ lessonIds: [added.body.id, l1!.id, l2!.id] })
      .expect(204);
    await admin
      .put(`${API}/admin/weeks/${week.id}/lessons/order`)
      .send({ lessonIds: [l1!.id, l2!.id] })
      .expect(400);
    expect((await preview(2)).lessons.map((l) => l.title)).toEqual([
      'pandas en pratique',
      'Tableaux NumPy',
      'Broadcasting',
    ]);

    // Supprimer un cours : les suivants remontent, ses exercices restent dans la semaine.
    await admin.delete(`${API}/admin/lessons/${l1!.id}`).expect(204);
    const after = await preview(2);
    expect(after.lessons.map((l) => [l.position, l.title])).toEqual([
      [1, 'pandas en pratique'],
      [2, 'Broadcasting'],
    ]);
    expect(after.exercises.find((e) => e.statementMarkdown === 'Énoncé 1')?.lessonId).toBeNull();

    const actions = (await ctx.connection.db.select().from(auditLogs)).map((l) => l.action);
    expect(actions).toEqual(
      expect.arrayContaining([
        'LESSON_CREATED',
        'LESSON_UPDATED',
        'LESSONS_REORDERED',
        'LESSON_DELETED',
      ]),
    );
  });

  it('rattache un exercice à un cours de la même semaine seulement', async () => {
    const { admin, preview } = await setup();
    const week = await preview(2);
    const other = (await preview(5)).lessons[0]!.id;
    const created = await admin
      .post(`${API}/admin/weeks/${week.id}/exercises`)
      .send({ ...exercise(9), lessonId: week.lessons[1]!.id })
      .expect(201);
    expect(created.body.lessonId).toBe(week.lessons[1]!.id);
    const wrong = await admin
      .post(`${API}/admin/weeks/${week.id}/exercises`)
      .send({ ...exercise(10), lessonId: other })
      .expect(400);
    expect(wrong.body.error.details.fields.lessonId).toBeDefined();
    const detached = await admin
      .patch(`${API}/admin/exercises/${created.body.id}`)
      .send({ ...exercise(9), lessonId: null })
      .expect(200);
    expect(detached.body.lessonId).toBeNull();
  });

  it('les routes d’administration des cours sont réservées aux administrateurs', async () => {
    const { learner, preview } = await setup();
    const week = await preview(2);
    await learner
      .post(`${API}/admin/weeks/${week.id}/lessons`)
      .send({ title: 'Intrus', contentMarkdown: 'Non' })
      .expect(403);
    await learner.delete(`${API}/admin/lessons/${week.lessons[0]!.id}`).expect(403);
  });
});

describe('Signaler une erreur dans un cours', () => {
  it('rattache le signalement au cours et à sa semaine', async () => {
    const { admin, learner, preview } = await setup();
    const week = await preview(2);
    await learner
      .post(`${API}/reports`)
      .send({ lessonId: week.lessons[1]!.id, message: 'La règle du broadcasting est mal énoncée.' })
      .expect(201);
    const [report] = (await admin.get(`${API}/admin/reports`).expect(200))
      .body as ContentReportDto[];
    expect(report!.target).toEqual({
      kind: 'LESSON',
      label: 'Cours 2 · Broadcasting',
      weekNumber: 2,
    });
    const closed = (await preview(5)).lessons[0]!.id;
    await learner
      .post(`${API}/reports`)
      .send({ lessonId: closed, message: 'Cours d’un bloc fermé.' })
      .expect(403);
    const logs = await ctx.connection.db
      .select()
      .from(auditLogs)
      .where(eq(auditLogs.action, 'REPORT_RESOLVED'));
    expect(logs).toHaveLength(0);
  });
});
