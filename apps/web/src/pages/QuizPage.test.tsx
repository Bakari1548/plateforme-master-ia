import type { AttemptResult, StartedAttempt, WeekDetail } from '@mia/shared';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { describe, expect, it, vi } from 'vitest';
import { QuizPage } from './QuizPage';
import { ResultatPage } from './ResultatPage';

const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });

const week = { id: 'w1', number: 1, title: 'Bien démarrer' } as WeekDetail;

const started: StartedAttempt = {
  attemptId: 't1',
  kind: 'QUIZ',
  title: 'Quiz · Semaine 1',
  expiresAt: null,
  answers: {},
  questions: [
    {
      questionId: 'q1',
      position: 1,
      type: 'SINGLE_CHOICE',
      prompt: 'Dérivée de $x^2$ ?',
      choices: [
        { id: 'a', text: 'x' },
        { id: 'b', text: '2x' },
      ],
    },
    { questionId: 'q2', position: 2, type: 'NUMERIC', prompt: 'Combien vaut 5/2 ?', choices: null },
    { questionId: 'q3', position: 3, type: 'TRUE_FALSE', prompt: 'AB = BA ?', choices: null },
  ],
};

const result: AttemptResult = {
  attemptId: 't1',
  kind: 'QUIZ',
  title: 'Quiz · Semaine 1',
  weekNumber: 1,
  blockNumber: null,
  closedByTimeout: false,
  nextAttemptAt: null,
  report: { byTheme: [], weeksToReview: [] },
  scorePercent: 66.7,
  passed: false,
  passThreshold: 70,
  submittedAt: '2026-12-01T10:00:00Z',
  questions: [
    {
      ...started.questions[0]!,
      answer: 'b',
      correctAnswer: 'b',
      tolerance: null,
      isCorrect: true,
      explanation: 'Règle de la puissance.',
    },
    {
      ...started.questions[1]!,
      answer: 2.5,
      correctAnswer: 2.5,
      tolerance: 0,
      isCorrect: true,
      explanation: 'Division.',
    },
    {
      ...started.questions[2]!,
      answer: null,
      correctAnswer: false,
      tolerance: null,
      isCorrect: false,
      explanation: 'Le produit n’est pas commutatif.',
    },
  ],
};

function mockApi() {
  return vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) => {
    const url = String(input);
    if (url.endsWith('/weeks/w1/quiz')) {
      return json(200, {
        assessmentId: 'a1',
        title: 'Quiz · Semaine 1',
        passThreshold: 70,
        questionCount: 3,
        bestScore: null,
        passed: false,
        attemptCount: 0,
        lastAttemptId: null,
      });
    }
    if (url.includes('/weeks/1')) return json(200, week);
    if (url.endsWith('/assessments/a1/attempts')) return json(201, started);
    if (url.endsWith('/attempts/t1/submit') || url.endsWith('/attempts/t1')) {
      return json(200, result);
    }
    return json(404, { error: { code: 'NOT_FOUND', message: 'Introuvable.' } });
  });
}

function renderQuiz() {
  const router = createMemoryRouter(
    [
      { path: '/semaines/:numero/quiz', element: <QuizPage /> },
      { path: '/resultats/:attemptId', element: <ResultatPage /> },
    ],
    { initialEntries: ['/semaines/1/quiz'] },
  );
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  render(
    <QueryClientProvider client={client}>
      <RouterProvider router={router} />
    </QueryClientProvider>,
  );
}

describe('QuizPage', () => {
  it('fait passer le quiz question par question, puis affiche la correction', async () => {
    const fetchMock = mockApi();
    renderQuiz();

    expect(await screen.findByText(/3 questions, sans limite de temps/)).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Commencer le quiz' }));

    expect(await screen.findByText('Question 1 sur 3')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: /2x/ }));
    expect(screen.getByRole('button', { name: /2x/ })).toHaveAttribute('aria-pressed', 'true');
    await userEvent.click(screen.getByRole('button', { name: 'Question suivante' }));

    await userEvent.type(screen.getByLabelText('Votre réponse'), '2,5');
    await userEvent.click(screen.getByRole('button', { name: 'Question suivante' }));

    // Dernière question laissée vide : l'apprenant est prévenu avant de valider.
    expect(screen.getByRole('status')).toHaveTextContent('Une question est sans réponse');
    await userEvent.click(screen.getByRole('button', { name: 'Terminer et corriger' }));

    const submit = fetchMock.mock.calls.find(([url]) => String(url).endsWith('/submit'));
    expect(JSON.parse(String(submit?.[1]?.body))).toEqual({
      answers: [
        { questionId: 'q1', answer: 'b' },
        { questionId: 'q2', answer: 2.5 },
        { questionId: 'q3', answer: null },
      ],
    });

    expect(await screen.findByRole('heading', { name: '66,7 %' })).toBeInTheDocument();
    expect(screen.getByText('Pas encore : il faut 70 %')).toBeInTheDocument();
    expect(screen.getByText('Sans réponse')).toBeInTheDocument();
    expect(screen.getByText('Le produit n’est pas commutatif.')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Recommencer le quiz' })).toHaveAttribute(
      'href',
      '/semaines/1/quiz',
    );
  });
});
