import type { OutgoingMail } from '../../shared/ports.js';

/** Échappe le texte inséré dans le HTML d'un e-mail. */
const escape = (value: string) =>
  value.replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!,
  );

/**
 * E-mail simple et lisible partout : paragraphes de texte et un bouton vers la plateforme.
 * Le texte brut reprend le même contenu, lien compris.
 */
export function compose(params: {
  to: string;
  toName?: string;
  subject: string;
  greeting: string;
  paragraphs: string[];
  action: { label: string; url: string };
  footer?: string;
}): OutgoingMail {
  const footer = params.footer ?? 'Parcours Master IA — plateforme d’apprentissage.';
  const text = [
    params.greeting,
    '',
    ...params.paragraphs.flatMap((p) => [p, '']),
    `${params.action.label} : ${params.action.url}`,
    '',
    '—',
    footer,
  ].join('\n');
  const html = `<!doctype html><html lang="fr"><body style="font-family:Arial,Helvetica,sans-serif;color:#1d1f27;line-height:1.5;max-width:560px;margin:0 auto;padding:24px">
<p>${escape(params.greeting)}</p>
${params.paragraphs.map((p) => `<p>${escape(p)}</p>`).join('\n')}
<p style="margin:28px 0"><a href="${escape(params.action.url)}" style="background:#3b45c4;color:#fff;padding:12px 20px;border-radius:10px;text-decoration:none;font-weight:bold">${escape(params.action.label)}</a></p>
<p style="color:#6b6f7c;font-size:13px">Si le bouton ne marche pas, copiez ce lien : ${escape(params.action.url)}</p>
<hr style="border:none;border-top:1px solid #e4e4dd;margin:24px 0"><p style="color:#6b6f7c;font-size:13px">${escape(footer)}</p>
</body></html>`;
  return { to: params.to, toName: params.toName, subject: params.subject, text, html };
}
