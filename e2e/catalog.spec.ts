import { test, expect } from '@playwright/test';
import { setupTestPage } from './fixtures';

test.beforeEach(async ({ page }) => {
  await setupTestPage(page);
});

test('app loads and shows the starting heading', async ({ page }) => {
  await expect(page.getByRole('heading', { name: /mini-shop/iu })).toBeVisible();
});
