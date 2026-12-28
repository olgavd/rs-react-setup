import { CatalogPage } from './CatalogPage';
import { useProductsStore } from '../store/productsStore';
import type { Product } from '../types/product';
import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';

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
  });
});

describe('CatalogPage rendering', () => {
  it('renders the page heading', () => {
    render(<CatalogPage />);

    expect(screen.getByRole('heading', { name: 'Mini-shop' })).toBeInTheDocument();
  });

  it('renders loaded products', () => {
    useProductsStore.setState({
      products: [mockProduct],
      status: 'success',
    });

    render(<CatalogPage />);

    expect(screen.getByRole('heading', { name: 'Test Product' })).toBeInTheDocument();
  });
});
