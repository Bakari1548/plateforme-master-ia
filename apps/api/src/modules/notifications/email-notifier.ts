import type {
  EmailVerificationMessage,
  Mailer,
  Notifier,
  PasswordResetMessage,
} from '../../shared/ports.js';
import { compose } from './templates.js';

/** E-mails du compte (NOTIF-01) : confirmation d'adresse et réinitialisation du mot de passe. */
export class EmailNotifier implements Notifier {
  constructor(private readonly mailer: Mailer) {}

  async sendEmailVerification({ to, name, link }: EmailVerificationMessage): Promise<void> {
    await this.mailer.send(
      compose({
        to,
        toName: name,
        subject: 'Confirmez votre adresse e-mail',
        greeting: `Bonjour ${name},`,
        paragraphs: [
          'Bienvenue sur la plateforme du Parcours Master IA. Pour activer votre compte, confirmez votre adresse e-mail.',
          'Ce lien est valable 24 heures.',
        ],
        action: { label: 'Confirmer mon adresse', url: link },
      }),
    );
  }

  async sendPasswordReset({ to, name, link }: PasswordResetMessage): Promise<void> {
    await this.mailer.send(
      compose({
        to,
        toName: name,
        subject: 'Réinitialisation de votre mot de passe',
        greeting: `Bonjour ${name},`,
        paragraphs: [
          'Vous avez demandé à changer votre mot de passe. Le lien ci-dessous est valable une heure.',
          'Si vous n’êtes pas à l’origine de cette demande, ignorez cet e-mail : votre mot de passe reste inchangé.',
        ],
        action: { label: 'Choisir un nouveau mot de passe', url: link },
      }),
    );
  }
}
