import { zodResolver } from '@hookform/resolvers/zod';
import { forgotPasswordSchema, type ForgotPasswordInput } from '@mia/shared';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link } from 'react-router';
import { AuthLayout } from '../components/AuthLayout';
import { Alert, Button, TextField } from '../components/ui';
import { useForgotPassword } from '../features/auth/use-auth';
import { applyServerErrors } from '../lib/form-errors';

export function MotDePasseOubliePage() {
  const forgot = useForgotPassword();
  const [serverError, setServerError] = useState<string | null>(null);
  const form = useForm<ForgotPasswordInput>({ resolver: zodResolver(forgotPasswordSchema) });

  const onSubmit = form.handleSubmit(async (values) => {
    setServerError(null);
    try {
      await forgot.mutateAsync(values);
    } catch (error) {
      setServerError(applyServerErrors(error, form.setError, ['email']));
    }
  });

  return (
    <AuthLayout
      title="Mot de passe oublié"
      subtitle="Indiquez votre adresse : nous vous enverrons un lien pour choisir un nouveau mot de passe."
      footer={
        <Link to="/connexion" className="font-semibold text-accent">
          Retour à la connexion
        </Link>
      }
    >
      {forgot.isSuccess ? (
        <Alert tone="success">{forgot.data.message} Le lien est valable 1 heure.</Alert>
      ) : (
        <form onSubmit={onSubmit} noValidate className="flex flex-col gap-4">
          {serverError ? <Alert tone="error">{serverError}</Alert> : null}
          <TextField
            label="Adresse e-mail"
            type="email"
            autoComplete="email"
            error={form.formState.errors.email?.message}
            {...form.register('email')}
          />
          <Button type="submit" loading={form.formState.isSubmitting}>
            Envoyer le lien
          </Button>
        </form>
      )}
    </AuthLayout>
  );
}
