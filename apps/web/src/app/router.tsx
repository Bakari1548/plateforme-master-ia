import { createBrowserRouter } from 'react-router';
import { AppLayout } from '../components/AppLayout';
import { RequireAuth } from '../features/auth/RequireAuth';
import { AccueilPage } from '../pages/AccueilPage';
import { AVenirPage, PageIntrouvable } from '../pages/AVenirPage';
import { ConnexionPage } from '../pages/ConnexionPage';
import { InscriptionPage } from '../pages/InscriptionPage';
import { MotDePasseOubliePage } from '../pages/MotDePasseOubliePage';
import { ReinitialiserMotDePassePage } from '../pages/ReinitialiserMotDePassePage';
import { TableauDeBordPage } from '../pages/TableauDeBordPage';
import { VerifierEmailPage } from '../pages/VerifierEmailPage';

/** Routes de l'interface (dossier de conception, « Interface React »). */
export const router = createBrowserRouter([
  { path: '/', element: <AccueilPage /> },
  { path: '/inscription', element: <InscriptionPage /> },
  { path: '/connexion', element: <ConnexionPage /> },
  { path: '/verifier-email', element: <VerifierEmailPage /> },
  { path: '/mot-de-passe-oublie', element: <MotDePasseOubliePage /> },
  { path: '/reinitialiser-mot-de-passe', element: <ReinitialiserMotDePassePage /> },
  {
    element: (
      <RequireAuth>
        <AppLayout />
      </RequireAuth>
    ),
    children: [
      { path: '/tableau-de-bord', element: <TableauDeBordPage /> },
      { path: '/parcours', element: <AVenirPage title="Parcours" /> },
      { path: '/projets', element: <AVenirPage title="Projets" /> },
      { path: '/historique', element: <AVenirPage title="Historique" /> },
    ],
  },
  { path: '*', element: <PageIntrouvable /> },
]);
