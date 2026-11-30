import { zodResolver } from '@hookform/resolvers/zod';
import { loginSchema, type LoginInput } from '@mia/shared';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useLocation, useNavigate } from 'react-router';
import { AuthLayout } from '../components/AuthLayout';
import { Alert, Button, TextField } from '../components/ui';
import { useLogin, useResendVerification } from '../features/auth/use-auth';
import { applyServerErrors } from '../lib/form-errors';
import { ApiError } from '../services/api-client';

export function ConnexionPage() {
  const login = useLogin();
  const resend = useResendVerification();
  const navigate = useNavigate();
  const location = useLocation();
  const [serverError, setServerError] = useState<string | null>(null);
  const [unverifiedEmail, setUnverifiedEmail] = useState<string | null>(null);
  const form = useForm<LoginInput>({ resolver: zodResolver(loginSchema) });
  const { errors } = form.formState;
  const from = (location.state as { from?: string } | null)?.from ?? '/tableau-de-bord';

  const onSubmit = form.handleSubmit(async (values) => {
    setServerError(null);
    setUnverifiedEmail(null);
    resend.reset();
    try {
      await login.mutateAsync(values);
      navigate(from, { replace: true });
    } catch (error) {
      const reason =
        error instanceof ApiError
          ? (error.details as { reason?: string } | undefined)?.reason
          : undefined;
      if (reason === 'EMAIL_NOT_VERIFIED') setUnverifiedEmail(values.email);
      setServerError(applyServerErrors(error, form.setError, ['email', 'password']));
    }
  });

  return (
    <AuthLayout
      title="Se connecter"
      footer={
        <>
          Pas encore de compte ?{' '}
          <Link to="/inscription" className="font-semibold text-accent">
            Créer un compte
          </Link>
        </>
      }
    >
      <form onSubmit={onSubmit} noValidate className="flex flex-col gap-4">
        {serverError ? <Alert tone="error">{serverError}</Alert> : null}
        {unverifiedEmail ? (
          resend.isSuccess ? (
            <Alert tone="success">{resend.data.message}</Alert>
          ) : (
            <Button
              type="button"
              variant="secondary"
              loading={resend.isPending}
              onClick={() => resend.mutate({ email: unverifiedEmail })}
            >
              Renvoyer le lien de confirmation
            </Button>
          )
        ) : null}
        <TextField
          label="Adresse e-mail"
          type="email"
          autoComplete="email"
          error={errors.email?.message}
          {...form.register('email')}
        />
        <TextField
          label="Mot de passe"
          type="password"
          autoComplete="current-password"
          error={errors.password?.message}
          {...form.register('password')}
        />
        <Link
          to="/mot-de-passe-oublie"
          className="inline-flex min-h-11 items-center self-start text-sm font-semibold text-accent"
        >
          Mot de passe oublié ?
        </Link>
        <Button type="submit" loading={form.formState.isSubmitting}>
          Se connecter
        </Button>
      </form>
    </AuthLayout>
  );
}
