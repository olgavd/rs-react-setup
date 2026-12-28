import { render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { CatalogPage } from './CatalogPage';
import { useProductsStore } from '../store/productsStore';
import type { Product } from '../types/product';

const originalLoadProducts = useProductsStore.getState().loadProducts;

const mockProduct: Product = {
  id: 1,
  title: 'Test Product',
  price: 29.99,
  description: 'Test description',
  category: 'electronics',
  image: 'https://example.com/product.jpg',
  rating: {
    rate: 4.5,
    count: 10,
  },
};

beforeEach(() => {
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
  vi.restoreAllMocks();
});

describe('CatalogPage rendering', () => {
  it('renders the page heading', () => {
    render(<CatalogPage />);

    expect(screen.getByRole('heading', { name: 'Mini-shop' })).toBeInTheDocument();
  });

  it('renders loaded products', async () => {
    const loadProducts = vi.fn(() => {
      useProductsStore.setState({
        products: [mockProduct],
        status: 'success',
      });

      return Promise.resolve();
    });

    useProductsStore.setState({ loadProducts });

    render(<CatalogPage />);

    expect(await screen.findByRole('heading', { name: 'Test Product' })).toBeInTheDocument();
  });
});

describe('CatalogPage data loading', () => {
  it('loads products when the page mounts', async () => {
    const loadProducts = vi.fn(() => Promise.resolve());

    useProductsStore.setState({ loadProducts });

    render(<CatalogPage />);

    await waitFor(() => {
      expect(loadProducts).toHaveBeenCalledOnce();
      expect(loadProducts).toHaveBeenCalledWith(expect.any(AbortSignal));
    });
  });

  it('aborts the request when the page unmounts', async () => {
    let receivedSignal: AbortSignal | undefined;

    const loadProducts = vi.fn((signal?: AbortSignal) => {
      receivedSignal = signal;
      return Promise.resolve();
    });

    useProductsStore.setState({ loadProducts });

    const { unmount } = render(<CatalogPage />);

    await waitFor(() => {
      expect(receivedSignal).toBeDefined();
    });

    unmount();

    expect(receivedSignal?.aborted).toBe(true);
  });
});
