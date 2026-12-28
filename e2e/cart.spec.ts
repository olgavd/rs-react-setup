import { test, expect } from '@playwright/test';
import { setupTestPage } from './fixtures';

test.beforeEach(async ({ page }) => {
  await setupTestPage(page);
});

test('adds a product to the cart', async ({ page }) => {
  await expect(page.getByRole('heading', { name: 'Test Backpack' })).toBeVisible();

  await page.getByRole('button', { name: 'Add to cart' }).click();

  await expect(page.getByRole('link', { name: 'Cart, 1 items' })).toBeVisible();

  await page.getByRole('link', { name: 'Cart, 1 items' }).click();

  await expect(page.getByRole('heading', { name: 'Shopping cart' })).toBeVisible();
  await expect(page.getByText('Test Backpack')).toBeVisible();
  await expect(page.getByText('Total: $25.00')).toBeVisible();
});

test('changes the product quantity in the cart', async ({ page }) => {
  await page.getByRole('button', { name: 'Add to cart' }).click();

  await page.getByRole('link', { name: 'Cart, 1 items' }).click();

  const cartItem = page.getByRole('listitem');

  await expect(cartItem.getByText('1', { exact: true })).toBeVisible();

  await page.getByRole('button', { name: 'Increase Test Backpack quantity' }).click();

  await expect(cartItem.getByText('2', { exact: true })).toBeVisible();
  await expect(cartItem.getByText('$50.00', { exact: true })).toBeVisible();
  await expect(page.getByText('Total: $50.00')).toBeVisible();

  await page.getByRole('button', { name: 'Decrease Test Backpack quantity' }).click();

  await expect(cartItem.getByText('1', { exact: true })).toBeVisible();
  await expect(cartItem.locator('.cart-item__subtotal')).toHaveText('$25.00');
  await expect(page.getByText('Total: $25.00')).toBeVisible();
});

test('persists the cart across navigation and page reload', async ({ page }) => {
  await page.getByRole('button', { name: 'Add to cart' }).click();

  await page.getByRole('link', { name: /cart/iu }).click();

  await expect(page.getByRole('heading', { name: 'Test Backpack' })).toBeVisible();

  await page.getByRole('link', { name: 'Catalog' }).click();

  await expect(page.getByRole('heading', { name: 'Test Backpack' })).toBeVisible();

  await page.reload();

  await expect(page.getByRole('heading', { name: 'Test Backpack' })).toBeVisible();
});
