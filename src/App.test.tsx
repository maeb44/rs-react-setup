import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { routes } from './routes';
import { afterEach, expect, it, vi } from 'vitest';

const hero = {
  id: 1,
  name: 'Rick Sanchez',
  species: 'Human',
  status: 'Alive',
  origin: { name: 'Earth' },
  location: { name: 'Citadel' },
  episode: ['1'],
  image: '/rick.jpg',
};
function openPage(path: string) {
  vi.stubGlobal(
    'fetch',
    vi.fn((url: string) => {
      const { pathname, searchParams } = new URL(url);
      if (searchParams.get('name') === 'none') return new Response(null, { status: 404 });
      if (searchParams.get('name') === 'fail') return new Response(null, { status: 500 });
      if (pathname.endsWith('/1')) return Response.json(hero);
      return Response.json({ info: { count: 21, pages: 2 }, results: [hero] });
    }),
  );
  const router = createMemoryRouter(routes, { initialEntries: [path] });
  render(<RouterProvider router={router} />);
  return router;
}
afterEach(() => vi.unstubAllGlobals());
it('normalizes the page, paginates and resets on search', async () => {
  const user = userEvent.setup();
  const router = openPage('/');
  await screen.findByText('Page 1 of 2');
  expect(router.state.location.search).toBe('?page=1');
  await user.click(screen.getByText(/Next/u));
  await screen.findByText('Page 2 of 2');
  expect(router.state.location.search).toBe('?page=2');
  await user.type(screen.getByRole('searchbox'), 'Rick{Enter}');
  await screen.findByText('Page 1 of 2');
  expect(router.state.location.search).toBe('?page=1&search=Rick');
  expect(fetch).toHaveBeenCalledWith(expect.stringContaining('name=Rick'), expect.anything());
});
it('opens and closes details without losing a filter', async () => {
  const user = userEvent.setup();
  const router = openPage('/?page=2&search=Rick');
  await user.click(await screen.findByText(hero.name));
  expect(await screen.findByText('Citadel')).toBeVisible();
  expect(router.state.location.pathname).toBe('/character/1');
  await user.click(screen.getByText(/Close/u));
  expect(screen.queryByText('Citadel')).toBeNull();
  expect(router.state.location.search).toBe('?page=2&search=Rick');
});
it('links from 404 to the catalog and about', async () => {
  const user = userEvent.setup();
  openPage('/bad/path');
  await user.click(await screen.findByText('Back to catalog'));
  await screen.findByText(hero.name);
  await user.click(screen.getByText('About'));
  expect(await screen.findByText(/RS School/u)).toBeVisible();
});
it('handles empty searches', async () => {
  openPage('/?page=2&search=none');
  expect(await screen.findByText(/No characters/u)).toBeVisible();
});
it('offers a retry after server errors', async () => {
  openPage('/?page=1&search=fail');
  expect(await screen.findByText('Try again')).toBeVisible();
});
it('rejects invalid IDs', async () => {
  openPage('/character/bad?page=1');
  expect(await screen.findByText('404')).toBeVisible();
});
