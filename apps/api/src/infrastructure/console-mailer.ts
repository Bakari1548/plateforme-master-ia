import type { Mailer, OutgoingMail } from '../shared/ports.js';

/** Envoi simulé : l'e-mail s'affiche dans les journaux (développement, ou aucun service configuré). */
export class ConsoleMailer implements Mailer {
  async send({ to, subject, text }: OutgoingMail): Promise<void> {
    console.info(`[e-mail] À ${to} · ${subject}\n${text}`);
  }
}
