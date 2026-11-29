import type { EmailVerificationMessage, Notifier, PasswordResetMessage } from '../shared/ports.js';

/**
 * Envoi d'e-mails simulé pour le développement : le lien s'affiche dans la console.
 * Il sera remplacé par un service transactionnel, choisi avec l'hébergement, sans toucher aux services.
 */
export class ConsoleNotifier implements Notifier {
  async sendEmailVerification({ to, link }: EmailVerificationMessage): Promise<void> {
    console.info(`[e-mail] Confirmation d'adresse pour ${to} : ${link}`);
  }

  async sendPasswordReset({ to, link }: PasswordResetMessage): Promise<void> {
    console.info(`[e-mail] Réinitialisation du mot de passe pour ${to} : ${link}`);
  }
}
