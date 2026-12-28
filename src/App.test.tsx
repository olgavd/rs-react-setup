import { fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from './App';
import { ThemeProvider } from './context/ThemeProvider';
import { useProductsStore } from './store/productsStore';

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

const originalLoadProducts = useProductsStore.getState().loadProducts;

beforeEach(() => {
  vi.stubGlobal('matchMedia', vi.fn().mockReturnValue({ matches: false }));
  useProductsStore.setState({
    products: [],
    status: 'idle',
    error: null,
    requestId: 0,
    activeSignal: undefined,
    loadProducts: originalLoadProducts,
  });
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('App navigation and theme', () => {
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

describe('App product loading', () => {
  it('loads products when the app mounts', () => {
    const loadProducts = vi.fn(() => Promise.resolve());
    useProductsStore.setState({ loadProducts });

    renderApp();

    expect(loadProducts).toHaveBeenCalledOnce();
    expect(loadProducts).toHaveBeenCalledWith(expect.any(AbortSignal));
  });

  it('aborts the request when the app unmounts', () => {
    let receivedSignal: AbortSignal | undefined;

    const loadProducts = vi.fn((signal?: AbortSignal) => {
      receivedSignal = signal;
      return Promise.resolve();
    });

    useProductsStore.setState({ loadProducts });

    const { unmount } = renderApp();
    unmount();

    expect(receivedSignal?.aborted).toBe(true);
  });
});
