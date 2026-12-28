import { fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from './App';
import { ThemeProvider } from './context/ThemeProvider';

vi.mock('./pages/CatalogPage', () => ({
  CatalogPage: () => <h1>Catalog page</h1>,
}));

vi.mock('./pages/CartPage', () => ({
  CartPage: () => <h1>Cart page</h1>,
}));

function renderApp() {
  return render(
    <ThemeProvider>
      <App />
    </ThemeProvider>,
  );
}

describe('App', () => {
  beforeEach(() => {
    vi.stubGlobal('matchMedia', vi.fn().mockReturnValue({ matches: false }));
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('renders the main navigation', () => {
    renderApp();

    expect(screen.getByRole('navigation', { name: 'Main navigation' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Catalog' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Cart, 0 items' })).toBeInTheDocument();
  });

  it('renders the catalog page by default', () => {
    renderApp();

    expect(screen.getByRole('heading', { name: 'Catalog page' })).toBeInTheDocument();
  });

  it('navigates to the cart page', () => {
    renderApp();

    fireEvent.click(screen.getByRole('link', { name: 'Cart, 0 items' }));

    expect(screen.getByRole('heading', { name: 'Cart page' })).toBeInTheDocument();
  });

  it('navigates back to the catalog page', () => {
    renderApp();

    fireEvent.click(screen.getByRole('link', { name: 'Cart, 0 items' }));
    fireEvent.click(screen.getByRole('link', { name: 'Catalog' }));

    expect(screen.getByRole('heading', { name: 'Catalog page' })).toBeInTheDocument();
  });

  it('toggles the theme', () => {
    renderApp();

    fireEvent.click(screen.getByRole('button', { name: 'Switch to dark theme' }));

    expect(screen.getByRole('button', { name: 'Switch to light theme' })).toBeInTheDocument();
  });
});
