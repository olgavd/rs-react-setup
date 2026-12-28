import { test, expect } from '@playwright/test';

const testProduct = {
  id: 1,
  title: 'Test Backpack',
  price: 25,
  description: 'Test product',
  category: 'bags',
  image: 'https://example.com/backpack.jpg',
  rating: { rate: 4.5, count: 10 },
};

test.beforeEach(async ({ page }) => {
  await page.route('**/products', async (route) => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify([testProduct]),
    });
  });

  await page.goto('/');
});

test('app loads and shows the starting heading', async ({ page }) => {
  await expect(page.getByRole('heading', { name: /mini-shop/iu })).toBeVisible();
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
  await expect(cartItem.getByText('$25.00', { exact: true })).toBeVisible();
  await expect(page.getByText('Total: $25.00')).toBeVisible();
});
test('persists the cart across navigation and page reload', async ({ page }) => {
  await page.getByRole('button', { name: 'Add to cart' }).click();

  // Cart should contain one item.
  await expect(page.getByRole('link', { name: 'Cart, 1 items' })).toBeVisible();

  // Navigate to the cart.
  await page.getByRole('link', { name: 'Cart, 1 items' }).click();
  await expect(page.getByText('Test Backpack')).toBeVisible();

  // Navigate back to the catalog.
  await page.getByRole('link', { name: 'Каталог' }).click();
  await expect(page.getByRole('heading', { name: 'Test Backpack' })).toBeVisible();

  // Cart state should survive navigation.
  await expect(page.getByRole('link', { name: 'Cart, 1 items' })).toBeVisible();

  // Reload the catalog page.
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Test Backpack' })).toBeVisible();

  // Cart state should survive reload.
  await expect(page.getByRole('link', { name: 'Cart, 1 items' })).toBeVisible();

  // Open the cart again and verify its contents.
  await page.getByRole('link', { name: 'Cart, 1 items' }).click();
  await expect(page.getByText('Test Backpack')).toBeVisible();
  await expect(page.getByText('Total: $25.00')).toBeVisible();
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
