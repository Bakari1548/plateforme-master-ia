import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, expect, it, vi } from 'vitest';
import { WeekPublishButton } from './WeekPublishButton';

afterEach(() => vi.restoreAllMocks());

it('publie une semaine en brouillon en un clic', async () => {
  const fetchMock = vi
    .spyOn(globalThis, 'fetch')
    .mockResolvedValue(new Response(null, { status: 204 }));
  render(
    <QueryClientProvider client={new QueryClient()}>
      <WeekPublishButton week={{ id: 'w2', number: 2, status: 'DRAFT' }} />
    </QueryClientProvider>,
  );
  await userEvent.click(screen.getByRole('button', { name: 'Publier la semaine 2' }));
  await waitFor(() => expect(fetchMock).toHaveBeenCalled());
  const [url, init] = fetchMock.mock.calls[0]!;
  expect(String(url)).toContain('/admin/weeks/w2');
  expect(init).toMatchObject({ method: 'PATCH', body: JSON.stringify({ status: 'PUBLISHED' }) });
});
