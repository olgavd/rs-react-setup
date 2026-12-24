import { expect, test, type Page } from '@playwright/test';
import { CatalogPage } from './pages/CatalogPage';

const MOCK_CHARACTERS = {
  1: {
    id: 1,
    name: 'Rick Sanchez',
    status: 'Alive',
    species: 'Human',
    type: '',
    gender: 'Male',
    origin: { name: 'Earth (C-137)', url: '' },
    location: { name: 'Citadel of Ricks', url: '' },
    image: '',
    episode: [],
    url: '',
    created: '2017-11-04T18:48:46.250Z',
  },
  2: {
    id: 2,
    name: 'Morty Smith',
    status: 'Alive',
    species: 'Human',
    type: '',
    gender: 'Male',
    origin: { name: 'unknown', url: '' },
    location: { name: 'Citadel of Ricks', url: '' },
    image: '',
    episode: [],
    url: '',
    created: '2017-11-04T18:50:21.651Z',
  },
};

async function mockRickAndMortyApi(page: Page) {
  await page.route('**/api/character*', async (route) => {
    const url = new URL(route.request().url());

    if (url.pathname.endsWith('/character/1')) {
      await route.fulfill({ json: MOCK_CHARACTERS[1] });
      return;
    }

    const currentPage = url.searchParams.get('page') ?? '1';
    const nameFilter = url.searchParams.get('name');
    const item = nameFilter ? MOCK_CHARACTERS[2] : MOCK_CHARACTERS[currentPage === '2' ? 2 : 1];

    await route.fulfill({
      json: {
        info: { count: 40, pages: 2, next: 'page2', prev: null },
        results: [item],
      },
    });
  });
}

test.describe('Character Catalog E2E Flows', () => {
  test.beforeEach(async ({ page }) => {
    await mockRickAndMortyApi(page);
  });

  test('navigates between pages and syncs page parameter in URL', async ({ page }) => {
    const catalog = new CatalogPage(page);
    await catalog.goto('/');

    await expect(page).toHaveURL(/\/characters\?page=1$/u);
    await expect(page.getByText('Rick Sanchez')).toBeVisible();

    await catalog.nextButton.click();
    await expect(page).toHaveURL(/\/characters\?page=2$/u);
    await expect(page.getByText('Morty Smith')).toBeVisible();
  });

  test('opens and closes master-detail view while preserving query params', async ({ page }) => {
    const catalog = new CatalogPage(page);
    await catalog.goto('/characters?page=1');

    await catalog.openCharacterByName('Rick Sanchez');
    await expect(page).toHaveURL(/\/characters\/1\?page=1$/u);
    await expect(catalog.detailsPanel.getByText('Citadel of Ricks')).toBeVisible();

    await catalog.closeDetails();
    await expect(page).toHaveURL(/\/characters\?page=1$/u);
  });

  test('filters characters via search and resets page to 1', async ({ page }) => {
    const catalog = new CatalogPage(page);
    await catalog.goto('/characters?page=2');

    await catalog.search('Morty');
    await expect(page).toHaveURL(/\/characters\?page=1&search=Morty$/u);
    await expect(page.getByText('Morty Smith')).toBeVisible();
  });

  test('displays 404 page on unknown routes and navigates back to catalog', async ({ page }) => {
    const catalog = new CatalogPage(page);
    await catalog.goto('/non-existent-route');

    await expect(page.getByRole('heading', { name: '404' })).toBeVisible();
    await page.getByRole('link', { name: 'Back to Character Catalog' }).click();
    await expect(page).toHaveURL(/\/characters\?page=1$/u);
  });
});
