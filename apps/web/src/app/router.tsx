import type React from 'react';
import { createBrowserRouter, Navigate, Outlet } from 'react-router';
import { AppLayout } from '../components/AppLayout';
import { AdminLayout } from '../features/admin/AdminLayout';
import { RequireAuth } from '../features/auth/RequireAuth';
import { AccueilPage } from '../pages/AccueilPage';
import { PageIntrouvable } from '../pages/AVenirPage';
import { ConnexionPage } from '../pages/ConnexionPage';
import { HistoriquePage } from '../pages/HistoriquePage';
import { InscriptionPage } from '../pages/InscriptionPage';
import { MotDePasseOubliePage } from '../pages/MotDePasseOubliePage';
import { ParcoursPage } from '../pages/ParcoursPage';
import { ProjetsPage } from '../pages/ProjetsPage';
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
  { path: '/programme', ...lazyPage(() => import('../pages/ProgrammePage')) },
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
      { path: '/projets', element: <ProjetsPage /> },
      { path: '/projets/:id', ...lazyPage(() => import('../pages/ProjetPage')) },
      {
        path: '/correction',
        element: (
          <RequireAuth role={['REVIEWER', 'ADMIN']}>
            <Outlet />
          </RequireAuth>
        ),
        children: [
          { index: true, ...lazyPage(() => import('../pages/CorrectionPage')) },
          { path: ':id', ...lazyPage(() => import('../pages/CorrectionDetailPage')) },
        ],
      },
      {
        path: '/semaines/:numero/quiz',
        ...lazyPage(() => import('../pages/QuizPage')),
      },
      {
        path: '/semaines/:numero/cours/:position',
        ...lazyPage(() => import('../pages/CoursPage')),
      },
      {
        path: '/resultats/:attemptId',
        ...lazyPage(() => import('../pages/ResultatPage')),
      },
      { path: '/historique', element: <HistoriquePage /> },
      { path: '/profil', ...lazyPage(() => import('../pages/ProfilPage')) },
      { path: '/diagnostic', ...lazyPage(() => import('../pages/DiagnosticPage')) },
      { path: '/blocs/:numero/fiches', ...lazyPage(() => import('../pages/FichesBlocPage')) },
      { path: '/blocs/:numero/examen', ...lazyPage(() => import('../pages/ExamPage')) },
      {
        path: '/admin',
        element: (
          <RequireAuth role="ADMIN">
            <AdminLayout />
          </RequireAuth>
        ),
        children: [
          { index: true, element: <Navigate to="/admin/vue-ensemble" replace /> },
          {
            path: 'vue-ensemble',
            ...lazyPage(() => import('../features/admin/AdminVueEnsemblePage')),
          },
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
            path: 'contenu/blocs/:numero/projet',
            ...lazyPage(() => import('../features/admin/AdminProjetPage')),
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
            path: 'signalements',
            ...lazyPage(() => import('../features/admin/AdminSignalementsPage')),
          },
          {
            path: 'parametres',
            ...lazyPage(() => import('../features/admin/AdminParametresPage')),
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
