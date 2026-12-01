import type { Mailer, OutgoingMail } from '../shared/ports.js';

const ENDPOINT = 'https://api.brevo.com/v3/smtp/email';

/**
 * Envoi par l'API HTTP de Brevo : les services gratuits de Render bloquent les ports SMTP.
 * L'expéditeur doit être une adresse validée dans Brevo (Senders & IP).
 */
export class BrevoMailer implements Mailer {
  constructor(
    private readonly apiKey: string,
    private readonly sender: { email: string; name: string },
    private readonly fetcher: typeof fetch = fetch,
  ) {}

  async send(mail: OutgoingMail): Promise<void> {
    const response = await this.fetcher(ENDPOINT, {
      method: 'POST',
      headers: {
        'api-key': this.apiKey,
        'content-type': 'application/json',
        accept: 'application/json',
      },
      body: JSON.stringify({
        sender: this.sender,
        to: [{ email: mail.to, ...(mail.toName ? { name: mail.toName } : {}) }],
        subject: mail.subject,
        textContent: mail.text,
        ...(mail.html ? { htmlContent: mail.html } : {}),
      }),
      signal: AbortSignal.timeout(10_000),
    });
    if (!response.ok) {
      const body = await response.text().catch(() => '');
      throw new Error(`Brevo a refusé l'e-mail (${response.status}) : ${body.slice(0, 300)}`);
    }
  }
}
