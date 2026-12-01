import type { BlockNotesDto, ContentReportDto, NoteDto, WeekDetail } from '@mia/shared';
import { eq } from 'drizzle-orm';
import supertest from 'supertest';
import { afterAll, beforeEach, describe, expect, it } from 'vitest';
import { auditLogs, questions } from '../../src/infrastructure/database/schema.js';
import { createTestContext, resetWithCurriculum, signedInAgent } from './helpers.js';

const ctx = createTestContext();
const API = '/api/v1';
const COURSE = `${API}/courses/parcours-master-ia`;

const week = (blockNumber: number, number: number, title: string) => ({
  blockNumber,
  number,
  title,
  objective: 'Objectif.',
  lessonMarkdown: '## Leçon',
  exercises: [{ statementMarkdown: 'Calculer 2 + 2.', solutionMarkdown: '4' }],
  quiz: {
    passThreshold: 70,
    questions: [
      {
        type: 'TRUE_FALSE' as const,
        theme: 'Bases',
        prompt: 'Une matrice carrée est toujours inversible.',
        explanation: 'Faux : il faut un déterminant non nul.',
        correctAnswer: false,
      },
    ],
  },
});

beforeEach(async () => {
  await resetWithCurriculum(ctx.connection);
  ctx.notifier.verifications.length = 0;
  ctx.mailer.sent.length = 0;
});

afterAll(async () => {
  await ctx.connection.close();
});

/** Importe et publie la semaine 1 (bloc 0, ouvert) et la semaine 5 (bloc 1, fermé). */
async function setup() {
  const admin = await signedInAgent(ctx, 'admin@example.sn', { admin: true, name: 'Awa Admin' });
  await admin
    .post(`${API}/admin/import`)
    .send({
      dryRun: false,
      bundle: { weeks: [week(0, 1, 'Bien démarrer'), week(1, 5, 'Vecteurs')] },
    })
    .expect(200);
  const ids: Record<number, WeekDetail> = {};
  for (const n of [1, 5]) {
    const w = (await admin.get(`${COURSE}/weeks/${n}?preview=true`).expect(200)).body as WeekDetail;
    await admin.patch(`${API}/admin/weeks/${w.id}`).send({ status: 'PUBLISHED' }).expect(204);
    ids[n] = w;
  }
  const learner = await signedInAgent(ctx, 'moussa@example.sn', { name: 'Moussa' });
  return { admin, learner, week1: ids[1]!, week5: ids[5]! };
}

describe('Fiches de révision (FICHE-01, FICHE-02)', () => {
  it('écrit, modifie et vide la fiche d’une semaine ouverte', async () => {
    const { learner, week1 } = await setup();
    const empty = (await learner.get(`${API}/weeks/${week1.id}/note`).expect(200)).body as NoteDto;
    expect(empty).toEqual({ weekId: week1.id, contentMarkdown: '', updatedAt: null });

    const saved = (
      await learner
        .put(`${API}/weeks/${week1.id}/note`)
        .send({ contentMarkdown: '## À retenir\n- $\\det(A) \\neq 0$' })
        .expect(200)
    ).body as NoteDto;
    expect(saved.updatedAt).not.toBeNull();
    await learner
      .put(`${API}/weeks/${week1.id}/note`)
      .send({ contentMarkdown: 'Version 2' })
      .expect(200);
    expect((await learner.get(`${API}/weeks/${week1.id}/note`)).body.contentMarkdown).toBe(
      'Version 2',
    );

    // Une fiche vidée disparaît.
    await learner
      .put(`${API}/weeks/${week1.id}/note`)
      .send({ contentMarkdown: '  \n' })
      .expect(200);
    expect((await learner.get(`${API}/weeks/${week1.id}/note`)).body.updatedAt).toBeNull();
  });

  it('chacun ne voit que ses fiches ; une semaine fermée est refusée', async () => {
    const { admin, learner, week1, week5 } = await setup();
    await learner
      .put(`${API}/weeks/${week1.id}/note`)
      .send({ contentMarkdown: 'À moi' })
      .expect(200);
    expect((await admin.get(`${API}/weeks/${week1.id}/note`)).body.contentMarkdown).toBe('');
    await learner.put(`${API}/weeks/${week5.id}/note`).send({ contentMarkdown: 'Non' }).expect(403);
    await learner.get(`${COURSE}/blocks/1/notes`).expect(403);
  });

  it('rassemble les fiches d’un bloc, semaine par semaine', async () => {
    const { learner, week1 } = await setup();
    await learner
      .put(`${API}/weeks/${week1.id}/note`)
      .send({ contentMarkdown: 'Résumé' })
      .expect(200);
    const notes = (await learner.get(`${COURSE}/blocks/0/notes`).expect(200)).body as BlockNotesDto;
    expect(notes).toMatchObject({
      block: { number: 0 },
      learnerName: 'Moussa',
      weeks: [{ number: 1, title: 'Bien démarrer', contentMarkdown: 'Résumé' }],
    });
  });

  it('refuse une fiche trop longue et exige une session', async () => {
    const { learner, week1 } = await setup();
    await learner
      .put(`${API}/weeks/${week1.id}/note`)
      .send({ contentMarkdown: 'x'.repeat(20_001) })
      .expect(400);
    await supertest(ctx.app).get(`${API}/weeks/${week1.id}/note`).expect(401);
  });
});

describe('Signalements (PAR-06)', () => {
  it('signale une question, prévient l’administrateur, puis la traite', async () => {
    const { admin, learner } = await setup();
    const [question] = await ctx.connection.db
      .select({ id: questions.id })
      .from(questions)
      .limit(1);
    const created = await learner
      .post(`${API}/reports`)
      .send({
        questionId: question!.id,
        message: 'La correction indique « vrai » au lieu de « faux ».',
      })
      .expect(201);

    expect(ctx.mailer.sent).toHaveLength(1);
    expect(ctx.mailer.sent[0]).toMatchObject({ to: 'admin@example.sn' });
    expect(ctx.mailer.sent[0]!.subject).toContain('Une matrice carrée');

    const open = (await admin.get(`${API}/admin/reports?status=OPEN`).expect(200))
      .body as ContentReportDto[];
    expect(open).toHaveLength(1);
    expect(open[0]).toMatchObject({
      status: 'OPEN',
      learnerName: 'Moussa',
      target: { kind: 'QUESTION', weekNumber: 1 },
    });

    const fixed = (
      await admin
        .patch(`${API}/admin/reports/${created.body.id}`)
        .send({ status: 'FIXED', resolutionNote: 'Corrigé dans la banque.' })
        .expect(200)
    ).body as ContentReportDto;
    expect(fixed).toMatchObject({ status: 'FIXED', resolvedByName: 'Awa Admin' });
    await admin
      .patch(`${API}/admin/reports/${created.body.id}`)
      .send({ status: 'REJECTED' })
      .expect(422);

    const audit = await ctx.connection.db
      .select()
      .from(auditLogs)
      .where(eq(auditLogs.action, 'REPORT_RESOLVED'));
    expect(audit).toHaveLength(1);
  });

  it('signale un exercice ou une semaine ouverte, pas une semaine fermée', async () => {
    const { learner, week1, week5 } = await setup();
    await learner
      .post(`${API}/reports`)
      .send({ exerciseId: week1.exercises[0]!.id, message: 'La correction donne 5 au lieu de 4.' })
      .expect(201);
    await learner
      .post(`${API}/reports`)
      .send({ weekId: week1.id, message: 'Un lien de la leçon est cassé.' })
      .expect(201);
    await learner
      .post(`${API}/reports`)
      .send({ weekId: week5.id, message: 'Je ne devrais pas voir ceci.' })
      .expect(403);
    await learner
      .post(`${API}/reports`)
      .send({ exerciseId: week5.exercises[0]!.id, message: 'Exercice d’un bloc fermé.' })
      .expect(403);
  });

  it('valide le message et la cible ; réserve le traitement aux administrateurs', async () => {
    const { learner, week1 } = await setup();
    const short = await learner
      .post(`${API}/reports`)
      .send({ weekId: week1.id, message: 'Faux' })
      .expect(400);
    expect(short.body.error.details.fields.message).toBeDefined();
    await learner.post(`${API}/reports`).send({ message: 'Il manque la cible ici.' }).expect(400);
    await learner
      .post(`${API}/reports`)
      .send({
        questionId: '00000000-0000-4000-8000-000000000000',
        message: 'Question inconnue ici.',
      })
      .expect(404);
    await learner.get(`${API}/admin/reports`).expect(403);
  });

  it('limite les signalements en attente par apprenant', async () => {
    const { learner, week1 } = await setup();
    for (let i = 0; i < 20; i++) {
      await learner
        .post(`${API}/reports`)
        .send({ weekId: week1.id, message: `Signalement numéro ${i + 1}.` })
        .expect(201);
    }
    await learner
      .post(`${API}/reports`)
      .send({ weekId: week1.id, message: 'Un de trop pour aujourd’hui.' })
      .expect(422);
  });
});
