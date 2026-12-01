import { z } from 'zod';

/** Règles communes à l'interface et à l'API (cahier des charges : AUTH-01 à AUTH-03, NF-01). */
export const PASSWORD_MIN_LENGTH = 10;
export const PASSWORD_MAX_LENGTH = 128;

const email = z
  .string()
  .trim()
  .toLowerCase()
  .pipe(z.email({ message: 'Adresse e-mail invalide.' }));

/** Règle des mots de passe : longueur, au moins une lettre et un chiffre. */
export const passwordSchema = z
  .string()
  .min(PASSWORD_MIN_LENGTH, {
    message: `Le mot de passe doit contenir au moins ${PASSWORD_MIN_LENGTH} caractères.`,
  })
  .max(PASSWORD_MAX_LENGTH, {
    message: `Le mot de passe doit contenir au plus ${PASSWORD_MAX_LENGTH} caractères.`,
  })
  .refine((value) => /[A-Za-z]/.test(value) && /\d/.test(value), {
    message: 'Le mot de passe doit contenir au moins une lettre et un chiffre.',
  });

const token = z.string().trim().min(20, { message: 'Lien invalide.' }).max(200);

export const nameSchema = z
  .string()
  .trim()
  .min(2, { message: 'Le nom doit contenir au moins 2 caractères.' })
  .max(80, { message: 'Le nom doit contenir au plus 80 caractères.' });

export const registerSchema = z.object({
  name: nameSchema,
  email,
  password: passwordSchema,
});

export const loginSchema = z.object({
  email,
  password: z.string().min(1, { message: 'Mot de passe requis.' }).max(PASSWORD_MAX_LENGTH),
});

export const verifyEmailSchema = z.object({ token });

export const forgotPasswordSchema = z.object({ email });

export const resetPasswordSchema = z.object({ token, password: passwordSchema });

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type VerifyEmailInput = z.infer<typeof verifyEmailSchema>;
export type ForgotPasswordInput = z.infer<typeof forgotPasswordSchema>;
export type ResetPasswordInput = z.infer<typeof resetPasswordSchema>;
