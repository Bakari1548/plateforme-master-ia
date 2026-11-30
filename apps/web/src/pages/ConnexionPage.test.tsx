import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { describe, expect, it, vi } from 'vitest';
import { ConnexionPage } from './ConnexionPage';

function renderPage() {
  const router = createMemoryRouter(
    [
      { path: '/connexion', element: <ConnexionPage /> },
      { path: '/tableau-de-bord', element: <p>Tableau de bord atteint</p> },
    ],
    { initialEntries: ['/connexion'] },
  );
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  render(
    <QueryClientProvider client={client}>
      <RouterProvider router={router} />
    </QueryClientProvider>,
  );
}

function jsonResponse(status: number, body: unknown) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

describe('ConnexionPage', () => {
  it('affiche les erreurs de validation sans appeler l’API', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch');
    renderPage();
    await userEvent.click(screen.getByRole('button', { name: 'Se connecter' }));
    expect(await screen.findByText('Adresse e-mail invalide.')).toBeInTheDocument();
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it('affiche le message de l’API quand les identifiants sont faux', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      jsonResponse(401, {
        error: { code: 'UNAUTHENTICATED', message: 'E-mail ou mot de passe incorrect.' },
      }),
    );
    renderPage();
    await userEvent.type(screen.getByLabelText('Adresse e-mail'), 'awa@example.sn');
    await userEvent.type(screen.getByLabelText('Mot de passe'), 'mauvais123');
    await userEvent.click(screen.getByRole('button', { name: 'Se connecter' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('E-mail ou mot de passe incorrect.');
  });

  it('propose de renvoyer le lien si l’adresse n’est pas confirmée', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      jsonResponse(403, {
        error: {
          code: 'FORBIDDEN',
          message: 'Confirmez votre adresse e-mail avant de vous connecter.',
          details: { reason: 'EMAIL_NOT_VERIFIED' },
        },
      }),
    );
    renderPage();
    await userEvent.type(screen.getByLabelText('Adresse e-mail'), 'awa@example.sn');
    await userEvent.type(screen.getByLabelText('Mot de passe'), 'motdepasse42');
    await userEvent.click(screen.getByRole('button', { name: 'Se connecter' }));
    expect(
      await screen.findByRole('button', { name: 'Renvoyer le lien de confirmation' }),
    ).toBeInTheDocument();
  });

  it('redirige vers le tableau de bord après connexion', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      jsonResponse(200, {
        id: 'u1',
        name: 'Awa',
        email: 'awa@example.sn',
        roles: ['LEARNER'],
        emailVerified: true,
      }),
    );
    renderPage();
    await userEvent.type(screen.getByLabelText('Adresse e-mail'), 'awa@example.sn');
    await userEvent.type(screen.getByLabelText('Mot de passe'), 'motdepasse42');
    await userEvent.click(screen.getByRole('button', { name: 'Se connecter' }));
    expect(await screen.findByText('Tableau de bord atteint')).toBeInTheDocument();
  });
});
