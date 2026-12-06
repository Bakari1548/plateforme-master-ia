import { z } from 'zod';

const booleanFromString = z.enum(['true', 'false']).transform((value) => value === 'true');

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().positive().default(3000),
  DATABASE_URL: z.string().min(1, 'DATABASE_URL est obligatoire.'),
  /** Adresse de l'interface : origine autorisée (CORS, CSRF) et base des liens envoyés par e-mail. */
  WEB_URL: z.url().default('http://localhost:5173'),
  SESSION_TTL_DAYS: z.coerce.number().int().positive().default(14),
  COOKIE_SECURE: booleanFromString.optional(),
  RATE_LIMIT_ENABLED: booleanFromString.default(true),
  /**
   * Confirmation de l'adresse e-mail à l'inscription. Désactivée par défaut tant qu'aucun service
   * d'e-mails n'est branché : le compte est alors actif et connecté dès sa création.
   */
  EMAIL_VERIFICATION_REQUIRED: booleanFromString.default(false),
  /**
   * Dossier de l'interface construite (apps/web/dist). S'il est donné, l'API sert aussi
   * l'interface : une seule origine, comme sur Render.
   */
  WEB_DIST_DIR: z.string().min(1).optional(),
  /**
   * Origines autorisées pour les audios et vidéos des cours (politique de sécurité du contenu),
   * séparées par des virgules. Par défaut : les URL publiques de Cloudflare R2.
   */
  MEDIA_ORIGINS: z
    .string()
    .default('https://*.r2.dev')
    .transform((value) =>
      value
        .split(',')
        .map((origin) => origin.trim())
        .filter(Boolean),
    ),
  /**
   * E-mails par l'API HTTP de Brevo (les ports SMTP sont bloqués sur Render gratuit).
   * Sans clé, les e-mails s'affichent dans les journaux.
   */
  BREVO_API_KEY: z.string().min(1).optional(),
  MAIL_FROM_EMAIL: z.email().optional(),
  MAIL_FROM_NAME: z.string().min(1).default('Parcours Master IA'),
});

export type Env = z.infer<typeof envSchema> & { COOKIE_SECURE: boolean };

/** Lit et valide les variables d'environnement une seule fois, au démarrage. */
export function loadEnv(source: NodeJS.ProcessEnv = process.env): Env {
  const parsed = envSchema.safeParse(source);
  if (!parsed.success) {
    const details = parsed.error.issues
      .map((issue) => `${issue.path.join('.')}: ${issue.message}`)
      .join('\n');
    throw new Error(`Configuration invalide :\n${details}`);
  }
  const env = parsed.data;
  return { ...env, COOKIE_SECURE: env.COOKIE_SECURE ?? env.NODE_ENV === 'production' };
}
