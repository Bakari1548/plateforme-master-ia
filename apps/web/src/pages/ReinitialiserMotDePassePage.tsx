import { zodResolver } from '@hookform/resolvers/zod';
import { resetPasswordSchema } from '@mia/shared';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useSearchParams } from 'react-router';
import { z } from 'zod';
import { AuthLayout } from '../components/AuthLayout';
import { Alert, Button, TextField } from '../components/ui';
import { useResetPassword } from '../features/auth/use-auth';
import { applyServerErrors } from '../lib/form-errors';

const formSchema = resetPasswordSchema
  .pick({ password: true })
  .extend({ confirmation: z.string() })
  .refine((v) => v.password === v.confirmation, {
    message: 'Les deux mots de passe ne correspondent pas.',
    path: ['confirmation'],
  });
type FormValues = z.infer<typeof formSchema>;

export function ReinitialiserMotDePassePage() {
  const [params] = useSearchParams();
  const token = params.get('token');
  const reset = useResetPassword();
  const [serverError, setServerError] = useState<string | null>(null);
  const form = useForm<FormValues>({ resolver: zodResolver(formSchema) });
  const { errors } = form.formState;

  const onSubmit = form.handleSubmit(async ({ password }) => {
    if (!token) return;
    setServerError(null);
    try {
      await reset.mutateAsync({ token, password });
    } catch (error) {
      setServerError(applyServerErrors(error, form.setError, ['password']));
    }
  });

  if (!token) {
    return (
      <AuthLayout title="Nouveau mot de passe">
        <Alert tone="error">Ce lien est incomplet. Utilisez le lien reçu par e-mail.</Alert>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout title="Nouveau mot de passe">
      {reset.isSuccess ? (
        <div className="flex flex-col gap-4">
          <Alert tone="success">{reset.data.message}</Alert>
          <Link
            to="/connexion"
            className="inline-flex min-h-12 items-center justify-center rounded-xl bg-accent px-5 font-semibold text-white"
          >
            Se connecter
          </Link>
        </div>
      ) : (
        <form onSubmit={onSubmit} noValidate className="flex flex-col gap-4">
          {serverError ? <Alert tone="error">{serverError}</Alert> : null}
          <TextField
            label="Nouveau mot de passe"
            type="password"
            autoComplete="new-password"
            hint="Au moins 10 caractères, avec une lettre et un chiffre."
            error={errors.password?.message}
            {...form.register('password')}
          />
          <TextField
            label="Confirmez le mot de passe"
            type="password"
            autoComplete="new-password"
            error={errors.confirmation?.message}
            {...form.register('confirmation')}
          />
          <Button type="submit" loading={form.formState.isSubmitting}>
            Enregistrer
          </Button>
        </form>
      )}
    </AuthLayout>
  );
}
