import type { CourseOverview, WeekDetail } from '@mia/shared';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { describe, expect, it, vi } from 'vitest';
import { CoursPage } from './CoursPage';
import { SemainePage } from './SemainePage';

const week: WeekDetail = {
  id: 'w1',
  number: 1,
  title: 'Bien démarrer',
  objective: 'Faire le point.',
  estimatedHours: 10,
  lessons: [
    {
      id: 'l1',
      position: 1,
      title: 'Organiser son parcours',
      estimatedMinutes: 45,
      contentMarkdown: "## Objectifs de la semaine\n\nRègle du produit : $(uv)' = u'v + uv'$.",
      audio: {
        url: 'https://pub-test.r2.dev/audio/l1.mp3',
        durationSeconds: 113,
        transcript: 'Bienvenue dans ce cours.\n\nVoici la vue d’ensemble.',
      },
      video: {
        url: 'https://pub-test.r2.dev/video/l1.mp4',
        durationSeconds: 127,
        sizeBytes: 3_600_000,
        subtitlesVtt: 'WEBVTT\n\n1\n00:00:00.000 --> 00:00:02.000\nBienvenue.\n',
      },
      version: 1,
      completed: true,
    },
    {
      id: 'l2',
      position: 2,
      title: 'Dériver une fonction',
      estimatedMinutes: 90,
      contentMarkdown: '## La dérivée',
      audio: null,
      video: null,
      version: 1,
      completed: false,
    },
  ],
  labMarkdown: 'Créer un dépôt GitHub.',
  version: 1,
  status: 'PUBLISHED',
  block: { id: 'b0', number: 0, title: 'Diagnostic et Python' },
  resources: [
    {
      id: 'r1',
      title: 'Khan Academy',
      url: 'https://fr.khanacademy.org',
      type: 'COURSE',
      language: 'fr',
      position: 1,
    },
  ],
  exercises: [
    {
      id: 'e1',
      lessonId: 'l2',
      position: 1,
      statementMarkdown: 'Dériver $x^3$.',
      solutionMarkdown: 'La dérivée vaut 3x².',
      version: 1,
    },
  ],
  previousWeekNumber: null,
  nextWeekNumber: 2,
  hasQuiz: true,
  progress: {
    lessonsCompleted: 1,
    lessonsTotal: 2,
    labDone: false,
    quizPassed: false,
    bestQuizScore: 40,
    completed: false,
  },
};

const course: CourseOverview = {
  slug: 'parcours-master-ia',
  title: 'Parcours',
  description: '',
  diagnostic: { available: false, done: false },
  blocks: [
    {
      id: 'b0',
      number: 0,
      title: 'Diagnostic et Python',
      objective: '',
      hasProject: false,
      project: null,
      status: 'PUBLISHED',
      state: 'OPEN',
      hasExam: false,
      examPassed: false,
      weeks: [
        {
          id: 'w1',
          number: 1,
          title: 'Bien démarrer',
          estimatedHours: 10,
          status: 'PUBLISHED',
          completed: false,
        },
      ],
    },
  ],
};

function mockApi(weekResponse: Response) {
  return vi.spyOn(globalThis, 'fetch').mockImplementation(async (input, init) => {
    const url = String(input);
    if (url.endsWith('/weeks/w1/lab')) {
      const { done } = JSON.parse(String(init?.body)) as { done: boolean };
      return json(200, { ...week.progress, labDone: done });
    }
    if (url.includes('/lessons/')) {
      const { done } = JSON.parse(String(init?.body)) as { done: boolean };
      return json(200, { ...week.progress, lessonsCompleted: done ? 2 : 1 });
    }
    if (url.endsWith('/weeks/w1/quiz')) {
      return json(200, {
        assessmentId: 'a1',
        title: 'Quiz · Semaine 1',
        passThreshold: 70,
        questionCount: 10,
        bestScore: 40,
        passed: false,
        attemptCount: 1,
        lastAttemptId: 't1',
      });
    }
    if (url.includes('/weeks/')) return weekResponse.clone();
    return new Response(JSON.stringify(course), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  });
}

function renderAt(path: string) {
  const router = createMemoryRouter(
    [
      { path: '/semaines/:numero', element: <SemainePage /> },
      { path: '/semaines/:numero/cours/:position', element: <CoursPage /> },
    ],
    { initialEntries: [path] },
  );
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={client}>
      <RouterProvider router={router} />
    </QueryClientProvider>,
  );
}

const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });

describe('SemainePage', () => {
  it('présente le sommaire des cours, puis les exercices regroupés par cours', async () => {
    mockApi(json(200, week));
    renderAt('/semaines/1');
    expect(
      await screen.findByRole('heading', { name: 'Bien démarrer', level: 1 }),
    ).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Organiser son parcours/ })).toHaveAttribute(
      'href',
      '/semaines/1/cours/1',
    );
    expect(screen.getByRole('link', { name: /COURS 2 · 1 h 30/ })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Reprendre au cours 2' })).toHaveAttribute(
      'href',
      '/semaines/1/cours/2',
    );

    await userEvent.click(screen.getByRole('tab', { name: 'Exercices corrigés' }));
    expect(
      screen.getByRole('heading', { name: 'Cours 2 · Dériver une fonction' }),
    ).toBeInTheDocument();
    const summary = screen.getByText('Voir la correction');
    const details = summary.closest('details')!;
    expect(details.open).toBe(false);
    await userEvent.click(summary);
    expect(details.open).toBe(true);
    expect(screen.getByText('La dérivée vaut 3x².')).toBeInTheDocument();
  });

  it('liste les ressources et le lien vers la semaine suivante', async () => {
    mockApi(json(200, week));
    renderAt('/semaines/1');
    await userEvent.click(await screen.findByRole('tab', { name: 'Ressources' }));
    expect(screen.getByRole('link', { name: /Khan Academy/ })).toHaveAttribute(
      'href',
      'https://fr.khanacademy.org',
    );
    expect(screen.getByRole('link', { name: /Semaine 2/ })).toHaveAttribute('href', '/semaines/2');
  });

  it('montre l’avancement, présente le quiz et permet de cocher le TP', async () => {
    const fetchMock = mockApi(json(200, week));
    renderAt('/semaines/1');
    const strip = await screen.findByRole('list', { name: 'Avancement de la semaine' });
    expect(strip).toHaveTextContent('Cours 1/2');
    expect(strip).toHaveTextContent('TP à faire');
    expect(strip).toHaveTextContent('Quiz : meilleur score 40 %');

    await userEvent.click(screen.getByRole('tab', { name: 'Quiz' }));
    expect(await screen.findByText(/Meilleur score : 40 % en 1 tentative/)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Recommencer le quiz' })).toHaveAttribute(
      'href',
      '/semaines/1/quiz',
    );
    expect(screen.getByRole('link', { name: 'Voir la dernière correction' })).toHaveAttribute(
      'href',
      '/resultats/t1',
    );

    await userEvent.click(screen.getByRole('tab', { name: 'TP guidé' }));
    await userEvent.click(screen.getByRole('button', { name: 'Marquer le TP comme fait' }));
    const call = fetchMock.mock.calls.find(([url]) => String(url).endsWith('/weeks/w1/lab'));
    expect(call?.[1]).toMatchObject({ method: 'PUT', body: JSON.stringify({ done: true }) });
  });

  it('explique qu’un bloc est verrouillé', async () => {
    mockApi(
      json(403, { error: { code: 'FORBIDDEN', message: 'Ce bloc n’est pas encore ouvert.' } }),
    );
    renderAt('/semaines/3');
    expect(await screen.findByRole('alert')).toHaveTextContent('Ce bloc n’est pas encore ouvert.');
  });
});

describe('CoursPage', () => {
  it('affiche le cours, ses exercices et la suite', async () => {
    mockApi(json(200, week));
    renderAt('/semaines/1/cours/2');
    expect(
      await screen.findByRole('heading', { name: 'Dériver une fonction', level: 1 }),
    ).toBeInTheDocument();
    expect(screen.getByText('Cours 2 sur 2 · 1 h 30')).toBeInTheDocument();
    const practice = screen.getByRole('region', { name: 'Pour s’entraîner' });
    expect(practice).toHaveTextContent('Exercice 1');
    // Dernier cours : la suite est le TP de la semaine.
    expect(screen.getByRole('link', { name: /Passer au TP de la semaine/ })).toHaveAttribute(
      'href',
      '/semaines/1',
    );
    expect(screen.getByRole('link', { name: /Cours 1/ })).toHaveAttribute(
      'href',
      '/semaines/1/cours/1',
    );
  });

  it('propose la vidéo d’introduction, avec ses sous-titres, ou l’audio seul', async () => {
    mockApi(json(200, week));
    const { container } = renderAt('/semaines/1/cours/1');
    const media = await screen.findByRole('region', { name: /Le cours en 2 min 07 s/ });
    const video = container.querySelector('video');
    expect(video).toHaveAttribute('src', 'https://pub-test.r2.dev/video/l1.mp4');
    expect(video).toHaveAttribute('preload', 'none');
    expect(container.querySelector('audio')).toBeNull();
    const videoChoice = within(media).getByRole('button', { name: 'Vidéo · 3,6 Mo' });
    expect(videoChoice).toHaveAttribute('aria-pressed', 'true');

    await userEvent.click(within(media).getByRole('button', { name: 'Audio seul · 0,9 Mo' }));
    expect(container.querySelector('video')).toBeNull();
    expect(container.querySelector('audio')).toHaveAttribute(
      'src',
      'https://pub-test.r2.dev/audio/l1.mp3',
    );
    await userEvent.click(within(media).getByText('Lire la transcription'));
    expect(within(media).getAllByRole('paragraph').length).toBeGreaterThanOrEqual(2);
    expect(media).toHaveTextContent('SIWIS');
  });

  it('garde le résumé audio seul quand il n’y a pas de vidéo', async () => {
    mockApi(
      json(200, {
        ...week,
        lessons: week.lessons.map((l) => (l.id === 'l1' ? { ...l, video: null } : l)),
      }),
    );
    const { container } = renderAt('/semaines/1/cours/1');
    await screen.findByRole('region', { name: /Le cours en 1 min 53 s/ });
    expect(container.querySelector('video')).toBeNull();
    expect(container.querySelector('audio')).toHaveAttribute('preload', 'none');
  });

  it('n’affiche ni vidéo ni audio sans résumé', async () => {
    mockApi(json(200, week));
    const { container } = renderAt('/semaines/1/cours/2');
    await screen.findByRole('heading', { name: 'Dériver une fonction', level: 1 });
    expect(container.querySelector('audio')).toBeNull();
    expect(container.querySelector('video')).toBeNull();
    expect(screen.queryByRole('region', { name: /Le cours en/ })).toBeNull();
  });

  it('marque le cours comme terminé', async () => {
    const fetchMock = mockApi(json(200, week));
    renderAt('/semaines/1/cours/2');
    await userEvent.click(await screen.findByRole('button', { name: 'J’ai terminé ce cours' }));
    const call = fetchMock.mock.calls.find(([url]) => String(url).endsWith('/lessons/l2/progress'));
    expect(call?.[1]).toMatchObject({ method: 'PUT', body: JSON.stringify({ done: true }) });
  });

  it('signale un cours introuvable', async () => {
    mockApi(json(200, week));
    renderAt('/semaines/1/cours/9');
    expect(await screen.findByRole('alert')).toHaveTextContent('Cours introuvable.');
    expect(screen.getByRole('link', { name: 'Retour à la semaine 1' })).toBeInTheDocument();
  });
});
