import type { AttemptResult, DiagnosticInfo, ExamInfo, StartedAttempt } from '@mia/shared';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { describe, expect, it, vi } from 'vitest';
import { DiagnosticPage } from './DiagnosticPage';
import { ExamPage } from './ExamPage';
import { ResultatPage } from './ResultatPage';

const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });

const exam: ExamInfo = {
  assessmentId: 'e1',
  title: 'Examen de bilan · Bloc 1',
  blockNumber: 1,
  questionCount: 2,
  durationMinutes: 60,
  passThreshold: 86,
  retryDelayHours: 48,
  status: 'AVAILABLE',
  ongoing: null,
  nextAttemptAt: null,
  bestScore: null,
  attemptCount: 0,
  lastAttemptId: null,
};

const attempt = (expiresAt: string): StartedAttempt => ({
  attemptId: 't1',
  kind: 'EXAM',
  title: 'Examen de bilan · Bloc 1',
  expiresAt,
  answers: {},
  questions: [
    {
      questionId: 'q1',
      position: 1,
      type: 'SINGLE_CHOICE',
      prompt: 'Combien font 2 + 2 ?',
      choices: [
        { id: 'a', text: 'Trois' },
        { id: 'b', text: 'Quatre' },
      ],
    },
    { questionId: 'q2', position: 2, type: 'TRUE_FALSE', prompt: 'AB = BA ?', choices: null },
  ],
});

const result: AttemptResult = {
  attemptId: 't1',
  kind: 'EXAM',
  title: 'Examen de bilan · Bloc 1',
  weekNumber: null,
  blockNumber: 1,
  scorePercent: 50,
  passed: false,
  passThreshold: 86,
  submittedAt: '2026-12-01T10:00:00Z',
  closedByTimeout: true,
  nextAttemptAt: '2026-12-03T10:00:00Z',
  report: {
    byTheme: [
      { theme: 'Vecteurs', correct: 1, total: 1, percent: 100, level: null },
      { theme: 'Matrices', correct: 0, total: 1, percent: 0, level: null },
    ],
    weeksToReview: [{ number: 4, title: 'Matrices' }],
  },
  questions: [],
};

function renderAt(path: string) {
  const router = createMemoryRouter(
    [
      { path: '/blocs/:numero/examen', element: <ExamPage /> },
      { path: '/diagnostic', element: <DiagnosticPage /> },
      { path: '/resultats/:attemptId', element: <ResultatPage /> },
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
    if (url.endsWith('/courses/parcours-master-ia')) {
      return json(200, {
        slug: 'p',
        title: 'P',
        description: '',
        diagnostic: { available: true, done: false },
        blocks: [],
      });
    }
    return json(404, { error: { code: 'NOT_FOUND', message: 'Introuvable.' } });
  });
}

describe('Examen de bilan', () => {
  it('démarre, affiche le minuteur et enregistre chaque réponse sur le serveur', async () => {
    const expiresAt = new Date(Date.now() + 60 * 60_000).toISOString();
    const fetchMock = mockApi({
      '/blocks/1/exam': () => json(200, exam),
      '/assessments/e1/attempts': () => json(201, attempt(expiresAt)),
      '/attempts/t1/answers/q1': () => new Response(null, { status: 204 }),
    });
    renderAt('/blocs/1/examen');

    expect(await screen.findByText(/2 questions tirées au hasard/)).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Commencer l’examen' }));
    expect(await screen.findByRole('timer')).toHaveTextContent(/^(59:\d\d|1:00:00)$/);

    await userEvent.click(screen.getByRole('button', { name: /Quatre/ }));
    await waitFor(() =>
      expect(
        fetchMock.mock.calls.some(([url]) => String(url).endsWith('/attempts/t1/answers/q1')),
      ).toBe(true),
    );
    const call = fetchMock.mock.calls.find(([url]) => String(url).endsWith('/answers/q1'))!;
    expect(call[1]).toMatchObject({ method: 'PUT', body: JSON.stringify({ answer: 'b' }) });
    expect(await screen.findByText('Réponses enregistrées')).toBeInTheDocument();
  });

  it('envoie l’examen quand le temps est écoulé, puis montre le rapport', async () => {
    const fetchMock = mockApi({
      '/blocks/1/exam': () =>
        json(200, {
          ...exam,
          status: 'IN_PROGRESS',
          ongoing: { attemptId: 't1', expiresAt: new Date(Date.now() - 1000).toISOString() },
        }),
      '/attempts/t1/questions': () => json(200, attempt(new Date(Date.now() - 1000).toISOString())),
      '/attempts/t1/submit': () => json(200, result),
      '/attempts/t1': () => json(200, result),
    });
    renderAt('/blocs/1/examen');

    await userEvent.click(await screen.findByRole('button', { name: 'Reprendre l’examen' }));
    expect(await screen.findByRole('heading', { name: '50 %' })).toBeInTheDocument();
    expect(fetchMock.mock.calls.some(([url]) => String(url).endsWith('/attempts/t1/submit'))).toBe(
      true,
    );
    expect(screen.getByText(/Temps écoulé/)).toBeInTheDocument();
    expect(screen.getByText(/Nouvelle tentative possible à partir du/)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'S4 · Matrices' })).toHaveAttribute(
      'href',
      '/semaines/4',
    );
    expect(screen.getByRole('progressbar', { name: 'Matrices : 0 %' })).toBeInTheDocument();
  });

  it('explique l’attente de 48 h après un échec', async () => {
    mockApi({
      '/blocks/1/exam': () =>
        json(200, {
          ...exam,
          status: 'WAITING',
          attemptCount: 1,
          bestScore: 50,
          lastAttemptId: 't1',
          nextAttemptAt: '2026-12-03T10:00:00Z',
        }),
    });
    renderAt('/blocs/1/examen');
    expect(await screen.findByText(/nouvelle tentative possible à partir du/)).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /examen/ })).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Voir le dernier rapport' })).toHaveAttribute(
      'href',
      '/resultats/t1',
    );
  });
});

describe('Test de diagnostic', () => {
  it('une fois passé, affiche le profil par domaine', async () => {
    const done: DiagnosticInfo = {
      assessmentId: 'd1',
      title: 'Test de diagnostic',
      questionCount: 25,
      status: 'DONE',
      ongoingAttemptId: null,
      attemptId: 't9',
      profile: [
        { theme: 'Analyse', correct: 5, total: 5, percent: 100, level: 'MASTERED' },
        { theme: 'Probabilités', correct: 2, total: 5, percent: 40, level: 'TO_LEARN' },
      ],
    };
    mockApi({ '/diagnostic': () => json(200, done) });
    renderAt('/diagnostic');
    expect(await screen.findByText('Maîtrisé')).toBeInTheDocument();
    expect(screen.getByText('À apprendre')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Commencer/ })).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Revoir la correction' })).toHaveAttribute(
      'href',
      '/resultats/t9',
    );
  });
});
