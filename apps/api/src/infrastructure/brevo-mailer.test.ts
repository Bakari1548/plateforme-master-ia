import { describe, expect, it, vi } from 'vitest';
import { BrevoMailer } from './brevo-mailer.js';

describe('BrevoMailer', () => {
  it('appelle l’API HTTP de Brevo avec la clé, l’expéditeur et le contenu', async () => {
    const fetcher = vi.fn(async () => new Response('{"messageId":"1"}', { status: 201 }));
    const mailer = new BrevoMailer(
      'cle-secrete',
      { email: 'mia@example.sn', name: 'Master IA' },
      fetcher,
    );
    await mailer.send({
      to: 'awa@example.sn',
      toName: 'Awa',
      subject: 'Sujet',
      text: 'Texte',
      html: '<p>Texte</p>',
    });

    const [url, init] = fetcher.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe('https://api.brevo.com/v3/smtp/email');
    expect(init.headers).toMatchObject({ 'api-key': 'cle-secrete' });
    expect(JSON.parse(String(init.body))).toEqual({
      sender: { email: 'mia@example.sn', name: 'Master IA' },
      to: [{ email: 'awa@example.sn', name: 'Awa' }],
      subject: 'Sujet',
      textContent: 'Texte',
      htmlContent: '<p>Texte</p>',
    });
  });

  it('signale un refus de Brevo avec son message', async () => {
    const fetcher = vi.fn(
      async () => new Response('{"message":"sender not valid"}', { status: 400 }),
    );
    const mailer = new BrevoMailer('cle', { email: 'x@example.sn', name: 'X' }, fetcher);
    await expect(mailer.send({ to: 'a@b.sn', subject: 'S', text: 'T' })).rejects.toThrow(
      /400.*sender not valid/,
    );
  });
});
