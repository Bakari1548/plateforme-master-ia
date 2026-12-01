import { zodResolver } from '@hookform/resolvers/zod';
import { registerSchema, type RegisterInput } from '@mia/shared';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router';
import { AuthLayout } from '../components/AuthLayout';
import { Alert, Button, TextField } from '../components/ui';
import { useRegister } from '../features/auth/use-auth';
import { applyServerErrors } from '../lib/form-errors';

export function InscriptionPage() {
  const register = useRegister();
  const navigate = useNavigate();
  const [serverError, setServerError] = useState<string | null>(null);
  const [sentTo, setSentTo] = useState<string | null>(null);
  const form = useForm<RegisterInput>({ resolver: zodResolver(registerSchema) });
  const { errors } = form.formState;

  const onSubmit = form.handleSubmit(async (values) => {
    setServerError(null);
    try {
      const { user } = await register.mutateAsync(values);
      if (user) {
        navigate('/tableau-de-bord', { replace: true });
        return;
      }
      setSentTo(values.email);
    } catch (error) {
      setServerError(applyServerErrors(error, form.setError, ['name', 'email', 'password']));
    }
  });

  if (sentTo) {
    return (
      <AuthLayout
        title="Vérifiez vos e-mails"
        subtitle={`Un lien de confirmation a été envoyé à ${sentTo}.`}
      >
        <Alert tone="info">
          Cliquez sur le lien reçu pour activer votre compte. Il est valable 24 heures.
        </Alert>
        <p className="mt-6 text-sm text-muted">
          Rien reçu ? Vérifiez vos courriers indésirables ou{' '}
          <Link to="/connexion" className="font-semibold text-accent">
            demandez un nouveau lien depuis la page de connexion
          </Link>
          .
        </p>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout
      title="Créer un compte"
      subtitle="Commencez le parcours par le test de diagnostic."
      footer={
        <>
          Déjà inscrit ?{' '}
          <Link to="/connexion" className="font-semibold text-accent">
            Se connecter
          </Link>
        </>
      }
    >
      <form onSubmit={onSubmit} noValidate className="flex flex-col gap-4">
        {serverError ? <Alert tone="error">{serverError}</Alert> : null}
        <TextField
          label="Nom complet"
          autoComplete="name"
          error={errors.name?.message}
          {...form.register('name')}
        />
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
          autoComplete="new-password"
          hint="Au moins 10 caractères, avec une lettre et un chiffre."
          error={errors.password?.message}
          {...form.register('password')}
        />
        <Button type="submit" loading={form.formState.isSubmitting} className="mt-2">
          Créer mon compte
        </Button>
      </form>
    </AuthLayout>
  );
}
