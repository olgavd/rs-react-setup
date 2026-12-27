import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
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

function setupCart(quantity = 1) {
  resetStores();
  useCartStore.setState({
    items: [{ productId: 1, quantity }],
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

    expect(screen.getByText('Total: $120.00')).toBeInTheDocument();
  });
});

describe('Cart quantity controls', () => {
  beforeEach(() => setupCart());

  it('increases product quantity when the button is clicked', async () => {
    const user = userEvent.setup();

    render(<Cart />);

    await user.click(
      screen.getByRole('button', {
        name: /increase backpack quantity/iu,
      }),
    );

    expect(screen.getByText('2')).toBeInTheDocument();
  });

  it('decreases product quantity when the button is clicked', async () => {
    const user = userEvent.setup();
    setupCart(2);

    render(<Cart />);

    await user.click(
      screen.getByRole('button', {
        name: /decrease backpack quantity/iu,
      }),
    );

    expect(screen.getByText('1')).toBeInTheDocument();
  });

  it('disables decrease button when quantity is one', () => {
    render(<Cart />);

    expect(
      screen.getByRole('button', {
        name: /decrease backpack quantity/iu,
      }),
    ).toBeDisabled();
  });
});

describe('Cart removal and total', () => {
  beforeEach(() => setupCart());

  it('shows the remove button', () => {
    render(<Cart />);

    expect(screen.getByRole('button', { name: /remove backpack/iu })).toBeInTheDocument();
  });

  it('removes product from cart when the button is clicked', async () => {
    const user = userEvent.setup();

    render(<Cart />);

    await user.click(
      screen.getByRole('button', {
        name: /remove backpack/iu,
      }),
    );

    expect(screen.getByText(/cart is empty/iu)).toBeInTheDocument();
    expect(
      screen.queryByRole('button', {
        name: /remove backpack/iu,
      }),
    ).not.toBeInTheDocument();
  });

  it('updates total price when product quantity changes', async () => {
    const user = userEvent.setup();

    render(<Cart />);

    await user.click(
      screen.getByRole('button', {
        name: /increase backpack quantity/iu,
      }),
    );

    expect(screen.getByText('Total: $100.00')).toBeInTheDocument();
  });
});
