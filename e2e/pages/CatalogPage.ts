import { expect, type Locator, type Page } from '@playwright/test';

export class CatalogPage {
  readonly page: Page;
  readonly searchInput: Locator;
  readonly searchButton: Locator;
  readonly nextButton: Locator;
  readonly previousButton: Locator;
  readonly closeDetailsButton: Locator;
  readonly detailsPanel: Locator;

  constructor(page: Page) {
    this.page = page;
    this.searchInput = page.getByRole('searchbox', { name: 'Search characters' });
    this.searchButton = page.getByRole('button', { name: 'Search' });
    this.nextButton = page.getByRole('button', { name: 'Next' });
    this.previousButton = page.getByRole('button', { name: 'Previous' });
    this.closeDetailsButton = page.getByRole('button', { name: 'Close' });
    this.detailsPanel = page.getByRole('complementary', { name: 'Character details' });
  }

  async goto(path = '') {
    await this.page.goto(path.replace(/^\/+/u, ''));
  }

  async search(query: string) {
    await this.searchInput.fill(query);
    await this.searchButton.click();
  }

  async openCharacterByName(name: string) {
    await this.page.getByRole('link', { name: new RegExp(name, 'iu') }).click();
  }

  async closeDetails() {
    await this.closeDetailsButton.click();
    await expect(this.detailsPanel).toBeHidden();
  }
}
