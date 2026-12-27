import { beforeEach, describe, expect, it } from 'vitest';
import { useCartStore } from './cartStore';

function resetCartStore() {
  useCartStore.setState({ items: [] });
}

describe('cartStore - adding products', () => {
  beforeEach(resetCartStore);

  it('starts with an empty cart', () => {
    expect(useCartStore.getState().items).toEqual([]);
  });

  it('adds a product to the cart', () => {
    useCartStore.getState().addItem(1);

    expect(useCartStore.getState().items).toEqual([{ productId: 1, quantity: 1 }]);
  });

  it('increases quantity when adding an existing product', () => {
    useCartStore.getState().addItem(1);
    useCartStore.getState().addItem(1);

    expect(useCartStore.getState().items).toEqual([{ productId: 1, quantity: 2 }]);
  });

  it('adds different products as separate cart items', () => {
    useCartStore.getState().addItem(1);
    useCartStore.getState().addItem(2);

    expect(useCartStore.getState().items).toEqual([
      { productId: 1, quantity: 1 },
      { productId: 2, quantity: 1 },
    ]);
  });
});

describe('cartStore - updating products', () => {
  beforeEach(resetCartStore);

  it('removes a product from the cart', () => {
    useCartStore.getState().addItem(1);
    useCartStore.getState().addItem(2);

    useCartStore.getState().removeItem(1);

    expect(useCartStore.getState().items).toEqual([{ productId: 2, quantity: 1 }]);
  });

  it('updates product quantity', () => {
    useCartStore.getState().addItem(1);

    useCartStore.getState().updateQuantity(1, 3);

    expect(useCartStore.getState().items).toEqual([{ productId: 1, quantity: 3 }]);
  });

  it('clears the cart', () => {
    useCartStore.getState().addItem(1);
    useCartStore.getState().addItem(2);

    useCartStore.getState().clearCart();

    expect(useCartStore.getState().items).toEqual([]);
  });
});
