import { zodResolver } from '@hookform/resolvers/zod';
import {
  ACCOUNT_DELETION_WORD,
  accountDeletionSchema,
  passwordChangeSchema,
  profileInputSchema,
  ROLE_LABELS,
  type AccountDeletionInput,
  type PasswordChangeInput,
  type ProfileDto,
  type ProfileInput,
} from '@mia/shared';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router';
import { Alert, Button, TextArea, TextField } from '../components/ui';
import { currentUserKey, useLogout } from '../features/auth/use-auth';
import { applyServerErrors } from '../lib/form-errors';
import { accountApi } from '../services/account-api';

const profileKey = ['me', 'profile'] as const;
const dateFormat = new Intl.DateTimeFormat('fr-FR', { dateStyle: 'long' });

/** Mon compte : profil, mot de passe, export de mes données, suppression du compte. */
export function ProfilPage() {
  const {
    data: profile,
    isPending,
    error,
  } = useQuery({
    queryKey: profileKey,
    queryFn: accountApi.profile,
  });
  const logout = useLogout();
  const navigate = useNavigate();

  return (
    <main className="mx-auto flex max-w-2xl flex-col gap-6 px-5 py-6 md:px-8 md:py-8">
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h1 className="font-display text-3xl font-semibold">Mon compte</h1>
          {/* Sur téléphone, la déconnexion est ici : l'en-tête manque de place. */}
          <Button
            variant="secondary"
            className="min-h-11 sm:hidden"
            loading={logout.isPending}
            onClick={async () => {
              await logout.mutateAsync();
              await navigate('/connexion');
            }}
          >
            Se déconnecter
          </Button>
        </div>
        {profile ? (
          <p className="mt-1 text-sm text-muted">
            {profile.email} · {profile.roles.map((r) => ROLE_LABELS[r]).join(', ')} · inscrit le{' '}
            {dateFormat.format(new Date(profile.createdAt))}
          </p>
        ) : null}
      </div>
      {isPending ? <p className="text-muted">Chargement…</p> : null}
      {error ? <Alert tone="error">{error.message}</Alert> : null}
      {profile ? (
        <>
          <ProfileForm profile={profile} />
          <PasswordForm />
          <ExportSection />
          <DeleteSection />
        </>
      ) : null}
    </main>
  );
}

function Section({
  id,
  title,
  children,
  danger = false,
}: {
  id: string;
  title: string;
  children: React.ReactNode;
  danger?: boolean;
}) {
  return (
    <section
      aria-labelledby={id}
      className={`flex flex-col gap-4 rounded-2xl border bg-surface p-5 ${danger ? 'border-danger/40' : 'border-line'}`}
    >
      <h2 id={id} className="font-display text-xl font-semibold">
        {title}
      </h2>
      {children}
    </section>
  );
}

function ProfileForm({ profile }: { profile: ProfileDto }) {
  const queryClient = useQueryClient();
  const [saved, setSaved] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const form = useForm<ProfileInput>({
    resolver: zodResolver(profileInputSchema),
    defaultValues: {
      name: profile.name,
      educationLevel: profile.educationLevel ?? '',
      goal: profile.goal ?? '',
    },
  });
  const { errors } = form.formState;

  const onSubmit = form.handleSubmit(async (values) => {
    setSaved(false);
    setServerError(null);
    try {
      const updated = await accountApi.updateProfile(values);
      queryClient.setQueryData(profileKey, updated);
      await queryClient.invalidateQueries({ queryKey: currentUserKey });
      setSaved(true);
    } catch (error) {
      setServerError(applyServerErrors(error, form.setError, ['name', 'educationLevel', 'goal']));
    }
  });

  return (
    <Section id="profil-infos" title="Mes informations">
      <form noValidate onSubmit={onSubmit} className="flex flex-col gap-4">
        <TextField
          label="Nom"
          autoComplete="name"
          error={errors.name?.message}
          {...form.register('name')}
        />
        <TextField
          label="Niveau d’études (facultatif)"
          placeholder="Par exemple : Licence 3 de mathématiques"
          error={errors.educationLevel?.message}
          {...form.register('educationLevel')}
        />
        <TextArea
          label="Mon objectif (facultatif)"
          rows={3}
          placeholder="Ce que vous visez à la fin du parcours"
          error={errors.goal?.message}
          {...form.register('goal')}
        />
        {serverError ? <Alert tone="error">{serverError}</Alert> : null}
        {saved ? <Alert tone="success">Informations enregistrées.</Alert> : null}
        <Button type="submit" loading={form.formState.isSubmitting} className="self-start">
          Enregistrer
        </Button>
      </form>
    </Section>
  );
}

function PasswordForm() {
  const [saved, setSaved] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const form = useForm<PasswordChangeInput>({
    resolver: zodResolver(passwordChangeSchema),
    defaultValues: { currentPassword: '', newPassword: '' },
  });
  const { errors } = form.formState;

  const onSubmit = form.handleSubmit(async (values) => {
    setSaved(false);
    setServerError(null);
    try {
      await accountApi.changePassword(values);
      form.reset();
      setSaved(true);
    } catch (error) {
      setServerError(applyServerErrors(error, form.setError, ['currentPassword', 'newPassword']));
    }
  });

  return (
    <Section id="profil-mdp" title="Mot de passe">
      <form noValidate onSubmit={onSubmit} className="flex flex-col gap-4">
        <TextField
          label="Mot de passe actuel"
          type="password"
          autoComplete="current-password"
          error={errors.currentPassword?.message}
          {...form.register('currentPassword')}
        />
        <TextField
          label="Nouveau mot de passe"
          type="password"
          autoComplete="new-password"
          hint="8 caractères au moins, avec une lettre et un chiffre."
          error={errors.newPassword?.message}
          {...form.register('newPassword')}
        />
        {serverError ? <Alert tone="error">{serverError}</Alert> : null}
        {saved ? (
          <Alert tone="success">
            Mot de passe changé. Vos autres appareils ont été déconnectés.
          </Alert>
        ) : null}
        <Button
          type="submit"
          variant="secondary"
          loading={form.formState.isSubmitting}
          className="self-start"
        >
          Changer le mot de passe
        </Button>
      </form>
    </Section>
  );
}

function ExportSection() {
  return (
    <Section id="profil-donnees" title="Mes données">
      <p className="text-sm">
        Téléchargez tout ce que la plateforme garde à votre sujet : profil, progression, réponses
        aux évaluations, projets et corrections reçues, fiches et signalements, dans un fichier
        JSON.
      </p>
      <a
        href={accountApi.exportUrl()}
        download
        className="inline-flex min-h-12 items-center self-start rounded-xl border-[1.5px] border-[#c9cad6] bg-surface px-5 font-semibold hover:bg-paper"
      >
        Télécharger mes données
      </a>
    </Section>
  );
}

function DeleteSection() {
  const [open, setOpen] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const form = useForm<AccountDeletionInput>({
    resolver: zodResolver(accountDeletionSchema),
    defaultValues: { password: '', confirmation: '' as typeof ACCOUNT_DELETION_WORD },
  });
  const { errors } = form.formState;

  const onSubmit = form.handleSubmit(async (values) => {
    setServerError(null);
    try {
      await accountApi.delete(values);
      // Rechargement complet : plus rien en mémoire du compte supprimé.
      window.location.assign('/?compte-supprime');
    } catch (error) {
      setServerError(applyServerErrors(error, form.setError, ['password', 'confirmation']));
    }
  });

  return (
    <Section id="profil-suppression" title="Supprimer mon compte" danger>
      <p className="text-sm">
        Votre compte et tout ce qui vous appartient sont effacés définitivement : progression,
        résultats, projets et rapports, fiches, signalements. Pensez à télécharger vos données
        avant.
      </p>
      {open ? (
        <form noValidate onSubmit={onSubmit} className="flex flex-col gap-4">
          <TextField
            label="Votre mot de passe"
            type="password"
            autoComplete="current-password"
            error={errors.password?.message}
            {...form.register('password')}
          />
          <TextField
            label={`Recopiez « ${ACCOUNT_DELETION_WORD} » pour confirmer`}
            autoComplete="off"
            error={errors.confirmation?.message}
            {...form.register('confirmation')}
          />
          {serverError ? <Alert tone="error">{serverError}</Alert> : null}
          <div className="flex flex-wrap gap-3">
            <Button type="submit" variant="danger" loading={form.formState.isSubmitting}>
              Supprimer définitivement
            </Button>
            <Button type="button" variant="secondary" onClick={() => setOpen(false)}>
              Annuler
            </Button>
          </div>
        </form>
      ) : (
        <Button
          variant="secondary"
          className="self-start text-danger"
          onClick={() => setOpen(true)}
        >
          Supprimer mon compte…
        </Button>
      )}
    </Section>
  );
}

export default ProfilPage;
