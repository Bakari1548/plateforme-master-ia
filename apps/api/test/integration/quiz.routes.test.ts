import type {
  AdminQuiz,
  AttemptResult,
  ContentBundleInput,
  HistoryEntry,
  QuizInfo,
  StartedAttempt,
  WeekDetail,
} from '@mia/shared';
import { eq } from 'drizzle-orm';
import type request from 'supertest';
import { afterAll, beforeEach, describe, expect, it } from 'vitest';
import { auditLogs, questions } from '../../src/infrastructure/database/schema.js';
import { createTestContext, resetWithCurriculum, signedInAgent } from './helpers.js';

const ctx = createTestContext();
const API = '/api/v1';
const COURSE = `${API}/courses/parcours-master-ia`;

const quiz = {
  passThreshold: 70,
  questions: [
    {
      type: 'SINGLE_CHOICE' as const,
      theme: 'Dérivées',
      prompt: 'Dérivée de $x^2$ ?',
      explanation: 'Règle de la puissance.',
      choices: [
        { id: 'a', text: '$x$' },
        { id: 'b', text: '$2x$' },
      ],
      correctAnswer: 'b',
    },
    {
      type: 'TRUE_FALSE' as const,
      theme: 'Matrices',
      prompt: 'Le produit matriciel est commutatif.',
      explanation: 'Contre-exemple : AB ≠ BA.',
      correctAnswer: false,
    },
    {
      type: 'NUMERIC' as const,
      theme: 'Dérivées',
      prompt: 'Calculez $f′(3)$ pour $f(x) = x^2$.',
      explanation: '$2 × 3 = 6$.',
      correctAnswer: 6,
      tolerance: 0,
    },
  ],
};

const bundle = (q: unknown = quiz): ContentBundleInput => ({
  weeks: [
    {
      blockNumber: 0,
      number: 1,
      title: 'Bien démarrer',
      objective: 'Faire le point.',
      lessonMarkdown: '## Leçon',
      quiz: q as ContentBundleInput['weeks'][number]['quiz'],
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

/** Importe la semaine 1 avec son quiz, la publie, et renvoie son identifiant. */
async function publishWeek(admin: request.Agent, data = bundle()): Promise<string> {
  await admin.post(`${API}/admin/import`).send({ dryRun: false, bundle: data }).expect(200);
  const week = (await admin.get(`${COURSE}/weeks/1?preview=true`).expect(200)).body as WeekDetail;
  await admin.patch(`${API}/admin/weeks/${week.id}`).send({ status: 'PUBLISHED' }).expect(204);
  return week.id;
}

/** Réponses justes, d'après l'énoncé de chaque question (l'ordre est mélangé). */
function rightAnswers(started: StartedAttempt) {
  return started.questions.map((q) => ({
    questionId: q.questionId,
    answer:
      q.type === 'SINGLE_CHOICE'
        ? q.choices!.find((c) => c.text === '$2x$')!.id
        : q.type === 'TRUE_FALSE'
          ? false
          : 6,
  }));
}

describe('Quiz hebdomadaire (QUIZ-01 à QUIZ-04)', () => {
  it('se passe de bout en bout : départ sans réponses, correction, résultat, historique', async () => {
    const admin = await signedInAgent(ctx, 'admin@example.sn', { admin: true });
    const learner = await signedInAgent(ctx, 'awa@example.sn');
    const weekId = await publishWeek(admin);

    const week = (await learner.get(`${COURSE}/weeks/1`).expect(200)).body as WeekDetail;
    expect(week.hasQuiz).toBe(true);
    expect(week.progress).toEqual({
      lessonsCompleted: 0,
      lessonsTotal: 1,
      labDone: false,
      quizPassed: false,
      bestQuizScore: null,
      completed: false,
    });

    const info = (await learner.get(`${API}/weeks/${weekId}/quiz`).expect(200)).body as QuizInfo;
    expect(info).toMatchObject({ questionCount: 3, passThreshold: 70, attemptCount: 0 });

    const started = (
      await learner.post(`${API}/assessments/${info.assessmentId}/attempts`).expect(201)
    ).body as StartedAttempt;
    expect(started.questions).toHaveLength(3);
    expect(JSON.stringify(started)).not.toMatch(/correctAnswer|explanation|puissance/);

    // Résultat refusé avant la correction.
    await learner.get(`${API}/attempts/${started.attemptId}`).expect(422);

    const answers = rightAnswers(started);
    answers[0] = { ...answers[0]!, answer: answers[0]!.answer === false ? true : 'x' };
    const result = (
      await learner
        .post(`${API}/attempts/${started.attemptId}/submit`)
        .send({ answers })
        .expect(200)
    ).body as AttemptResult;
    expect(result.scorePercent).toBe(66.7);
    expect(result.passed).toBe(false);
    expect(result.questions[0]).toMatchObject({ isCorrect: false });
    expect(result.questions.every((q) => q.explanation.length > 0)).toBe(true);

    // Deuxième tentative, toute juste : la semaine n'est pas terminée tant que le TP n'est pas fait.
    const second = (
      await learner.post(`${API}/assessments/${info.assessmentId}/attempts`).expect(201)
    ).body as StartedAttempt;
    const passed = (
      await learner
        .post(`${API}/attempts/${second.attemptId}/submit`)
        .send({ answers: rightAnswers(second) })
        .expect(200)
    ).body as AttemptResult;
    expect(passed).toMatchObject({ scorePercent: 100, passed: true, weekNumber: 1 });

    const detail = (await learner.get(`${COURSE}/weeks/1`).expect(200)).body as WeekDetail;
    let progress = detail.progress;
    expect(progress).toEqual({
      lessonsCompleted: 0,
      lessonsTotal: 1,
      labDone: false,
      quizPassed: true,
      bestQuizScore: 100,
      completed: false,
    });

    const lab = await learner.put(`${API}/weeks/${weekId}/lab`).send({ done: true }).expect(200);
    expect(lab.body).toMatchObject({ labDone: true, completed: false });
    // Dernière étape : le cours marqué comme terminé.
    const lesson = await learner
      .put(`${API}/lessons/${detail.lessons[0]!.id}/progress`)
      .send({ done: true })
      .expect(200);
    expect(lesson.body).toMatchObject({ lessonsCompleted: 1, completed: true });
    progress = ((await learner.get(`${COURSE}/weeks/1`).expect(200)).body as WeekDetail).progress;
    expect(progress.completed).toBe(true);

    const again = (await learner.get(`${API}/weeks/${weekId}/quiz`).expect(200)).body as QuizInfo;
    expect(again).toMatchObject({ attemptCount: 2, bestScore: 100, passed: true });

    const history = (await learner.get(`${API}/me/history`).expect(200)).body as HistoryEntry[];
    expect(history.map((h) => h.scorePercent)).toEqual([100, 66.7]);
    expect(history[0]).toMatchObject({ type: 'QUIZ', weekNumber: 1, passed: true });
  });

  it('refuse une seconde correction (422) et cache la tentative aux autres (404)', async () => {
    const admin = await signedInAgent(ctx, 'admin@example.sn', { admin: true });
    const awa = await signedInAgent(ctx, 'awa@example.sn');
    const moussa = await signedInAgent(ctx, 'moussa@example.sn');
    const weekId = await publishWeek(admin);
    const info = (await awa.get(`${API}/weeks/${weekId}/quiz`)).body as QuizInfo;
    const started = (await awa.post(`${API}/assessments/${info.assessmentId}/attempts`))
      .body as StartedAttempt;

    await moussa
      .post(`${API}/attempts/${started.attemptId}/submit`)
      .send({ answers: [] })
      .expect(404);
    await awa.post(`${API}/attempts/${started.attemptId}/submit`).send({ answers: [] }).expect(200);
    await awa.post(`${API}/attempts/${started.attemptId}/submit`).send({ answers: [] }).expect(422);
    await moussa.get(`${API}/attempts/${started.attemptId}`).expect(404);
    expect((await moussa.get(`${API}/me/history`).expect(200)).body).toEqual([]);
  });

  it('exige une session, valide les identifiants, et cache le quiz d’une semaine non publiée', async () => {
    const admin = await signedInAgent(ctx, 'admin@example.sn', { admin: true });
    const learner = await signedInAgent(ctx, 'awa@example.sn');
    await admin.post(`${API}/admin/import`).send({ dryRun: false, bundle: bundle() }).expect(200);
    const week = (await admin.get(`${COURSE}/weeks/1?preview=true`)).body as WeekDetail;

    const anonymous = (await import('supertest')).default(ctx.app);
    await anonymous.get(`${API}/me/history`).expect(401);
    await learner.get(`${API}/weeks/pas-un-uuid/quiz`).expect(400);
    await learner.get(`${API}/weeks/${week.id}/quiz`).expect(404);
    await learner.put(`${API}/weeks/${week.id}/lab`).send({ done: true }).expect(404);
    await learner.put(`${API}/weeks/${week.id}/lab`).send({ done: 'oui' }).expect(400);
    await anonymous.get(`${API}/route-inconnue`).expect(404);
  });

  it('sans quiz publié, les cours et le TP suffisent à terminer la semaine (RG-02)', async () => {
    const admin = await signedInAgent(ctx, 'admin@example.sn', { admin: true });
    const learner = await signedInAgent(ctx, 'awa@example.sn');
    const data = bundle();
    delete data.weeks[0]!.quiz;
    const weekId = await publishWeek(admin, data);

    expect((await learner.get(`${API}/weeks/${weekId}/quiz`).expect(200)).body).toBeNull();
    const lab = await learner.put(`${API}/weeks/${weekId}/lab`).send({ done: true }).expect(200);
    expect(lab.body).toMatchObject({ lessonsCompleted: 0, lessonsTotal: 1, completed: false });
    const week = (await learner.get(`${COURSE}/weeks/1`).expect(200)).body as WeekDetail;
    const done = await learner
      .put(`${API}/lessons/${week.lessons[0]!.id}/progress`)
      .send({ done: true })
      .expect(200);
    expect(done.body).toMatchObject({ lessonsCompleted: 1, completed: true });
  });
});

describe('Import des quiz (ADM-05)', () => {
  it('crée le quiz, ne change rien au réimport, versionne une question modifiée', async () => {
    const admin = await signedInAgent(ctx, 'admin@example.sn', { admin: true });
    const weekId = await publishWeek(admin);
    const first = (await admin.get(`${API}/admin/weeks/${weekId}/quiz`).expect(200))
      .body as AdminQuiz;
    expect(first.questions.map((q) => [q.type, q.version])).toEqual([
      ['SINGLE_CHOICE', 1],
      ['TRUE_FALSE', 1],
      ['NUMERIC', 1],
    ]);

    const same = await admin
      .post(`${API}/admin/import`)
      .send({ dryRun: true, bundle: bundle() })
      .expect(200);
    expect(same.body.weeks[0]).toMatchObject({ action: 'UNCHANGED', quizQuestions: 3 });

    const changed = structuredClone(quiz);
    changed.questions[2]!.correctAnswer = 7;
    changed.questions.splice(1, 1);
    const report = await admin
      .post(`${API}/admin/import`)
      .send({ dryRun: false, bundle: bundle(changed) })
      .expect(200);
    expect(report.body.weeks[0]).toMatchObject({ action: 'UPDATE', quizQuestions: 2 });

    const after = (await admin.get(`${API}/admin/weeks/${weekId}/quiz`)).body as AdminQuiz;
    expect(after.questions.map((q) => [q.type, q.version])).toEqual([
      ['SINGLE_CHOICE', 1],
      ['NUMERIC', 2],
    ]);
    // L'ancienne question n'est pas supprimée : les tentatives passées la référencent encore.
    const rows = await ctx.connection.db.select({ active: questions.isActive }).from(questions);
    expect(rows.filter((r) => !r.active)).toHaveLength(1);
  });
});

describe('Administration des questions (ADM-02)', () => {
  it('est interdite aux apprenants', async () => {
    const admin = await signedInAgent(ctx, 'admin@example.sn', { admin: true });
    const learner = await signedInAgent(ctx, 'awa@example.sn');
    const weekId = await publishWeek(admin);
    await learner.get(`${API}/admin/weeks/${weekId}/quiz`).expect(403);
  });

  it('ajoute, modifie et retire des questions, et trace chaque action', async () => {
    const admin = await signedInAgent(ctx, 'admin@example.sn', { admin: true });
    const data = bundle();
    delete data.weeks[0]!.quiz;
    const weekId = await publishWeek(admin, data);

    const empty = (await admin.get(`${API}/admin/weeks/${weekId}/quiz`).expect(200))
      .body as AdminQuiz;
    expect(empty).toMatchObject({ assessmentId: null, questions: [] });

    const created = (
      await admin
        .post(`${API}/admin/weeks/${weekId}/quiz/questions`)
        .send(quiz.questions[0])
        .expect(201)
    ).body as AdminQuiz;
    expect(created.questions).toHaveLength(1);
    const id = created.questions[0]!.id;

    await admin
      .post(`${API}/admin/weeks/${weekId}/quiz/questions`)
      .send({ ...quiz.questions[0], correctAnswer: 'z' })
      .expect(400);

    const updated = (
      await admin
        .patch(`${API}/admin/questions/${id}`)
        .send({ ...quiz.questions[0], prompt: 'Dérivée de $x^3$ ?', correctAnswer: 'a' })
        .expect(200)
    ).body as AdminQuiz;
    expect(updated.questions[0]).toMatchObject({ version: 2, correctAnswer: 'a' });

    const settings = (
      await admin.patch(`${API}/admin/weeks/${weekId}/quiz`).send({ passThreshold: 80 }).expect(200)
    ).body as AdminQuiz;
    expect(settings.passThreshold).toBe(80);

    const learner = await signedInAgent(ctx, 'awa@example.sn');
    const info = (await learner.get(`${API}/weeks/${weekId}/quiz`).expect(200)).body as QuizInfo;
    expect(info).toMatchObject({ questionCount: 1, passThreshold: 80 });

    const removed = (await admin.delete(`${API}/admin/questions/${id}`).expect(200))
      .body as AdminQuiz;
    expect(removed.questions).toEqual([]);
    expect((await learner.get(`${API}/weeks/${weekId}/quiz`).expect(200)).body).toBeNull();

    const actions = (
      await ctx.connection.db
        .select({ action: auditLogs.action })
        .from(auditLogs)
        .where(eq(auditLogs.entityType, 'question'))
    ).map((r) => r.action);
    expect(actions).toEqual(['QUESTION_CREATED', 'QUESTION_UPDATED', 'QUESTION_REMOVED']);
  });
});
