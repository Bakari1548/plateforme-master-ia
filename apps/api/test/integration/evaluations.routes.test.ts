import type {
  AdminAssessment,
  AttemptResult,
  ContentBundleInput,
  CourseOverview,
  DiagnosticInfo,
  ExamInfo,
  LearnerSummary,
  StartedAttempt,
} from '@mia/shared';
import { eq } from 'drizzle-orm';
import request from 'supertest';
import { afterAll, beforeEach, describe, expect, it } from 'vitest';
import { auditLogs, blocks } from '../../src/infrastructure/database/schema.js';
import { createTestContext, resetWithCurriculum, signedInAgent } from './helpers.js';

const ctx = createTestContext();
const API = '/api/v1';
const COURSE = `${API}/courses/parcours-master-ia`;
const HOUR = 3_600_000;

const choice = (theme: string, prompt: string, extra: Record<string, unknown> = {}) => ({
  type: 'SINGLE_CHOICE' as const,
  theme,
  prompt,
  explanation: 'Explication.',
  choices: [
    { id: 'a', text: 'Faux' },
    { id: 'b', text: 'Juste' },
  ],
  correctAnswer: 'b',
  ...extra,
});

const bundle = (extra: Partial<ContentBundleInput> = {}): ContentBundleInput => ({
  weeks: [
    {
      blockNumber: 0,
      number: 1,
      title: 'Bien démarrer',
      objective: 'Faire le point.',
      lessonMarkdown: '## Leçon',
    },
    {
      blockNumber: 1,
      number: 3,
      title: 'Vecteurs',
      objective: 'Vecteurs.',
      lessonMarkdown: '## Vecteurs',
    },
    {
      blockNumber: 1,
      number: 4,
      title: 'Matrices',
      objective: 'Matrices.',
      lessonMarkdown: '## Matrices',
    },
  ],
  diagnostic: {
    questions: [
      choice('Analyse', 'A1'),
      choice('Analyse', 'A2'),
      choice('Algèbre linéaire', 'L1'),
      choice('Algèbre linéaire', 'L2'),
    ],
  },
  exams: [
    {
      blockNumber: 1,
      passThreshold: 75,
      durationMinutes: 30,
      drawRules: [
        { theme: 'Vecteurs', count: 2 },
        { theme: 'Matrices', count: 2 },
      ],
      questions: [
        choice('Vecteurs', 'V1', { weekNumber: 3 }),
        choice('Vecteurs', 'V2', { weekNumber: 3 }),
        choice('Matrices', 'M1', { weekNumber: 4 }),
        choice('Matrices', 'M2', { weekNumber: 4 }),
        choice('Matrices', 'M3', { weekNumber: 4 }),
      ],
    },
  ],
  ...extra,
});

beforeEach(async () => {
  await resetWithCurriculum(ctx.connection);
  ctx.notifier.verifications.length = 0;
});

afterAll(async () => {
  await ctx.connection.close();
});

async function importAndPublish(admin: request.Agent, data = bundle()) {
  const report = await admin
    .post(`${API}/admin/import`)
    .send({ dryRun: false, bundle: data })
    .expect(200);
  await admin.patch(`${API}/admin/diagnostic`).send({ status: 'PUBLISHED' }).expect(200);
  const blockId = await blockIdOf(1);
  await admin
    .patch(`${API}/admin/blocks/${blockId}/exam`)
    .send({ status: 'PUBLISHED' })
    .expect(200);
  return report.body;
}

async function blockIdOf(number: number): Promise<string> {
  const [row] = await ctx.connection.db
    .select({ id: blocks.id })
    .from(blocks)
    .where(eq(blocks.number, number));
  return row!.id;
}

/** Réponses justes ou fausses, d'après le texte des choix (l'ordre est mélangé). */
function answers(started: StartedAttempt, correct: (prompt: string) => boolean) {
  return started.questions.map((q) => ({
    questionId: q.questionId,
    answer: q.choices!.find((c) => c.text === (correct(q.prompt) ? 'Juste' : 'Faux'))!.id,
  }));
}

describe('Import du diagnostic et des examens (ADM-05)', () => {
  it('crée les évaluations en brouillon, puis ne change rien au réimport', async () => {
    const admin = await signedInAgent(ctx, 'admin@example.sn', { admin: true });
    const first = await admin
      .post(`${API}/admin/import`)
      .send({ dryRun: false, bundle: bundle() })
      .expect(200);
    expect(first.body.assessments).toEqual([
      { label: 'Test de diagnostic', action: 'CREATE', questions: 4 },
      { label: 'Examen de bilan · Bloc 1', action: 'CREATE', questions: 5 },
    ]);
    const diagnostic = (await admin.get(`${API}/admin/diagnostic`).expect(200))
      .body as AdminAssessment;
    expect(diagnostic).toMatchObject({ type: 'DIAGNOSTIC', status: 'DRAFT' });
    const exam = (await admin.get(`${API}/admin/blocks/${await blockIdOf(1)}/exam`).expect(200))
      .body as AdminAssessment;
    expect(exam).toMatchObject({
      status: 'DRAFT',
      passThreshold: 75,
      durationMinutes: 30,
      retryDelayHours: 48,
    });
    expect(exam.questions.map((q) => q.weekNumber)).toEqual([3, 3, 4, 4, 4]);
    expect(exam.themes).toEqual([
      { theme: 'Vecteurs', available: 2, required: 2 },
      { theme: 'Matrices', available: 3, required: 2 },
    ]);

    const again = await admin
      .post(`${API}/admin/import`)
      .send({ dryRun: true, bundle: bundle() })
      .expect(200);
    expect(again.body.assessments.map((a: { action: string }) => a.action)).toEqual([
      'UNCHANGED',
      'UNCHANGED',
    ]);
  });

  it('refuse une question d’examen rattachée à une semaine d’un autre bloc', async () => {
    const admin = await signedInAgent(ctx, 'admin@example.sn', { admin: true });
    const data = bundle();
    data.exams![0]!.questions[0] = choice('Vecteurs', 'V1', { weekNumber: 1 });
    const res = await admin
      .post(`${API}/admin/import`)
      .send({ dryRun: true, bundle: data })
      .expect(400);
    expect(res.body.error.message).toContain('semaine 1');
  });
});

describe('Test de diagnostic (TEST-01, RG-04, RG-10)', () => {
  it('se passe une fois, donne un profil par domaine et ouvre le bloc 1', async () => {
    const admin = await signedInAgent(ctx, 'admin@example.sn', { admin: true });
    const learner = await signedInAgent(ctx, 'awa@example.sn');
    await admin.post(`${API}/admin/import`).send({ dryRun: false, bundle: bundle() }).expect(200);

    // En brouillon, le diagnostic n'existe pas pour l'apprenant.
    await learner.get(`${COURSE}/diagnostic`).expect(404);
    await admin.patch(`${API}/admin/diagnostic`).send({ status: 'PUBLISHED' }).expect(200);

    let overview = (await learner.get(COURSE).expect(200)).body as CourseOverview;
    expect(overview.diagnostic).toEqual({ available: true, done: false });
    expect(overview.blocks.find((b) => b.number === 1)!.state).toBe('LOCKED');

    const info = (await learner.get(`${COURSE}/diagnostic`).expect(200)).body as DiagnosticInfo;
    expect(info).toMatchObject({ status: 'NOT_STARTED', questionCount: 4 });

    const started = (
      await learner.post(`${API}/assessments/${info.assessmentId}/attempts`).expect(201)
    ).body as StartedAttempt;
    const [first] = started.questions;
    await learner
      .put(`${API}/attempts/${started.attemptId}/answers/${first!.questionId}`)
      .send({ answer: first!.choices!.find((c) => c.text === 'Juste')!.id })
      .expect(204);
    const resumed = (
      await learner.get(`${API}/attempts/${started.attemptId}/questions`).expect(200)
    ).body as StartedAttempt;
    expect(resumed.answers[first!.questionId]).toBeTruthy();
    expect((await learner.get(`${COURSE}/diagnostic`)).body.status).toBe('IN_PROGRESS');

    const result = (
      await learner
        .post(`${API}/attempts/${started.attemptId}/submit`)
        .send({ answers: answers(started, (p) => p !== 'L2') })
        .expect(200)
    ).body as AttemptResult;
    expect(result.kind).toBe('DIAGNOSTIC');
    expect(result.report.byTheme.map((t) => [t.theme, t.level])).toEqual([
      ['Analyse', 'MASTERED'],
      ['Algèbre linéaire', 'TO_REVIEW'],
    ]);

    overview = (await learner.get(COURSE).expect(200)).body as CourseOverview;
    expect(overview.diagnostic.done).toBe(true);
    expect(overview.blocks.find((b) => b.number === 1)!.state).toBe('OPEN');

    const done = (await learner.get(`${COURSE}/diagnostic`).expect(200)).body as DiagnosticInfo;
    expect(done).toMatchObject({ status: 'DONE', attemptId: started.attemptId });
    expect(done.profile).toHaveLength(2);
    await learner.post(`${API}/assessments/${info.assessmentId}/attempts`).expect(422);
  });
});

describe('Examen de bilan (TEST-02 à TEST-04, RG-05, RG-06, RG-10)', () => {
  it('échec, attente de 48 h, réussite : le bloc suivant s’ouvre', async () => {
    const admin = await signedInAgent(ctx, 'admin@example.sn', { admin: true });
    const learner = await signedInAgent(ctx, 'awa@example.sn');
    await importAndPublish(admin);

    // Bloc 1 fermé tant que le diagnostic n'est pas fait.
    await learner.get(`${COURSE}/blocks/1/exam`).expect(403);
    const me = (await learner.get(`${API}/auth/me`)).body as { id: string };
    await admin.post(`${API}/admin/users/${me.id}/unlocks`).send({ blockNumber: 1 }).expect(201);
    await admin.post(`${API}/admin/users/${me.id}/unlocks`).send({ blockNumber: 1 }).expect(200);

    const info = (await learner.get(`${COURSE}/blocks/1/exam`).expect(200)).body as ExamInfo;
    expect(info).toMatchObject({
      status: 'AVAILABLE',
      questionCount: 4,
      durationMinutes: 30,
      passThreshold: 75,
    });

    const started = (
      await learner.post(`${API}/assessments/${info.assessmentId}/attempts`).expect(201)
    ).body as StartedAttempt;
    expect(started.questions).toHaveLength(4);
    expect(started.expiresAt).not.toBeNull();
    expect(JSON.stringify(started)).not.toMatch(/correctAnswer|Explication/);
    expect((await learner.get(`${COURSE}/blocks/1/exam`)).body.status).toBe('IN_PROGRESS');

    const failed = (
      await learner
        .post(`${API}/attempts/${started.attemptId}/submit`)
        .send({ answers: answers(started, (p) => p.startsWith('V')) })
        .expect(200)
    ).body as AttemptResult;
    expect(failed).toMatchObject({ kind: 'EXAM', scorePercent: 50, passed: false, blockNumber: 1 });
    expect(failed.report.weeksToReview).toEqual([{ number: 4, title: 'Matrices' }]);
    expect(failed.nextAttemptAt).not.toBeNull();

    const waiting = (await learner.get(`${COURSE}/blocks/1/exam`).expect(200)).body as ExamInfo;
    expect(waiting).toMatchObject({ status: 'WAITING', nextAttemptAt: failed.nextAttemptAt });
    const refused = await learner
      .post(`${API}/assessments/${info.assessmentId}/attempts`)
      .expect(422);
    expect(refused.body.error.details).toMatchObject({ nextAttemptAt: failed.nextAttemptAt });

    ctx.clock.advance(48 * HOUR + 60_000);
    const second = (
      await learner.post(`${API}/assessments/${info.assessmentId}/attempts`).expect(201)
    ).body as StartedAttempt;
    const passed = (
      await learner
        .post(`${API}/attempts/${second.attemptId}/submit`)
        .send({ answers: answers(second, () => true) })
        .expect(200)
    ).body as AttemptResult;
    expect(passed).toMatchObject({ scorePercent: 100, passed: true, nextAttemptAt: null });

    const overview = (await learner.get(COURSE).expect(200)).body as CourseOverview;
    const block1 = overview.blocks.find((b) => b.number === 1)!;
    expect(block1).toMatchObject({ hasExam: true, examPassed: true });
    expect(overview.blocks.find((b) => b.number === 2)!.state).toBe('OPEN');
    expect((await learner.get(`${COURSE}/blocks/1/exam`)).body.status).toBe('PASSED');
    await learner.post(`${API}/assessments/${info.assessmentId}/attempts`).expect(422);
  });

  it('un examen laissé ouvert est corrigé à l’heure limite', async () => {
    const admin = await signedInAgent(ctx, 'admin@example.sn', { admin: true });
    const learner = await signedInAgent(ctx, 'awa@example.sn');
    await importAndPublish(admin);
    const me = (await learner.get(`${API}/auth/me`)).body as { id: string };
    await admin.post(`${API}/admin/users/${me.id}/unlocks`).send({ blockNumber: 1 }).expect(201);

    const info = (await learner.get(`${COURSE}/blocks/1/exam`)).body as ExamInfo;
    const started = (await learner.post(`${API}/assessments/${info.assessmentId}/attempts`))
      .body as StartedAttempt;
    const [first] = started.questions;
    await learner
      .put(`${API}/attempts/${started.attemptId}/answers/${first!.questionId}`)
      .send({ answer: first!.choices!.find((c) => c.text === 'Juste')!.id })
      .expect(204);

    ctx.clock.advance(31 * 60_000);
    await learner
      .put(`${API}/attempts/${started.attemptId}/answers/${first!.questionId}`)
      .send({ answer: 'a' })
      .expect(422);
    const after = (await learner.get(`${COURSE}/blocks/1/exam`).expect(200)).body as ExamInfo;
    expect(after).toMatchObject({ status: 'WAITING', attemptCount: 1, bestScore: 25 });
    const result = (await learner.get(`${API}/attempts/${started.attemptId}`).expect(200))
      .body as AttemptResult;
    expect(result).toMatchObject({
      scorePercent: 25,
      closedByTimeout: true,
      submittedAt: started.expiresAt,
    });
  });

  it('cache la tentative aux autres apprenants (RG-13)', async () => {
    const admin = await signedInAgent(ctx, 'admin@example.sn', { admin: true });
    const awa = await signedInAgent(ctx, 'awa@example.sn');
    const moussa = await signedInAgent(ctx, 'moussa@example.sn');
    await importAndPublish(admin);
    const info = (await awa.get(`${COURSE}/diagnostic`)).body as DiagnosticInfo;
    const started = (await awa.post(`${API}/assessments/${info.assessmentId}/attempts`))
      .body as StartedAttempt;
    await moussa.get(`${API}/attempts/${started.attemptId}/questions`).expect(404);
    await moussa
      .put(`${API}/attempts/${started.attemptId}/answers/${started.questions[0]!.questionId}`)
      .send({ answer: 'b' })
      .expect(404);
  });
});

describe('Administration des examens et des apprenants (ADM-02, RG-05, RG-11)', () => {
  it('refuse de publier un examen sans répartition ou à banque insuffisante', async () => {
    const admin = await signedInAgent(ctx, 'admin@example.sn', { admin: true });
    await admin
      .post(`${API}/admin/import`)
      .send({ dryRun: false, bundle: bundle({ exams: [] }) })
      .expect(200);
    const blockId = await blockIdOf(1);

    const empty = (await admin.get(`${API}/admin/blocks/${blockId}/exam`).expect(200))
      .body as AdminAssessment;
    expect(empty).toMatchObject({
      assessmentId: null,
      passThreshold: 86,
      durationMinutes: 60,
      status: 'DRAFT',
    });

    await admin
      .patch(`${API}/admin/blocks/${blockId}/exam`)
      .send({ status: 'PUBLISHED' })
      .expect(422);
    const created = (
      await admin
        .post(`${API}/admin/blocks/${blockId}/exam/questions`)
        .send(choice('Vecteurs', 'V1', { weekNumber: 3 }))
        .expect(201)
    ).body as AdminAssessment;
    expect(created.questions[0]).toMatchObject({ weekNumber: 3 });
    await admin
      .post(`${API}/admin/blocks/${blockId}/exam/questions`)
      .send(choice('Vecteurs', 'V2', { weekNumber: 1 }))
      .expect(400);

    const tooMany = await admin
      .patch(`${API}/admin/blocks/${blockId}/exam`)
      .send({ drawRules: [{ theme: 'Vecteurs', count: 2 }], status: 'PUBLISHED' })
      .expect(422);
    expect(tooMany.body.error.message).toContain('Vecteurs');
    const ok = (
      await admin
        .patch(`${API}/admin/blocks/${blockId}/exam`)
        .send({
          drawRules: [{ theme: 'Vecteurs', count: 1 }],
          status: 'PUBLISHED',
          durationMinutes: 45,
        })
        .expect(200)
    ).body as AdminAssessment;
    expect(ok).toMatchObject({ status: 'PUBLISHED', durationMinutes: 45 });
    // Retirer la seule question rendrait le tirage impossible.
    await admin.delete(`${API}/admin/questions/${ok.questions[0]!.id}`).expect(422);
  });

  it('liste les apprenants et trace l’ouverture manuelle d’un bloc ; interdit aux apprenants', async () => {
    const admin = await signedInAgent(ctx, 'admin@example.sn', { admin: true });
    const learner = await signedInAgent(ctx, 'awa@example.sn');
    const me = (await learner.get(`${API}/auth/me`)).body as { id: string };
    await learner.get(`${API}/admin/learners`).expect(403);
    await learner.post(`${API}/admin/users/${me.id}/unlocks`).send({ blockNumber: 1 }).expect(403);

    await admin.post(`${API}/admin/users/${me.id}/unlocks`).send({ blockNumber: 3 }).expect(201);
    await admin.post(`${API}/admin/users/${me.id}/unlocks`).send({ blockNumber: 0 }).expect(400);
    await admin
      .post(`${API}/admin/users/00000000-0000-4000-8000-000000000000/unlocks`)
      .send({ blockNumber: 1 })
      .expect(404);

    const list = (await admin.get(`${API}/admin/learners`).expect(200)).body as LearnerSummary[];
    const awa = list.find((l) => l.email === 'awa@example.sn')!;
    expect(awa.unlockedBlocks).toEqual([
      { number: 0, reason: 'AUTOMATIC' },
      { number: 3, reason: 'MANUAL' },
    ]);
    expect(awa).toMatchObject({ diagnosticDone: false, passedExamBlocks: [] });

    const logs = await ctx.connection.db
      .select({ action: auditLogs.action, details: auditLogs.details })
      .from(auditLogs)
      .where(eq(auditLogs.entityId, me.id));
    expect(logs).toEqual([{ action: 'BLOCK_UNLOCKED', details: { blockNumber: 3 } }]);
  });
});

describe('Sécurité des routes', () => {
  it('exige une session et valide les paramètres', async () => {
    const learner = await signedInAgent(ctx, 'awa@example.sn');
    await request(ctx.app).get(`${COURSE}/diagnostic`).expect(401);
    await learner.get(`${COURSE}/blocks/abc/exam`).expect(400);
    await learner.get(`${COURSE}/blocks/1/exam`).expect(403);
    await learner.get(`${COURSE}/blocks/0/exam`).expect(404);
    await learner.get(`${API}/attempts/pas-un-uuid/questions`).expect(400);
    await learner
      .put(`${API}/attempts/00000000-0000-4000-8000-000000000000/answers/pas-un-uuid`)
      .send({ answer: 'a' })
      .expect(400);
  });
});
