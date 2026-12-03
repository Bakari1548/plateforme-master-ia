import type { EventBus } from '../../shared/events.js';
import type { Mailer } from '../../shared/ports.js';
import type { AdminDirectory, ContentReportRepository } from '../revision/revision.repositories.js';
import { compose } from './templates.js';

const KIND_LABELS = {
  WEEK: 'la semaine',
  LESSON: 'le cours',
  QUESTION: 'la question',
  EXERCISE: 'l’exercice',
} as const;

/** E-mail aux administrateurs pour chaque nouveau signalement d'erreur dans le contenu (PAR-06). */
export function registerReportNotifications(
  events: EventBus,
  deps: {
    mailer: Mailer;
    reports: ContentReportRepository;
    admins: AdminDirectory;
    webUrl: string;
  },
): void {
  events.subscribe('ContentReported', async ({ reportId }) => {
    const report = await deps.reports.find(reportId);
    if (!report) return;
    const where = report.target.weekNumber === null ? '' : ` (semaine ${report.target.weekNumber})`;
    for (const admin of await deps.admins.admins()) {
      await deps.mailer.send(
        compose({
          to: admin.email,
          toName: admin.name,
          subject: `Nouveau signalement : ${report.target.label}`,
          greeting: `Bonjour ${admin.name},`,
          paragraphs: [
            `${report.learnerName} signale une erreur dans ${KIND_LABELS[report.target.kind]} « ${report.target.label} »${where} :`,
            report.message,
          ],
          action: { label: 'Traiter le signalement', url: `${deps.webUrl}/admin/signalements` },
        }),
      );
    }
  });
}
