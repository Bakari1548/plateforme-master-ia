import type { Role } from '@mia/shared';
import type { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router';
import { FullPageMessage } from '../../components/FullPageMessage';
import { useCurrentUser } from './use-auth';

/**
 * Garde de route : exige une session, et éventuellement un rôle parmi ceux donnés.
 * Le serveur revérifie toujours.
 */
export function RequireAuth({ children, role }: { children: ReactNode; role?: Role | Role[] }) {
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
  const allowed = role === undefined ? [] : Array.isArray(role) ? role : [role];
  if (allowed.length > 0 && !allowed.some((r) => user.roles.includes(r))) {
    return <FullPageMessage>Vous n’avez pas accès à cette page.</FullPageMessage>;
  }
  return <>{children}</>;
}
