import type { CourseOverview, WeekDetail } from '@mia/shared';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { describe, expect, it, vi } from 'vitest';
import { SemainePage } from './SemainePage';

const week: WeekDetail = {
  id: 'w1',
  number: 1,
  title: 'Bien démarrer',
  objective: 'Faire le point.',
  estimatedHours: 10,
  lessonMarkdown: "## Objectifs de la semaine\n\nRègle du produit : $(uv)' = u'v + uv'$.",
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
      position: 1,
      statementMarkdown: 'Dériver $x^3$.',
      solutionMarkdown: 'La dérivée vaut 3x².',
      version: 1,
    },
  ],
  previousWeekNumber: null,
  nextWeekNumber: 2,
};

const course: CourseOverview = {
  slug: 'parcours-master-ia',
  title: 'Parcours',
  description: '',
  blocks: [
    {
      id: 'b0',
      number: 0,
      title: 'Diagnostic et Python',
      objective: '',
      hasProject: false,
      status: 'PUBLISHED',
      state: 'OPEN',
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
  vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) => {
    const url = String(input);
    if (url.includes('/weeks/')) return weekResponse.clone();
    return new Response(JSON.stringify(course), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  });
}

function renderAt(path: string) {
  const router = createMemoryRouter([{ path: '/semaines/:numero', element: <SemainePage /> }], {
    initialEntries: [path],
  });
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  render(
    <QueryClientProvider client={client}>
      <RouterProvider router={router} />
    </QueryClientProvider>,
  );
}

const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });

describe('SemainePage', () => {
  it('affiche la leçon, puis les exercices avec la correction repliée', async () => {
    mockApi(json(200, week));
    renderAt('/semaines/1');
    expect(
      await screen.findByRole('heading', { name: 'Bien démarrer', level: 1 }),
    ).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Objectifs de la semaine' })).toBeInTheDocument();

    await userEvent.click(screen.getByRole('tab', { name: 'Exercices corrigés' }));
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

  it('explique qu’un bloc est verrouillé', async () => {
    mockApi(
      json(403, { error: { code: 'FORBIDDEN', message: 'Ce bloc n’est pas encore ouvert.' } }),
    );
    renderAt('/semaines/3');
    expect(await screen.findByRole('alert')).toHaveTextContent('Ce bloc n’est pas encore ouvert.');
  });
});
