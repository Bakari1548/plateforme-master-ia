import type { AdminStatsDto, LearnerSummary, ProfileDto } from '@mia/shared';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ReactNode } from 'react';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { AdminApprenantsPage } from '../features/admin/AdminApprenantsPage';
import { AdminVueEnsemblePage } from '../features/admin/AdminVueEnsemblePage';
import { currentUserKey } from '../features/auth/use-auth';
import { ProfilPage } from './ProfilPage';

const json = (status: number, body?: unknown) =>
  body === undefined
    ? new Response(null, { status })
    : new Response(JSON.stringify(body), {
        status,
        headers: { 'Content-Type': 'application/json' },
      });

type Route = (init?: RequestInit) => Response;
function mockApi(routes: Record<string, Route>) {
  return vi.spyOn(globalThis, 'fetch').mockImplementation(async (input, init) => {
    const url = String(input);
    const method = init?.method ?? 'GET';
    const key = Object.keys(routes).find((k) => {
      const [m, path] = k.split(' ');
      return m === method && url.includes(path!);
    });
    if (key) return routes[key]!(init);
    return json(404, { error: { code: 'NOT_FOUND', message: 'Introuvable.' } });
  });
}

function renderPage(element: ReactNode, me?: unknown) {
  const router = createMemoryRouter(
    [
      { path: '/page', element },
      { path: '/', element: <p>Accueil atteint</p> },
    ],
    { initialEntries: ['/page'] },
  );
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  if (me) client.setQueryData(currentUserKey, me);
  render(
    <QueryClientProvider client={client}>
      <RouterProvider router={router} />
    </QueryClientProvider>,
  );
  return client;
}

const profile: ProfileDto = {
  id: 'u1',
  name: 'Moussa',
  email: 'moussa@example.sn',
  roles: ['LEARNER'],
  educationLevel: null,
  goal: null,
  createdAt: '2026-11-30T10:00:00Z',
};

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe('Mon compte', () => {
  it('enregistre le profil et affiche l’erreur de mot de passe sous le bon champ', async () => {
    const fetchMock = mockApi({
      'GET /me/profile': () => json(200, profile),
      'PATCH /me/profile': (init) => json(200, { ...profile, ...JSON.parse(String(init!.body)) }),
      'POST /me/password': () =>
        json(400, {
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Mot de passe incorrect.',
            details: { fields: { currentPassword: 'Mot de passe incorrect.' } },
          },
        }),
    });
    renderPage(<ProfilPage />);

    const name = await screen.findByLabelText('Nom');
    await userEvent.clear(name);
    await userEvent.type(name, 'Moussa Ndiaye');
    await userEvent.type(screen.getByLabelText(/Niveau d’études/), 'Licence 3');
    await userEvent.click(screen.getByRole('button', { name: 'Enregistrer' }));
    expect(await screen.findByText('Informations enregistrées.')).toBeInTheDocument();
    const patch = fetchMock.mock.calls.find(([, i]) => i?.method === 'PATCH')!;
    expect(JSON.parse(String(patch[1]!.body))).toMatchObject({
      name: 'Moussa Ndiaye',
      educationLevel: 'Licence 3',
    });

    await userEvent.type(screen.getByLabelText('Mot de passe actuel'), 'mauvais123');
    await userEvent.type(screen.getByLabelText('Nouveau mot de passe'), 'nouveau2026');
    await userEvent.click(screen.getByRole('button', { name: 'Changer le mot de passe' }));
    expect(await screen.findByText('Mot de passe incorrect.')).toBeInTheDocument();
    expect(screen.getByLabelText('Mot de passe actuel')).toHaveAttribute('aria-invalid', 'true');
  });

  it('propose le téléchargement des données et supprime le compte après confirmation', async () => {
    const assign = vi.fn();
    vi.stubGlobal('location', { ...window.location, assign });
    const fetchMock = mockApi({
      'GET /me/profile': () => json(200, profile),
      'POST /me/delete': () => json(204),
    });
    renderPage(<ProfilPage />);

    expect(await screen.findByRole('link', { name: 'Télécharger mes données' })).toHaveAttribute(
      'href',
      expect.stringContaining('/me/export'),
    );
    await userEvent.click(screen.getByRole('button', { name: 'Supprimer mon compte…' }));
    await userEvent.type(screen.getByLabelText('Votre mot de passe'), 'motdepasse42');
    await userEvent.type(screen.getByLabelText(/Recopiez/), 'supprimer');
    await userEvent.click(screen.getByRole('button', { name: 'Supprimer définitivement' }));
    expect(
      await screen.findByText(/Recopiez « SUPPRIMER »/, { selector: 'p' }),
    ).toBeInTheDocument();
    expect(fetchMock.mock.calls.some(([, i]) => i?.method === 'POST')).toBe(false);

    await userEvent.clear(screen.getByLabelText(/Recopiez/));
    await userEvent.type(screen.getByLabelText(/Recopiez/), 'SUPPRIMER');
    await userEvent.click(screen.getByRole('button', { name: 'Supprimer définitivement' }));
    await waitFor(() => expect(assign).toHaveBeenCalledWith('/?compte-supprime'));
  });
});

describe('Administration des comptes', () => {
  const learner: LearnerSummary = {
    id: 'u2',
    name: 'Fatou',
    email: 'fatou@example.sn',
    roles: ['LEARNER'],
    status: 'ACTIVE',
    createdAt: '2026-11-30T10:00:00Z',
    unlockedBlocks: [{ number: 0, reason: 'AUTOMATIC' }],
    diagnosticDone: false,
    passedExamBlocks: [],
  };

  it('donne le rôle correcteur et désactive un compte', async () => {
    const fetchMock = mockApi({
      'GET /admin/learners': () => json(200, [learner]),
      'PATCH /admin/users/u2': () => json(204),
      'GET /courses': () => json(200, { blocks: [] }),
    });
    renderPage(<AdminApprenantsPage />, { id: 'admin', roles: ['LEARNER', 'ADMIN'] });

    const card = (await screen.findByText('fatou@example.sn')).closest('li')!;
    await userEvent.click(within(card).getByLabelText('Correcteur'));
    await userEvent.click(within(card).getByRole('button', { name: 'Enregistrer les rôles' }));
    await userEvent.click(within(card).getByRole('button', { name: 'Désactiver le compte' }));
    const bodies = fetchMock.mock.calls
      .filter(([, i]) => i?.method === 'PATCH')
      .map(([, i]) => JSON.parse(String(i!.body)));
    expect(bodies).toEqual([{ roles: ['REVIEWER'] }, { status: 'DISABLED' }]);
  });

  it('un administrateur ne peut pas se retirer son propre rôle', async () => {
    mockApi({
      'GET /admin/learners': () =>
        json(200, [{ ...learner, id: 'admin', roles: ['LEARNER', 'ADMIN'] }]),
      'GET /courses': () => json(200, { blocks: [] }),
    });
    renderPage(<AdminApprenantsPage />, { id: 'admin', roles: ['LEARNER', 'ADMIN'] });
    const card = (await screen.findByText('fatou@example.sn')).closest('li')!;
    expect(within(card).getByLabelText('Administrateur')).toBeDisabled();
    expect(within(card).queryByRole('button', { name: 'Désactiver le compte' })).toBeNull();
  });

  it('affiche la vue d’ensemble', async () => {
    const stats: AdminStatsDto = {
      learners: { total: 12, newLast7Days: 3, activeLast7Days: 7, disabled: 1 },
      evaluations: { attemptsLast30Days: 40, averageScore: 71.5, passRate: 62.5 },
      toDo: { submissionsToReview: 2, openReports: 4 },
      content: { publishedWeeks: 5, totalWeeks: 50 },
      blocks: [
        { number: 0, title: 'Diagnostic', opened: 12, examPassed: 8, projectValidated: null },
      ],
    };
    mockApi({ 'GET /admin/stats': () => json(200, stats) });
    renderPage(<AdminVueEnsemblePage />);
    expect(await screen.findByRole('link', { name: /Dépôts à corriger\s*2/ })).toHaveAttribute(
      'href',
      '/correction',
    );
    expect(screen.getByText('Taux de réussite : 62,5 %')).toBeInTheDocument();
    expect(screen.getByRole('row', { name: /0 · Diagnostic 12 8 —/ })).toBeInTheDocument();
  });
});
