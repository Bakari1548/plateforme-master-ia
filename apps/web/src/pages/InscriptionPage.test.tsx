import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { InscriptionPage } from './InscriptionPage';

function renderPage() {
  const router = createMemoryRouter(
    [
      { path: '/inscription', element: <InscriptionPage /> },
      { path: '/tableau-de-bord', element: <p>Tableau de bord atteint</p> },
    ],
    { initialEntries: ['/inscription'] },
  );
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  render(
    <QueryClientProvider client={client}>
      <RouterProvider router={router} />
    </QueryClientProvider>,
  );
}

const created = (user: unknown) =>
  new Response(JSON.stringify({ message: 'Compte créé.', user }), {
    status: 201,
    headers: { 'Content-Type': 'application/json' },
  });

async function fillAndSubmit() {
  await userEvent.type(screen.getByLabelText('Nom complet'), 'Awa Diop');
  await userEvent.type(screen.getByLabelText('Adresse e-mail'), 'awa@example.sn');
  await userEvent.type(screen.getByLabelText('Mot de passe'), 'motdepasse42');
  await userEvent.click(screen.getByRole('button', { name: 'Créer mon compte' }));
}

afterEach(() => vi.restoreAllMocks());

describe('InscriptionPage', () => {
  it('sans confirmation d’e-mail, ouvre directement le tableau de bord', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      created({
        id: 'u1',
        name: 'Awa Diop',
        email: 'awa@example.sn',
        roles: ['LEARNER'],
        emailVerified: true,
      }),
    );
    renderPage();
    await fillAndSubmit();
    expect(await screen.findByText('Tableau de bord atteint')).toBeInTheDocument();
  });

  it('avec confirmation, demande de vérifier ses e-mails', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(created(null));
    renderPage();
    await fillAndSubmit();
    expect(
      await screen.findByRole('heading', { name: 'Vérifiez vos e-mails' }),
    ).toBeInTheDocument();
  });
});
