import { render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from './App';
import { useProductsStore } from './store/productsStore';

const originalLoadProducts = useProductsStore.getState().loadProducts;

describe('App', () => {
  beforeEach(() => {
    useProductsStore.setState({
      products: [],
      status: 'idle',
      error: null,
      loadProducts: originalLoadProducts,
    });
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('renders the starting heading', () => {
    render(<App />);

    expect(screen.getByRole('heading', { name: /mini-shop/iu })).toBeInTheDocument();
  });

  it('loads products when mounted', () => {
    const loadProducts = vi.fn();

    useProductsStore.setState({ loadProducts });

    render(<App />);

    expect(loadProducts).toHaveBeenCalledTimes(1);
  });

  it('aborts the products request when unmounted', () => {
    let requestSignal: AbortSignal | undefined;

    const loadProducts = vi.fn((signal?: AbortSignal) => {
      requestSignal = signal;
      return Promise.resolve();
    });

    useProductsStore.setState({ loadProducts });

    const { unmount } = render(<App />);

    expect(requestSignal).toBeInstanceOf(AbortSignal);

    unmount();

    expect(requestSignal?.aborted).toBe(true);
  });
});
