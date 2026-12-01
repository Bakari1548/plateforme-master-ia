import type {
  AdminProject,
  CourseOverview,
  HistoryEntry,
  ProjectDto,
  ReviewerQueueItem,
  ReviewerSubmissionDto,
} from '@mia/shared';
import { eq } from 'drizzle-orm';
import type request from 'supertest';
import { afterAll, beforeEach, describe, expect, it } from 'vitest';
import {
  assessments,
  attempts,
  auditLogs,
  blocks,
  users,
} from '../../src/infrastructure/database/schema.js';
import { createTestContext, resetWithCurriculum, signedInAgent } from './helpers.js';

const ctx = createTestContext();
const API = '/api/v1';
const COURSE = `${API}/courses/parcours-master-ia`;
const PDF = Buffer.concat([
  Buffer.from('%PDF-1.4\n'),
  Buffer.alloc(2000, 'a'),
  Buffer.from('\n%%EOF'),
]);

beforeEach(async () => {
  await resetWithCurriculum(ctx.connection);
  ctx.notifier.verifications.length = 0;
  ctx.mailer.sent.length = 0;
});

afterAll(async () => {
  await ctx.connection.close();
});

async function blockId(number: number): Promise<string> {
  const [row] = await ctx.connection.db
    .select({ id: blocks.id })
    .from(blocks)
    .where(eq(blocks.number, number));
  return row!.id;
}

async function userId(email: string): Promise<string> {
  const [row] = await ctx.connection.db
    .select({ id: users.id })
    .from(users)
    .where(eq(users.email, email));
  return row!.id;
}

/** Projet publié du bloc 2, grille de 3 critères (dont un obligatoire). */
async function publishProject(admin: request.Agent): Promise<AdminProject> {
  const b2 = await blockId(2);
  const draft = (
    await admin
      .put(`${API}/admin/blocks/${b2}/project`)
      .send({
        title: 'Projet ML de bout en bout',
        statementMarkdown: '## Énoncé\nConstruire un modèle.',
        deliverablesMarkdown: '- Dépôt GitHub\n- Rapport PDF',
        status: 'DRAFT',
      })
      .expect(200)
  ).body as AdminProject;
  const withCriteria = (
    await admin
      .put(`${API}/admin/projects/${draft.id}/criteria`)
      .send({
        criteria: [
          { label: 'Code propre et testé', maxPoints: 40, required: true },
          { label: 'Modèle et évaluation', maxPoints: 40 },
          { label: 'Rapport', maxPoints: 20 },
        ],
      })
      .expect(200)
  ).body as AdminProject;
  await admin
    .put(`${API}/admin/blocks/${b2}/project`)
    .send({
      title: withCriteria.title,
      statementMarkdown: withCriteria.statementMarkdown,
      deliverablesMarkdown: withCriteria.deliverablesMarkdown,
      status: 'PUBLISHED',
    })
    .expect(200);
  return withCriteria;
}

async function openBlock(admin: request.Agent, email: string, blockNumber: number) {
  await admin
    .post(`${API}/admin/users/${await userId(email)}/unlocks`)
    .send({ blockNumber })
    .expect(201);
}

/** Prépare une version complète (rapport + auto-évaluation) ; renvoie son identifiant. */
async function prepareVersion(
  learner: request.Agent,
  project: AdminProject,
  points: number[],
): Promise<string> {
  const created = (
    await learner
      .post(`${API}/projects/${project.id}/submissions`)
      .send({ githubUrl: 'https://github.com/awa/projet-ml', demoUrl: 'https://demo.example.sn' })
      .expect(201)
  ).body as ProjectDto;
  const id = created.submissions[0]!.id;
  await learner
    .put(`${API}/submissions/${id}/report`)
    .set('Content-Type', 'application/pdf')
    .set('X-File-Name', encodeURIComponent('Rapport projet été.pdf'))
    .send(PDF)
    .expect(200);
  await learner
    .post(`${API}/submissions/${id}/self-review`)
    .send({
      scores: project.criteria.map((c, i) => ({ criterionId: c.id, points: points[i] })),
      comment: 'Je pense avoir couvert l’essentiel.',
    })
    .expect(200);
  return id;
}

const review = (
  project: AdminProject,
  points: number[],
  comment = 'Bon travail, détails ci-dessous.',
) => ({
  scores: project.criteria.map((c, i) => ({ criterionId: c.id, points: points[i] })),
  comment,
});

describe('Projet avec correcteur obligatoire (scénario d’acceptation 5)', () => {
  it('dépôt, auto-évaluation, « à corriger », version 2 validée, un e-mail à chaque étape', async () => {
    const admin = await signedInAgent(ctx, 'admin@example.sn', { admin: true, name: 'Admin' });
    const reviewer = await signedInAgent(ctx, 'correcteur@example.sn', {
      reviewer: true,
      name: 'Moussa',
    });
    const learner = await signedInAgent(ctx, 'awa@example.sn', { name: 'Awa' });
    const project = await publishProject(admin);
    await admin
      .patch(`${API}/admin/settings`)
      .send({ reviewMode: 'REVIEWER_REQUIRED' })
      .expect(200);
    await openBlock(admin, 'awa@example.sn', 2);

    // Page projet (PROJ-01).
    const page = (await learner.get(`${API}/projects/${project.id}`).expect(200))
      .body as ProjectDto;
    expect(page).toMatchObject({
      reviewMode: 'REVIEWER_REQUIRED',
      canCreateVersion: true,
      passScore: 60,
    });
    expect(page.criteria.map((c) => c.maxPoints)).toEqual([40, 40, 20]);

    // Version 1 : envoi impossible sans rapport ni auto-évaluation.
    const v1 = (
      await learner
        .post(`${API}/projects/${project.id}/submissions`)
        .send({ githubUrl: 'https://github.com/awa/projet-ml' })
        .expect(201)
    ).body as ProjectDto;
    const v1Id = v1.submissions[0]!.id;
    const missing = await learner.post(`${API}/submissions/${v1Id}/submit`).expect(422);
    expect(missing.body.error.message).toContain('rapport PDF');
    await learner
      .put(`${API}/submissions/${v1Id}/report`)
      .set('Content-Type', 'application/pdf')
      .send(PDF)
      .expect(200);
    await learner
      .post(`${API}/submissions/${v1Id}/self-review`)
      .send(review(project, [30, 30, 15]))
      .expect(200);
    const sent = (await learner.post(`${API}/submissions/${v1Id}/submit`).expect(200))
      .body as ProjectDto;
    expect(sent.submissions[0]).toMatchObject({
      status: 'SUBMITTED',
      selfReview: { scorePercent: 75 },
    });
    // Plus de modification après l'envoi.
    await learner
      .patch(`${API}/submissions/${v1Id}`)
      .send({ githubUrl: 'https://github.com/awa/autre' })
      .expect(422);

    // E-mail aux correcteurs (NOTIF-02), pas à l'auteur.
    expect(ctx.mailer.sent.map((m) => m.to).sort()).toEqual([
      'admin@example.sn',
      'correcteur@example.sn',
    ]);
    expect(ctx.mailer.sent[0]!.subject).toContain('Nouveau dépôt à corriger');
    expect(ctx.mailer.sent[0]!.text).toContain(`/correction/${v1Id}`);

    // File du correcteur, prise en charge, correction « à corriger ».
    const queue = (await reviewer.get(`${API}/reviewer/submissions`).expect(200))
      .body as ReviewerQueueItem[];
    expect(queue).toEqual([
      expect.objectContaining({ submissionId: v1Id, learnerName: 'Awa', version: 1 }),
    ]);
    const claimed = (await reviewer.post(`${API}/submissions/${v1Id}/claim`).expect(200))
      .body as ReviewerSubmissionDto;
    expect(claimed).toMatchObject({ canReview: true, submission: { status: 'IN_REVIEW' } });
    const report = await reviewer.get(`${API}/submissions/${v1Id}/report`).expect(200);
    expect(report.headers['content-type']).toBe('application/pdf');

    // Le commentaire du correcteur est obligatoire (PROJ-04).
    const noComment = await reviewer
      .post(`${API}/submissions/${v1Id}/reviews`)
      .send(review(project, [0, 35, 18], 'Bien.'))
      .expect(400);
    expect(noComment.body.error.details).toMatchObject({ fields: { comment: expect.any(String) } });
    ctx.mailer.sent.length = 0;
    // Critère obligatoire à zéro : « à corriger » malgré une note de 60 / 100 (RG-07).
    const reviewed = (
      await reviewer
        .post(`${API}/submissions/${v1Id}/reviews`)
        .send(review(project, [0, 40, 20], 'Il manque les tests automatisés.'))
        .expect(201)
    ).body as ReviewerSubmissionDto;
    expect(reviewed.submission).toMatchObject({ status: 'CHANGES_REQUESTED' });
    expect(reviewed.submission.reviews[0]).toMatchObject({
      scorePercent: 60,
      passed: false,
      authorName: 'Moussa',
    });
    await reviewer
      .post(`${API}/submissions/${v1Id}/reviews`)
      .send(review(project, [40, 40, 20]))
      .expect(422);
    expect(ctx.mailer.sent).toEqual([
      expect.objectContaining({
        to: 'awa@example.sn',
        subject: 'Votre projet « Projet ML de bout en bout » est à corriger',
      }),
    ]);

    // Version 2, validée.
    const afterReview = (await learner.get(`${API}/projects/${project.id}`)).body as ProjectDto;
    expect(afterReview.canCreateVersion).toBe(true);
    const v2Id = await prepareVersion(learner, project, [35, 32, 16]);
    await learner.post(`${API}/submissions/${v2Id}/submit`).expect(200);
    // Une seule version en cours à la fois.
    await learner
      .post(`${API}/projects/${project.id}/submissions`)
      .send({ githubUrl: 'https://github.com/awa/projet-ml' })
      .expect(409);
    ctx.mailer.sent.length = 0;
    const validated = (
      await reviewer
        .post(`${API}/submissions/${v2Id}/reviews`)
        .send(review(project, [36, 30, 16]))
        .expect(201)
    ).body as ReviewerSubmissionDto;
    expect(validated.submission).toMatchObject({ version: 2, status: 'VALIDATED' });
    expect(ctx.mailer.sent[0]!.subject).toBe(
      'Votre projet « Projet ML de bout en bout » est validé',
    );

    const final = (await learner.get(`${API}/projects/${project.id}`)).body as ProjectDto;
    expect(final.submissions.map((s) => [s.version, s.status])).toEqual([
      [2, 'VALIDATED'],
      [1, 'CHANGES_REQUESTED'],
    ]);
    expect(final.submissions[1]!.reviews[0]!.comment).toBe('Il manque les tests automatisés.');
    expect(final.submissions[0]!.report).toEqual({
      name: 'Rapport projet été.pdf',
      size: PDF.length,
    });
    expect(final.canCreateVersion).toBe(false);
    await learner
      .post(`${API}/projects/${project.id}/submissions`)
      .send({ githubUrl: 'https://github.com/awa/projet-ml' })
      .expect(422);

    // Historique (PRO-02) et parcours.
    const history = (await learner.get(`${API}/me/history`).expect(200)).body as HistoryEntry[];
    expect(history.map((h) => [h.type, h.title, h.passed])).toEqual([
      ['PROJECT', 'Projet ML de bout en bout · version 2', true],
      ['PROJECT', 'Projet ML de bout en bout · version 1', false],
    ]);
    expect(history[0]!.href).toBe(`/projets/${project.id}`);
    const overview = (await learner.get(COURSE)).body as CourseOverview;
    expect(overview.blocks.find((b) => b.number === 2)!.project).toEqual({
      id: project.id,
      title: 'Projet ML de bout en bout',
      status: 'VALIDATED',
    });
  });

  it('RG-09 : un correcteur ne corrige pas son propre projet', async () => {
    const admin = await signedInAgent(ctx, 'admin@example.sn', { admin: true });
    const project = await publishProject(admin);
    await admin
      .patch(`${API}/admin/settings`)
      .send({ reviewMode: 'REVIEWER_REQUIRED' })
      .expect(200);
    await openBlock(admin, 'admin@example.sn', 2);
    const id = await prepareVersion(admin, project, [40, 40, 20]);
    await admin.post(`${API}/submissions/${id}/submit`).expect(200);

    expect((await admin.get(`${API}/reviewer/submissions`).expect(200)).body).toEqual([]);
    await admin.get(`${API}/reviewer/submissions/${id}`).expect(404);
    await admin
      .post(`${API}/submissions/${id}/reviews`)
      .send(review(project, [40, 40, 20]))
      .expect(404);
  });
});

describe('Mode solo (RG-08)', () => {
  it('l’auto-évaluation décide à l’envoi ; projet validé + examen réussi ouvrent le bloc suivant', async () => {
    const admin = await signedInAgent(ctx, 'admin@example.sn', { admin: true });
    const learner = await signedInAgent(ctx, 'awa@example.sn');
    const project = await publishProject(admin);
    await openBlock(admin, 'awa@example.sn', 2);

    const low = await prepareVersion(learner, project, [10, 20, 10]);
    const refused = (await learner.post(`${API}/submissions/${low}/submit`).expect(200))
      .body as ProjectDto;
    expect(refused.submissions[0]).toMatchObject({
      status: 'CHANGES_REQUESTED',
      selfReview: { scorePercent: 40 },
    });
    expect(ctx.mailer.sent).toEqual([]);

    // Bloc 3 fermé tant que l'examen du bloc 2 n'est pas réussi (RG-10). On enregistre ici un
    // examen réussi (son parcours complet est testé ailleurs) : la validation du projet, qui
    // arrive en second, ouvre alors le bloc 3.
    let overview = (await learner.get(COURSE)).body as CourseOverview;
    expect(overview.blocks.find((b) => b.number === 3)!.state).toBe('LOCKED');
    const [exam] = await ctx.connection.db
      .insert(assessments)
      .values({
        type: 'EXAM',
        title: 'Examen · Bloc 2',
        blockId: await blockId(2),
        passThreshold: 70,
        status: 'PUBLISHED',
      })
      .returning({ id: assessments.id });
    await ctx.connection.db.insert(attempts).values({
      userId: await userId('awa@example.sn'),
      assessmentId: exam!.id,
      startedAt: new Date(),
      submittedAt: new Date(),
      scorePercent: 90,
      passed: true,
    });

    const good = await prepareVersion(learner, project, [30, 30, 10]);
    const done = (await learner.post(`${API}/submissions/${good}/submit`).expect(200))
      .body as ProjectDto;
    expect(done.submissions[0]).toMatchObject({ version: 2, status: 'VALIDATED' });
    overview = (await learner.get(COURSE)).body as CourseOverview;
    expect(overview.blocks.find((b) => b.number === 3)!.state).toBe('OPEN');
  });

  it('en mode solo, le porteur peut aussi corriger un dépôt resté en attente (RG-09)', async () => {
    const admin = await signedInAgent(ctx, 'admin@example.sn', { admin: true });
    const project = await publishProject(admin);
    await admin
      .patch(`${API}/admin/settings`)
      .send({ reviewMode: 'REVIEWER_REQUIRED' })
      .expect(200);
    await openBlock(admin, 'admin@example.sn', 2);
    const id = await prepareVersion(admin, project, [40, 40, 20]);
    await admin.post(`${API}/submissions/${id}/submit`).expect(200);
    await admin.patch(`${API}/admin/settings`).send({ reviewMode: 'SOLO' }).expect(200);

    expect((await admin.get(`${API}/reviewer/submissions`)).body).toHaveLength(1);
    const res = (
      await admin
        .post(`${API}/submissions/${id}/reviews`)
        .send(review(project, [40, 30, 20]))
        .expect(201)
    ).body as ReviewerSubmissionDto;
    expect(res.submission.status).toBe('VALIDATED');
  });
});

describe('Règles de dépôt et sécurité', () => {
  it('valide le lien GitHub et le rapport PDF, et isole les apprenants', async () => {
    const admin = await signedInAgent(ctx, 'admin@example.sn', { admin: true });
    const awa = await signedInAgent(ctx, 'awa@example.sn');
    const moussa = await signedInAgent(ctx, 'moussa@example.sn');
    const project = await publishProject(admin);

    // Bloc 2 fermé pour Awa.
    await awa.get(`${API}/projects/${project.id}`).expect(403);
    await openBlock(admin, 'awa@example.sn', 2);
    await openBlock(admin, 'moussa@example.sn', 2);

    await awa
      .post(`${API}/projects/${project.id}/submissions`)
      .send({ githubUrl: 'https://gitlab.com/awa/projet' })
      .expect(400);
    const created = (
      await awa
        .post(`${API}/projects/${project.id}/submissions`)
        .send({ githubUrl: 'https://github.com/awa/projet' })
        .expect(201)
    ).body as ProjectDto;
    const id = created.submissions[0]!.id;

    const notPdf = await awa
      .put(`${API}/submissions/${id}/report`)
      .set('Content-Type', 'application/pdf')
      .send(Buffer.from('ceci n’est pas un PDF'))
      .expect(400);
    expect(notPdf.body.error.message).toContain('PDF');
    const tooBig = await awa
      .put(`${API}/submissions/${id}/report`)
      .set('Content-Type', 'application/pdf')
      .send(Buffer.concat([Buffer.from('%PDF-'), Buffer.alloc(6 * 1024 * 1024)]))
      .expect(413);
    expect(tooBig.body.error.message).toContain('volumineux');

    // Le dépôt d'Awa n'existe pas pour Moussa ; un brouillon n'est pas visible des correcteurs.
    await moussa.get(`${API}/submissions/${id}/report`).expect(404);
    await moussa
      .patch(`${API}/submissions/${id}`)
      .send({ githubUrl: 'https://github.com/m/x' })
      .expect(404);
    await admin.get(`${API}/reviewer/submissions/${id}`).expect(404);
    expect(
      ((await moussa.get(`${API}/projects/${project.id}`)).body as ProjectDto).submissions,
    ).toEqual([]);

    // Auto-évaluation : tous les critères, dans le barème.
    await awa
      .post(`${API}/submissions/${id}/self-review`)
      .send({ scores: [{ criterionId: project.criteria[0]!.id, points: 10 }] })
      .expect(400);
    await awa
      .post(`${API}/submissions/${id}/self-review`)
      .send(review(project, [50, 10, 10]))
      .expect(400);

    // Espace de correction réservé aux correcteurs et administrateurs.
    await awa.get(`${API}/reviewer/submissions`).expect(403);
  });
});

describe('Administration des projets (ADM-03)', () => {
  it('exige une grille pour publier et protège les critères déjà utilisés', async () => {
    const admin = await signedInAgent(ctx, 'admin@example.sn', { admin: true });
    const b3 = await blockId(3);
    expect((await admin.get(`${API}/admin/blocks/${b3}/project`).expect(200)).body).toBeNull();
    await admin
      .put(`${API}/admin/blocks/${b3}/project`)
      .send({
        title: 'Projet DL',
        statementMarkdown: 'É',
        deliverablesMarkdown: 'L',
        status: 'PUBLISHED',
      })
      .expect(422);

    const project = await publishProject(admin);
    await openBlock(admin, 'admin@example.sn', 2);
    const id = await prepareVersion(admin, project, [40, 40, 20]);
    await admin.post(`${API}/submissions/${id}/submit`).expect(200);

    const [first, second, third] = project.criteria;
    const removed = await admin
      .put(`${API}/admin/projects/${project.id}/criteria`)
      .send({ criteria: [{ id: second!.id, label: second!.label, maxPoints: 40 }] })
      .expect(422);
    expect(removed.body.error.message).toContain('Code propre');
    await admin
      .put(`${API}/admin/projects/${project.id}/criteria`)
      .send({
        criteria: [
          {
            id: first!.id,
            label: 'Code propre, testé et documenté',
            maxPoints: 40,
            required: true,
          },
          { id: second!.id, label: second!.label, maxPoints: 30 },
          { id: third!.id, label: third!.label, maxPoints: 20 },
        ],
      })
      .expect(422);
    const renamed = (
      await admin
        .put(`${API}/admin/projects/${project.id}/criteria`)
        .send({
          criteria: [
            {
              id: first!.id,
              label: 'Code propre, testé et documenté',
              maxPoints: 40,
              required: true,
            },
            { id: second!.id, label: second!.label, maxPoints: 40 },
            { id: third!.id, label: third!.label, maxPoints: 20 },
            { label: 'Démo en ligne', maxPoints: 10 },
          ],
        })
        .expect(200)
    ).body as AdminProject;
    expect(renamed.criteria.map((c) => c.label)).toEqual([
      'Code propre, testé et documenté',
      'Modèle et évaluation',
      'Rapport',
      'Démo en ligne',
    ]);
    expect(renamed.submissionCount).toBe(1);

    const actions = (
      await ctx.connection.db.select({ action: auditLogs.action }).from(auditLogs)
    ).map((a) => a.action);
    expect(actions).toEqual(
      expect.arrayContaining(['PROJECT_CREATED', 'PROJECT_UPDATED', 'RUBRIC_UPDATED']),
    );
  });
});
