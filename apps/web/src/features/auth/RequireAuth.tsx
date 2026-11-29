import type { Role } from '@mia/shared';
import type { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router';
import { FullPageMessage } from '../../components/FullPageMessage';
import { useCurrentUser } from './use-auth';

/** Garde de route : exige une session, et éventuellement un rôle. Le serveur revérifie toujours. */
export function RequireAuth({ children, role }: { children: ReactNode; role?: Role }) {
  const { data: user, isPending, isError } = useCurrentUser();
  const location = useLocation();

  if (isPending) return <FullPageMessage>Chargement…</FullPageMessage>;
  if (isError)
    return (
      <FullPageMessage>Impossible de joindre le serveur. Réessayez plus tard.</FullPageMessage>
    );
  if (!user) {
    return <Navigate to="/connexion" replace state={{ from: location.pathname }} />;
  }
  if (role && !user.roles.includes(role)) {
    return <FullPageMessage>Vous n’avez pas accès à cette page.</FullPageMessage>;
  }
  return <>{children}</>;
}
