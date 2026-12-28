import { render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { CatalogPage } from './CatalogPage';
import { useProductsStore } from '../store/productsStore';
import type { Product } from '../types/product';

const originalLoadProducts = useProductsStore.getState().loadProducts;

const mockProduct: Product = {
  id: 1,
  title: 'Fjallraven Backpack',
  price: 109.95,
  description: 'A practical backpack',
  category: "men's clothing",
  image: 'https://example.com/backpack.jpg',
  rating: {
    rate: 3.9,
    count: 120,
  },
};

function resetProductsStore() {
  useProductsStore.setState({
    products: [],
    status: 'idle',
    error: null,
    loadProducts: originalLoadProducts,
  });
}

function verifyRequestCancellation() {
  let requestSignal: AbortSignal | undefined;

  const loadProducts = vi.fn((signal?: AbortSignal) => {
    requestSignal = signal;
    return Promise.resolve();
  });

  useProductsStore.setState({ loadProducts });

  const { unmount } = render(<CatalogPage />);

  expect(requestSignal).toBeInstanceOf(AbortSignal);

  unmount();

  expect(requestSignal?.aborted).toBe(true);
}

describe('CatalogPage', () => {
  beforeEach(() => {
    resetProductsStore();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('renders the starting heading', () => {
    render(<CatalogPage />);

    expect(screen.getByRole('heading', { name: /mini-shop/iu })).toBeInTheDocument();
  });

  it('loads products when mounted', () => {
    const loadProducts = vi.fn();

    useProductsStore.setState({ loadProducts });

    render(<CatalogPage />);

    expect(loadProducts).toHaveBeenCalledTimes(1);
  });

  it('aborts the products request when unmounted', () => {
    verifyRequestCancellation();
  });

  it('renders the product list', () => {
    useProductsStore.setState({
      products: [mockProduct],
      loadProducts: vi.fn(),
    });

    render(<CatalogPage />);

    expect(screen.getByRole('heading', { name: 'Fjallraven Backpack' })).toBeInTheDocument();
  });
});
