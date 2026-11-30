import { useEffect, useRef } from 'react';
import { Link, useSearchParams } from 'react-router';
import { AuthLayout } from '../components/AuthLayout';
import { Alert } from '../components/ui';
import { useVerifyEmail } from '../features/auth/use-auth';

export function VerifierEmailPage() {
  const [params] = useSearchParams();
  const token = params.get('token');
  const verify = useVerifyEmail();
  const started = useRef(false);

  useEffect(() => {
    // Un lien ne sert qu'une fois : on évite un second appel (double rendu en développement).
    if (token && !started.current) {
      started.current = true;
      verify.mutate(token);
    }
  }, [token, verify]);

  return (
    <AuthLayout title="Confirmation de l’adresse e-mail">
      {!token ? (
        <Alert tone="error">Ce lien est incomplet. Utilisez le lien reçu par e-mail.</Alert>
      ) : verify.isPending || verify.isIdle ? (
        <p className="text-muted">Vérification en cours…</p>
      ) : verify.isSuccess ? (
        <div className="flex flex-col gap-4">
          <Alert tone="success">{verify.data.message}</Alert>
          <Link
            to="/connexion"
            className="inline-flex min-h-12 items-center justify-center rounded-xl bg-accent px-5 font-semibold text-white"
          >
            Se connecter
          </Link>
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          <Alert tone="error">{verify.error.message}</Alert>
          <Link to="/connexion" className="text-sm font-semibold text-accent">
            Demander un nouveau lien depuis la page de connexion
          </Link>
        </div>
      )}
    </AuthLayout>
  );
}
