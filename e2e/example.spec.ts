import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.route('https://rickandmortyapi.com/api/character**', async (route) => {
    const url = new URL(route.request().url());
    const second = url.searchParams.get('page') === '2' || url.pathname.endsWith('/2');
    const hero = {
      id: second ? 2 : 1,
      name: second ? 'Morty Smith' : 'Rick Sanchez',
      species: 'Human',
      status: 'Alive',
      origin: { name: 'Earth' },
      location: { name: 'Citadel' },
      episode: ['1'],
      image: 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg"/>',
    };
    const filtered = url.searchParams.get('name') === 'Rick';
    await route.fulfill({
      json: url.pathname.endsWith('/character')
        ? { info: { count: filtered ? 1 : 21, pages: filtered ? 1 : 2 }, results: [hero] }
        : hero,
    });
  });
});
test('pagination follows browser history', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveURL('/?page=1');
  await page.getByRole('link', { name: /Next/u }).click();
  await expect(page).toHaveURL('/?page=2');
  await expect(page.getByText('Morty Smith')).toBeVisible();
  await page.goBack();
  await expect(page.getByText('Rick Sanchez')).toBeVisible();
});
test('opens, reloads and closes a selected character', async ({ page }) => {
  await page.goto('/?page=2');
  await expect(page.getByRole('complementary')).toHaveCount(0);
  await page.getByText('Morty Smith').click();
  await expect(page).toHaveURL('/character/2?page=2');
  await page.reload();
  await expect(page.getByText('Citadel')).toBeVisible();
  await page.getByRole('link', { name: /Close/u }).click();
  await expect(page).toHaveURL('/?page=2');
  await expect(page.getByText('Citadel')).toHaveCount(0);
});
test('search resets pagination', async ({ page }) => {
  await page.goto('/?page=2');
  await page.getByRole('searchbox').fill('Rick');
  await page.getByRole('button', { name: 'Search' }).click();
  await expect(page).toHaveURL('/?page=1&search=Rick');
  await expect(page.getByText('Page 1 of 1')).toBeVisible();
  await expect(page.getByText('Rick Sanchez')).toBeVisible();
});
test('unknown paths lead back to the catalog', async ({ page }) => {
  await page.goto('/unknown/path');
  await expect(page.getByRole('heading', { name: '404' })).toBeVisible();
  await page.getByText('Back to catalog').click();
  await expect(page.getByText('Rick Sanchez')).toBeVisible();
});
