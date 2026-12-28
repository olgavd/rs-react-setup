import type { Product } from '../types/product';
import type { useCartStore } from './cartStore';

type CartState = ReturnType<typeof useCartStore.getState>;

export function selectCartItemCount(state: CartState): number {
  return state.items.reduce((total, item) => total + item.quantity, 0);
}

export function selectCartUniqueItemCount(state: CartState): number {
  return state.items.length;
}

export function selectCartTotal(
  items: { productId: number; quantity: number }[],
  products: Pick<Product, 'id' | 'price'>[],
): number {
  return items.reduce((total, item) => {
    const product = products.find(({ id }) => id === item.productId);

    return total + (product ? product.price * item.quantity : 0);
  }, 0);
}
