import { test, expect } from '@playwright/test';
import { setupTestPage } from './fixtures';

test.beforeEach(async ({ page }) => {
  await setupTestPage(page);
});

test('switches the application theme', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' });
  await page.reload();

  const themeToggle = page.getByRole('button', {
    name: 'Switch to dark theme',
  });

  await expect(themeToggle).toBeVisible();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');

  await themeToggle.click();

  await expect(page.getByRole('button', { name: 'Switch to light theme' })).toBeVisible();

  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
});
