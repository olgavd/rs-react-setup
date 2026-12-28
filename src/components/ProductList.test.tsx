import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import { useProductsStore } from '../store/productsStore';
import type { Product } from '../types/product';

const mockProducts: Product[] = [
  {
    id: 1,
    title: 'Fjallraven Backpack',
    price: 109.95,
    description: 'A practical backpack',
    category: "men's clothing",
    image: 'https://example.com/backpack.jpg',
    rating: { rate: 3.9, count: 120 },
  },
  {
    id: 2,
    title: 'Mens Casual Premium Slim Fit T-Shirts',
    price: 22.3,
    description: 'A casual T-shirt',
    category: "men's clothing",
    image: 'https://example.com/tshirt.jpg',
    rating: { rate: 4.1, count: 259 },
  },
];

const { ProductList } = await import('./ProductList');

describe('ProductList', () => {
  beforeEach(() => {
    useProductsStore.setState({
      products: mockProducts,
      status: 'success',
      error: null,
    });
  });

  it('renders all products from the store', () => {
    render(<ProductList />);

    expect(screen.getByText('Fjallraven Backpack')).toBeInTheDocument();
    expect(screen.getByText('Mens Casual Premium Slim Fit T-Shirts')).toBeInTheDocument();
  });

  it('renders an empty message when there are no products', () => {
    useProductsStore.setState({ products: [] });

    render(<ProductList />);

    expect(screen.getByText(/no products available/iu)).toBeInTheDocument();
  });

  it('renders a loading message while products are loading', () => {
    useProductsStore.setState({
      products: [],
      status: 'loading',
    });

    render(<ProductList />);

    expect(screen.getByText(/loading products/iu)).toBeInTheDocument();
  });

  it('renders an error message when product loading fails', () => {
    useProductsStore.setState({
      products: [],
      status: 'error',
      error: 'Network error',
    });

    render(<ProductList />);

    expect(screen.getByText(/network error/iu)).toBeInTheDocument();
  });
});
