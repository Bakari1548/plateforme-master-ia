import type { BlockNotesDto, ContentReportDto, NoteDto } from '@mia/shared';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ReactNode } from 'react';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { AdminSignalementsPage } from '../features/admin/AdminSignalementsPage';
import { NoteEditor } from '../features/revision/NoteEditor';
import { ReportButton } from '../features/revision/ReportButton';
import { FichesBlocPage } from './FichesBlocPage';

const WEEK = '11111111-1111-4111-8111-111111111111';
const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });

function mockApi(routes: Record<string, (init?: RequestInit) => Response>) {
  return vi.spyOn(globalThis, 'fetch').mockImplementation(async (input, init) => {
    const url = String(input);
    const key = Object.keys(routes).find((k) => url.includes(k));
    if (key) return routes[key]!(init);
    return json(404, { error: { code: 'NOT_FOUND', message: 'Introuvable.' } });
  });
}

function renderWith(element: ReactNode, path = '/', pattern = '/') {
  const router = createMemoryRouter([{ path: pattern, element }], { initialEntries: [path] });
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  render(
    <QueryClientProvider client={client}>
      <RouterProvider router={router} />
    </QueryClientProvider>,
  );
}

afterEach(() => vi.restoreAllMocks());

describe('Fiche de révision', () => {
  it('enregistre la fiche en quittant le champ, et l’affiche en aperçu', async () => {
    const empty: NoteDto = { weekId: WEEK, contentMarkdown: '', updatedAt: null };
    const fetchMock = mockApi({
      [`/weeks/${WEEK}/note`]: (init) =>
        init?.method === 'PUT'
          ? json(200, {
              weekId: WEEK,
              contentMarkdown: JSON.parse(String(init.body)).contentMarkdown,
              updatedAt: '2026-12-01T21:40:00Z',
            })
          : json(200, empty),
    });
    renderWith(<NoteEditor weekId={WEEK} blockNumber={0} />);

    expect(await screen.findByText('Rien d’écrit pour l’instant')).toBeInTheDocument();
    const field = screen.getByLabelText('Ma fiche de révision');
    await userEvent.type(field, '## À retenir');
    expect(screen.getByRole('status')).toHaveTextContent('Modifications non enregistrées');
    await userEvent.tab();
    await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent(/Enregistrée à/));
    const put = fetchMock.mock.calls.find(([, init]) => init?.method === 'PUT')!;
    expect(JSON.parse(String(put[1]!.body))).toEqual({ contentMarkdown: '## À retenir' });

    await userEvent.click(screen.getByRole('button', { name: 'Aperçu' }));
    expect(screen.getByRole('heading', { name: 'À retenir' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Toutes mes fiches du bloc 0/ })).toHaveAttribute(
      'href',
      '/blocs/0/fiches',
    );
  });
});

describe('Fiches d’un bloc', () => {
  it('affiche les fiches écrites et signale les semaines sans fiche', async () => {
    const notes: BlockNotesDto = {
      block: { id: 'b0', number: 0, title: 'Remise à niveau' },
      learnerName: 'Moussa',
      weeks: [
        {
          weekId: 'w1',
          number: 1,
          title: 'Bien démarrer',
          contentMarkdown: '- Point clé',
          updatedAt: '2026-12-01T10:00:00Z',
        },
        { weekId: 'w2', number: 2, title: 'Matrices', contentMarkdown: null, updatedAt: null },
      ],
    };
    mockApi({ '/blocks/0/notes': () => json(200, notes) });
    const print = vi.spyOn(window, 'print').mockImplementation(() => {});
    renderWith(<FichesBlocPage />, '/blocs/0/fiches', '/blocs/:numero/fiches');

    expect(
      await screen.findByRole('heading', { name: 'Semaine 1 · Bien démarrer' }),
    ).toBeInTheDocument();
    expect(screen.getByText('Point clé')).toBeInTheDocument();
    expect(screen.getByText('Sans fiche : semaine 2.')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Imprimer ou enregistrer en PDF' }));
    expect(print).toHaveBeenCalled();
  });
});

describe('Signalement', () => {
  it('exige quelques mots, puis envoie le signalement de la question', async () => {
    const fetchMock = mockApi({ '/reports': () => json(201, { id: 'r1' }) });
    renderWith(<ReportButton target={{ questionId: WEEK }} />);

    await userEvent.click(screen.getByRole('button', { name: 'Signaler une erreur' }));
    await userEvent.type(screen.getByLabelText('Qu’est-ce qui ne va pas ?'), 'Faux');
    await userEvent.click(screen.getByRole('button', { name: 'Envoyer' }));
    expect(screen.getByText(/10 caractères au moins/)).toBeInTheDocument();
    expect(fetchMock).not.toHaveBeenCalled();

    await userEvent.type(
      screen.getByLabelText('Qu’est-ce qui ne va pas ?'),
      ' : la réponse est 4.',
    );
    await userEvent.click(screen.getByRole('button', { name: 'Envoyer' }));
    expect(await screen.findByText(/signalement est transmis/)).toBeInTheDocument();
    expect(JSON.parse(String(fetchMock.mock.calls[0]![1]!.body))).toEqual({
      questionId: WEEK,
      message: 'Faux : la réponse est 4.',
    });
  });

  it('l’administration traite un signalement ouvert', async () => {
    const report: ContentReportDto = {
      id: 'r1',
      status: 'OPEN',
      message: 'La correction donne 5 au lieu de 4.',
      createdAt: '2026-12-01T20:00:00Z',
      learnerName: 'Moussa',
      target: { kind: 'EXERCISE', label: 'Exercice 1', weekNumber: 3 },
      resolutionNote: null,
      resolvedAt: null,
      resolvedByName: null,
    };
    let resolved = false;
    const fetchMock = mockApi({
      '/admin/reports/r1': () => {
        resolved = true;
        return json(200, { ...report, status: 'FIXED' });
      },
      '/admin/reports': () => json(200, resolved ? [] : [report]),
    });
    renderWith(<AdminSignalementsPage />);

    const card = (await screen.findByText(/La correction donne 5/)).closest('li')!;
    expect(within(card).getByRole('link', { name: 'Ouvrir l’éditeur' })).toHaveAttribute(
      'href',
      '/admin/contenu/semaines/3',
    );
    await userEvent.type(within(card).getByLabelText(/Note de traitement/), 'Solution corrigée.');
    await userEvent.click(within(card).getByRole('button', { name: 'Corrigé' }));
    expect(await screen.findByText('Aucun signalement à traiter.')).toBeInTheDocument();
    const patch = fetchMock.mock.calls.find(([, init]) => init?.method === 'PATCH')!;
    expect(JSON.parse(String(patch[1]!.body))).toEqual({
      status: 'FIXED',
      resolutionNote: 'Solution corrigée.',
    });
  });
});
