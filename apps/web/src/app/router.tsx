import type React from 'react';
import { createBrowserRouter, Navigate } from 'react-router';
import { AppLayout } from '../components/AppLayout';
import { AdminLayout } from '../features/admin/AdminLayout';
import { RequireAuth } from '../features/auth/RequireAuth';
import { AccueilPage } from '../pages/AccueilPage';
import { AVenirPage, PageIntrouvable } from '../pages/AVenirPage';
import { ConnexionPage } from '../pages/ConnexionPage';
import { HistoriquePage } from '../pages/HistoriquePage';
import { InscriptionPage } from '../pages/InscriptionPage';
import { MotDePasseOubliePage } from '../pages/MotDePasseOubliePage';
import { ParcoursPage } from '../pages/ParcoursPage';
import { ReinitialiserMotDePassePage } from '../pages/ReinitialiserMotDePassePage';
import { TableauDeBordPage } from '../pages/TableauDeBordPage';
import { VerifierEmailPage } from '../pages/VerifierEmailPage';

/**
 * Pages chargées à la demande : la page semaine (KaTeX, coloration du code) et l'administration
 * ne pèsent pas sur le premier chargement, notamment sur téléphone.
 */
const lazyPage = (load: () => Promise<{ default: React.ComponentType }>) => ({
  lazy: async () => ({ Component: (await load()).default }),
});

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
      { path: '/parcours', element: <ParcoursPage /> },
      {
        path: '/semaines/:numero',
        ...lazyPage(() => import('../pages/SemainePage').then((m) => ({ default: m.SemainePage }))),
      },
      { path: '/projets', element: <AVenirPage title="Projets" /> },
      {
        path: '/semaines/:numero/quiz',
        ...lazyPage(() => import('../pages/QuizPage')),
      },
      {
        path: '/resultats/:attemptId',
        ...lazyPage(() => import('../pages/ResultatPage')),
      },
      { path: '/historique', element: <HistoriquePage /> },
      { path: '/diagnostic', ...lazyPage(() => import('../pages/DiagnosticPage')) },
      { path: '/blocs/:numero/examen', ...lazyPage(() => import('../pages/ExamPage')) },
      {
        path: '/admin',
        element: (
          <RequireAuth role="ADMIN">
            <AdminLayout />
          </RequireAuth>
        ),
        children: [
          { index: true, element: <Navigate to="/admin/contenu" replace /> },
          {
            path: 'contenu',
            ...lazyPage(() =>
              import('../features/admin/AdminContenuPage').then((m) => ({
                default: m.AdminContenuPage,
              })),
            ),
          },
          {
            path: 'contenu/semaines/:numero',
            ...lazyPage(() =>
              import('../features/admin/AdminSemainePage').then((m) => ({
                default: m.AdminSemainePage,
              })),
            ),
          },
          {
            path: 'contenu/blocs/:numero/examen',
            ...lazyPage(() =>
              import('../features/admin/AdminEvaluationPages').then((m) => ({
                default: m.AdminExamenPage,
              })),
            ),
          },
          {
            path: 'diagnostic',
            ...lazyPage(() =>
              import('../features/admin/AdminEvaluationPages').then((m) => ({
                default: m.AdminDiagnosticPage,
              })),
            ),
          },
          {
            path: 'apprenants',
            ...lazyPage(() =>
              import('../features/admin/AdminApprenantsPage').then((m) => ({
                default: m.AdminApprenantsPage,
              })),
            ),
          },
          {
            path: 'import',
            ...lazyPage(() =>
              import('../features/admin/AdminImportPage').then((m) => ({
                default: m.AdminImportPage,
              })),
            ),
          },
          {
            path: 'journal',
            ...lazyPage(() =>
              import('../features/admin/AdminJournalPage').then((m) => ({
                default: m.AdminJournalPage,
              })),
            ),
          },
        ],
      },
    ],
  },
  { path: '*', element: <PageIntrouvable /> },
]);
