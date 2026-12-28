import { beforeEach, describe, expect, it } from 'vitest';
import { useCartStore } from './cartStore';
import { selectCartItemCount, selectCartUniqueItemCount, selectCartTotal } from './cartSelectors';

function resetCartStore() {
  useCartStore.setState({ items: [] });
}

describe('cart selectors - item counts', () => {
  beforeEach(resetCartStore);

  it('returns zero for an empty cart', () => {
    const state = useCartStore.getState();

    expect(selectCartItemCount(state)).toBe(0);
    expect(selectCartUniqueItemCount(state)).toBe(0);
    expect(selectCartTotal([], [])).toBe(0);
  });

  it('calculates the total quantity of products', () => {
    useCartStore.setState({
      items: [
        { productId: 1, quantity: 2 },
        { productId: 2, quantity: 3 },
      ],
    });

    expect(selectCartItemCount(useCartStore.getState())).toBe(5);
  });

  it('counts unique products', () => {
    useCartStore.setState({
      items: [
        { productId: 1, quantity: 2 },
        { productId: 2, quantity: 3 },
      ],
    });

    expect(selectCartUniqueItemCount(useCartStore.getState())).toBe(2);
  });
});

describe('cart selectors - total price', () => {
  beforeEach(resetCartStore);

  it('calculates the total price of cart items', () => {
    useCartStore.setState({
      items: [
        { productId: 1, quantity: 2 },
        { productId: 2, quantity: 3 },
      ],
    });

    const products = [
      { id: 1, price: 10 },
      { id: 2, price: 15 },
    ];

    expect(selectCartTotal(useCartStore.getState().items, products)).toBe(65);
  });
});
