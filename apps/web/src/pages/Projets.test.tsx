import type { ProjectDto, ReviewerSubmissionDto, SubmissionDto } from '@mia/shared';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { CorrectionDetailPage } from './CorrectionDetailPage';
import { ProjetPage } from './ProjetPage';

const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });

const criteria = [
  {
    id: 'c1',
    label: 'Code lisible',
    description: null,
    maxPoints: 10,
    required: true,
    position: 1,
  },
  {
    id: 'c2',
    label: 'Rapport clair',
    description: null,
    maxPoints: 10,
    required: false,
    position: 2,
  },
];

const draft: SubmissionDto = {
  id: 's1',
  version: 1,
  status: 'DRAFT',
  githubUrl: 'https://github.com/moi/projet',
  demoUrl: null,
  report: null,
  submittedAt: null,
  createdAt: '2026-12-01T10:00:00Z',
  selfReview: null,
  reviews: [],
};

const project = (submissions: SubmissionDto[], extra: Partial<ProjectDto> = {}): ProjectDto => ({
  id: 'p1',
  blockNumber: 2,
  blockTitle: 'Machine learning',
  title: 'Prédire les prix',
  statementMarkdown: 'Construire un modèle.',
  deliverablesMarkdown: '- Le code\n- Le rapport',
  passScore: 60,
  criteria,
  reviewMode: 'REVIEWER_REQUIRED',
  submissions,
  canCreateVersion: false,
  ...extra,
});

function renderAt(path: string) {
  const router = createMemoryRouter(
    [
      { path: '/projets/:id', element: <ProjetPage /> },
      { path: '/correction/:id', element: <CorrectionDetailPage /> },
    ],
    { initialEntries: [path] },
  );
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  render(
    <QueryClientProvider client={client}>
      <RouterProvider router={router} />
    </QueryClientProvider>,
  );
}

function mockApi(routes: Record<string, (init?: RequestInit) => Response>) {
  return vi.spyOn(globalThis, 'fetch').mockImplementation(async (input, init) => {
    const url = String(input);
    const key = Object.keys(routes).find((k) => url.endsWith(k));
    if (key) return routes[key]!(init);
    return json(404, { error: { code: 'NOT_FOUND', message: 'Introuvable.' } });
  });
}

afterEach(() => vi.restoreAllMocks());

describe('Projet de fin de bloc (apprenant)', () => {
  it('envoie le rapport PDF brut avec son nom, puis l’auto-évaluation', async () => {
    const withReport = { ...draft, report: { name: 'rapport final.pdf', size: 2048 } };
    const fetchMock = mockApi({
      '/projects/p1': () => json(200, project([draft])),
      '/submissions/s1/report': () => json(200, project([withReport])),
      '/submissions/s1/self-review': () =>
        json(
          200,
          project([
            {
              ...withReport,
              selfReview: {
                id: 'r1',
                type: 'SELF',
                authorName: 'Moi',
                comment: null,
                totalPoints: 15,
                maxPoints: 20,
                scorePercent: 75,
                passed: true,
                scores: [
                  { criterionId: 'c1', points: 8 },
                  { criterionId: 'c2', points: 7 },
                ],
                createdAt: '2026-12-01T11:00:00Z',
              },
            },
          ]),
        ),
    });
    renderAt('/projets/p1');

    expect(await screen.findByRole('heading', { name: 'Prédire les prix' })).toBeInTheDocument();
    const send = screen.getByRole('button', { name: 'Envoyer la version 1' });
    expect(send).toBeDisabled();

    const file = new File(['%PDF-1.7 contenu'], 'rapport final.pdf', { type: 'application/pdf' });
    await userEvent.upload(screen.getByLabelText(/Choisir le rapport/), file);
    expect(await screen.findByText(/Rapport envoyé/)).toBeInTheDocument();
    const upload = fetchMock.mock.calls.find(([url]) => String(url).endsWith('/report'))!;
    expect(upload[1]).toMatchObject({
      method: 'PUT',
      body: file,
      headers: { 'Content-Type': 'application/pdf', 'X-File-Name': 'rapport%20final.pdf' },
    });

    // Statut en direct : un critère obligatoire à zéro fait échouer, quel que soit le total.
    await userEvent.type(screen.getByLabelText(/Code lisible/), '0');
    await userEvent.type(screen.getByLabelText(/Rapport clair/), '10');
    expect(screen.getByText(/il faut 60 \/ 100/)).toBeInTheDocument();
    await userEvent.clear(screen.getByLabelText(/Code lisible/));
    await userEvent.type(screen.getByLabelText(/Code lisible/), '8');
    await userEvent.clear(screen.getByLabelText(/Rapport clair/));
    await userEvent.type(screen.getByLabelText(/Rapport clair/), '7');
    expect(screen.getByText(/suffisant pour valider/)).toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'Enregistrer mon auto-évaluation' }));
    await waitFor(() =>
      expect(screen.getByRole('button', { name: 'Envoyer la version 1' })).toBeEnabled(),
    );
    const selfReview = fetchMock.mock.calls.find(([url]) => String(url).endsWith('/self-review'))!;
    expect(JSON.parse(String(selfReview[1]!.body))).toEqual({
      scores: [
        { criterionId: 'c1', points: 8 },
        { criterionId: 'c2', points: 7 },
      ],
    });
  });

  it('refuse un fichier qui n’est pas un PDF sans appeler le serveur', async () => {
    const fetchMock = mockApi({ '/projects/p1': () => json(200, project([draft])) });
    renderAt('/projets/p1');

    const input = await screen.findByLabelText(/Choisir le rapport/);
    await userEvent.upload(input, new File(['x'], 'notes.txt', { type: 'text/plain' }), {
      applyAccept: false,
    });
    expect(await screen.findByText('Choisissez un fichier PDF.')).toBeInTheDocument();
    expect(fetchMock.mock.calls.some(([url]) => String(url).endsWith('/report'))).toBe(false);
  });

  it('montre le retour du correcteur et propose une nouvelle version', async () => {
    const corrected: SubmissionDto = {
      ...draft,
      status: 'CHANGES_REQUESTED',
      report: { name: 'rapport.pdf', size: 4096 },
      submittedAt: '2026-12-02T10:00:00Z',
      reviews: [
        {
          id: 'r2',
          type: 'REVIEWER',
          authorName: 'Awa',
          comment: 'Le code ne tourne pas : ajoutez les dépendances.',
          totalPoints: 10,
          maxPoints: 20,
          scorePercent: 50,
          passed: false,
          scores: [
            { criterionId: 'c1', points: 0 },
            { criterionId: 'c2', points: 10 },
          ],
          createdAt: '2026-12-03T10:00:00Z',
        },
      ],
    };
    const fetchMock = mockApi({
      '/projects/p1/submissions': () =>
        json(201, project([{ ...draft, id: 's2', version: 2 }, corrected])),
      '/projects/p1': () => json(200, project([corrected], { canCreateVersion: true })),
    });
    renderAt('/projets/p1');

    const feedback = await screen.findByRole('region', { name: 'Correction de Awa' });
    expect(within(feedback).getByText(/ajoutez les dépendances/)).toBeInTheDocument();
    expect(within(feedback).getByText(/50 \/ 100/)).toBeInTheDocument();

    expect(screen.getByLabelText('Lien du dépôt GitHub')).toHaveValue(
      'https://github.com/moi/projet',
    );
    await userEvent.click(screen.getByRole('button', { name: 'Commencer la version 2' }));
    expect(await screen.findByRole('button', { name: 'Envoyer la version 2' })).toBeDisabled();
    const create = fetchMock.mock.calls.find(([url]) => String(url).endsWith('/submissions'))!;
    expect(create[1]).toMatchObject({ method: 'POST' });
  });

  it('valide le lien GitHub avant d’appeler le serveur', async () => {
    const fetchMock = mockApi({ '/projects/p1': () => json(200, project([])) });
    renderAt('/projets/p1');

    await userEvent.type(
      await screen.findByLabelText('Lien du dépôt GitHub'),
      'https://gitlab.com/a/b',
    );
    await userEvent.click(screen.getByRole('button', { name: 'Commencer mon dépôt' }));
    expect(await screen.findByText(/github\.com/i, { selector: 'p' })).toBeInTheDocument();
    expect(fetchMock.mock.calls.some(([url]) => String(url).endsWith('/submissions'))).toBe(false);
  });
});

describe('Correction d’un dépôt', () => {
  const reviewerView = (
    status: SubmissionDto['status'],
    reviews: SubmissionDto['reviews'] = [],
  ): ReviewerSubmissionDto => ({
    submission: { ...draft, status, report: { name: 'rapport.pdf', size: 1024 }, reviews },
    project: {
      id: 'p1',
      title: 'Prédire les prix',
      blockNumber: 2,
      passScore: 60,
      criteria,
      deliverablesMarkdown: '- Le code',
    },
    learnerName: 'Moussa',
    canReview: true,
  });

  it('exige un retour écrit, puis envoie la notation', async () => {
    const fetchMock = mockApi({
      '/reviewer/submissions/s1': () => json(200, reviewerView('IN_REVIEW')),
      '/submissions/s1/reviews': () =>
        json(
          201,
          reviewerView('VALIDATED', [
            {
              id: 'r3',
              type: 'REVIEWER',
              authorName: 'Awa',
              comment: 'Bon travail, le rapport gagnerait à être illustré.',
              totalPoints: 15.5,
              maxPoints: 20,
              scorePercent: 77.5,
              passed: true,
              scores: [
                { criterionId: 'c1', points: 9 },
                { criterionId: 'c2', points: 6.5 },
              ],
              createdAt: '2026-12-03T10:00:00Z',
            },
          ]),
        ),
    });
    renderAt('/correction/s1');

    await userEvent.type(await screen.findByLabelText(/Code lisible/), '9');
    await userEvent.type(screen.getByLabelText(/Rapport clair/), '6,5');
    await userEvent.click(screen.getByRole('button', { name: 'Envoyer la correction' }));
    expect(screen.getByText('Quelques phrases au moins.')).toBeInTheDocument();
    expect(fetchMock.mock.calls.some(([url]) => String(url).endsWith('/reviews'))).toBe(false);

    await userEvent.type(
      screen.getByLabelText(/Retour à l’apprenant/),
      'Bon travail, le rapport gagnerait à être illustré.',
    );
    await userEvent.click(screen.getByRole('button', { name: 'Envoyer la correction' }));
    expect(await screen.findByText(/Correction envoyée : projet validé/)).toBeInTheDocument();
    const call = fetchMock.mock.calls.find(([url]) => String(url).endsWith('/reviews'))!;
    expect(JSON.parse(String(call[1]!.body))).toEqual({
      scores: [
        { criterionId: 'c1', points: 9 },
        { criterionId: 'c2', points: 6.5 },
      ],
      comment: 'Bon travail, le rapport gagnerait à être illustré.',
    });
  });
});
