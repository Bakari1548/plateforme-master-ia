import { describe, expect, it } from 'vitest';
import { RecordingMailer } from '../../../test/fakes.js';
import { EmailNotifier } from './email-notifier.js';
import { compose } from './templates.js';

describe('Modèles d’e-mails', () => {
  it('échappe le HTML et reprend le lien dans le texte brut', () => {
    const mail = compose({
      to: 'awa@example.sn',
      subject: 'Sujet',
      greeting: 'Bonjour <Awa>,',
      paragraphs: ['Projet « A & B »'],
      action: { label: 'Voir', url: 'https://plateforme.example/projets/1?x="y"' },
    });
    expect(mail.html).toContain('Bonjour &lt;Awa&gt;,');
    expect(mail.html).toContain('A &amp; B');
    expect(mail.html).not.toContain('"y"');
    expect(mail.text).toContain('Voir : https://plateforme.example/projets/1?x="y"');
  });

  it('confirmation d’adresse et réinitialisation (NOTIF-01)', async () => {
    const mailer = new RecordingMailer();
    const notifier = new EmailNotifier(mailer);
    await notifier.sendEmailVerification({
      to: 'awa@example.sn',
      name: 'Awa',
      link: 'https://x/verifier?token=a',
    });
    await notifier.sendPasswordReset({
      to: 'awa@example.sn',
      name: 'Awa',
      link: 'https://x/reset?token=b',
    });
    expect(mailer.sent.map((m) => m.subject)).toEqual([
      'Confirmez votre adresse e-mail',
      'Réinitialisation de votre mot de passe',
    ]);
    expect(mailer.sent[0]!.text).toContain('https://x/verifier?token=a');
    expect(mailer.sent[1]!.text).toContain('valable une heure');
  });
});
