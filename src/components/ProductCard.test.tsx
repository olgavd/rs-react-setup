import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import type { Product } from '../types/product';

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

describe('ProductCard', () => {
  it('renders the product title', async () => {
    const { ProductCard } = await import('./ProductCard');

    render(<ProductCard product={mockProduct} />);

    expect(screen.getByRole('heading', { name: 'Fjallraven Backpack' })).toBeInTheDocument();
  });

  it('renders the product image with its title as alt text', async () => {
    const { ProductCard } = await import('./ProductCard');

    render(<ProductCard product={mockProduct} />);

    expect(screen.getByRole('img', { name: 'Fjallraven Backpack' })).toHaveAttribute(
      'src',
      'https://example.com/backpack.jpg',
    );
  });

  it('renders the product price', async () => {
    const { ProductCard } = await import('./ProductCard');

    render(<ProductCard product={mockProduct} />);

    expect(screen.getByText('$109.95')).toBeInTheDocument();
  });
});
