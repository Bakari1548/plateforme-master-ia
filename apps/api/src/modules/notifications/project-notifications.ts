import { SUBMISSION_STATUS_LABELS } from '@mia/shared';
import type { EventBus } from '../../shared/events.js';
import type { Mailer } from '../../shared/ports.js';
import type {
  ProjectReadRepository,
  ReviewerDirectory,
  SubmissionRepository,
} from '../projects/projects.repositories.js';
import { compose } from './templates.js';

const format = (score: number) =>
  `${score.toLocaleString('fr-FR', { maximumFractionDigits: 1 })} / 100`;

/**
 * E-mails des projets (NOTIF-02) : aux correcteurs quand un projet est déposé, à l'apprenant
 * quand son projet est corrigé. Un échec d'envoi est consigné par le bus d'événements sans
 * bloquer le dépôt ni la correction.
 */
export function registerProjectNotifications(
  events: EventBus,
  deps: {
    mailer: Mailer;
    submissions: SubmissionRepository;
    projects: ProjectReadRepository;
    reviewers: ReviewerDirectory;
    webUrl: string;
  },
): void {
  events.subscribe('SubmissionSubmitted', async ({ submissionId, userId }) => {
    const submission = await deps.submissions.find(submissionId);
    const project = submission ? await deps.projects.findProject(submission.projectId) : null;
    if (!submission || !project) return;
    // RG-09 : l'auteur n'est pas prévenu comme correcteur de son propre dépôt.
    const recipients = (await deps.reviewers.reviewers()).filter((r) => r.id !== userId);
    for (const reviewer of recipients) {
      await deps.mailer.send(
        compose({
          to: reviewer.email,
          toName: reviewer.name,
          subject: `Nouveau dépôt à corriger : ${project.title} (version ${submission.version})`,
          greeting: `Bonjour ${reviewer.name},`,
          paragraphs: [
            `${submission.userName} vient de déposer la version ${submission.version} du projet « ${project.title} » (bloc ${project.blockNumber}).`,
            'Le dépôt attend une correction avec la grille d’évaluation.',
          ],
          action: { label: 'Corriger le dépôt', url: `${deps.webUrl}/correction/${submission.id}` },
        }),
      );
    }
  });

  events.subscribe('SubmissionReviewed', async ({ submissionId, decision, decidedBy }) => {
    // En mode solo, l'apprenant voit le résultat de son auto-évaluation tout de suite.
    if (decidedBy !== 'REVIEWER') return;
    const submission = await deps.submissions.find(submissionId);
    const project = submission ? await deps.projects.findProject(submission.projectId) : null;
    if (!submission || !project) return;
    const review = submission.reviews.filter((r) => r.type === 'REVIEWER').at(-1);
    const validated = decision === 'VALIDATED';
    await deps.mailer.send(
      compose({
        to: submission.userEmail,
        toName: submission.userName,
        subject: `Votre projet « ${project.title} » est ${SUBMISSION_STATUS_LABELS[decision].toLowerCase()}`,
        greeting: `Bonjour ${submission.userName},`,
        paragraphs: [
          `La version ${submission.version} de votre projet a été corrigée${review ? ` par ${review.authorName}` : ''}${review ? `, avec la note de ${format(review.totalScore)}` : ''}.`,
          validated
            ? 'Félicitations : le projet est validé.'
            : 'Il reste quelques points à reprendre : lisez le retour du correcteur, puis déposez une nouvelle version.',
        ],
        action: { label: 'Voir le retour', url: `${deps.webUrl}/projets/${project.id}` },
      }),
    );
  });
}
