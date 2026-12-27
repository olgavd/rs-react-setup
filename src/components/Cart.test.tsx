import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import { Cart } from './Cart';
import { useCartStore } from '../store/cartStore';
import { useProductsStore } from '../store/productsStore';
import type { Product } from '../types/product';

const mockProducts: Product[] = [
  {
    id: 1,
    title: 'Backpack',
    price: 50,
    description: 'A practical backpack',
    category: "men's clothing",
    image: 'backpack.jpg',
    rating: { rate: 4.5, count: 120 },
  },
  {
    id: 2,
    title: 'T-shirt',
    price: 20,
    description: 'A comfortable T-shirt',
    category: "men's clothing",
    image: 'tshirt.jpg',
    rating: { rate: 4.2, count: 80 },
  },
];

function resetStores() {
  useCartStore.setState({ items: [] });
  useProductsStore.setState({
    products: mockProducts,
    status: 'success',
    error: null,
  });
}

describe('Cart empty state', () => {
  beforeEach(resetStores);

  it('shows an empty cart message', () => {
    render(<Cart />);

    expect(screen.getByText(/cart is empty/iu)).toBeInTheDocument();
  });
});

describe('Cart contents', () => {
  beforeEach(resetStores);

  it('displays products added to the cart', () => {
    useCartStore.setState({
      items: [{ productId: 1, quantity: 2 }],
    });

    render(<Cart />);

    expect(screen.getByText('Backpack')).toBeInTheDocument();
    expect(screen.getByText('2')).toBeInTheDocument();
  });

  it('displays the total cart price', () => {
    useCartStore.setState({
      items: [
        { productId: 1, quantity: 2 },
        { productId: 2, quantity: 1 },
      ],
    });

    render(<Cart />);

    expect(screen.getByText(/120\.00/u)).toBeInTheDocument();
  });
});

describe('Cart controls', () => {
  beforeEach(() => {
    resetStores();
    useCartStore.setState({
      items: [{ productId: 1, quantity: 1 }],
    });
  });

  it('shows the increase quantity button', () => {
    render(<Cart />);

    expect(
      screen.getByRole('button', {
        name: /increase backpack quantity/iu,
      }),
    ).toBeInTheDocument();
  });

  it('shows the remove button', () => {
    render(<Cart />);

    expect(screen.getByRole('button', { name: /remove backpack/iu })).toBeInTheDocument();
  });
});
