import type { Page } from '@playwright/test';

export const testProduct = {
  id: 1,
  title: 'Test Backpack',
  price: 25,
  description: 'Test product',
  category: 'bags',
  image: 'https://example.com/backpack.jpg',
  rating: { rate: 4.5, count: 10 },
};

export async function setupTestPage(page: Page) {
  await page.route('**/products', async (route) => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify([testProduct]),
    });
  });

  await page.goto('./');
}
