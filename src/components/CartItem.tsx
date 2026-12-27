import { useCartStore } from '../store/cartStore';
import type { Product } from '../types/product';

type CartItemProps = {
  product: Product;
  quantity: number;
};

export function CartItem({ product, quantity }: CartItemProps) {
  const updateQuantity = useCartStore((state) => state.updateQuantity);
  const removeItem = useCartStore((state) => state.removeItem);

  return (
    <li>
      <h3>{product.title}</h3>

      <button
        type="button"
        aria-label={`Decrease ${product.title} quantity`}
        disabled={quantity <= 1}
        onClick={() => updateQuantity(product.id, quantity - 1)}
      >
        -
      </button>

      <span>{quantity}</span>

      <button
        type="button"
        aria-label={`Increase ${product.title} quantity`}
        onClick={() => updateQuantity(product.id, quantity + 1)}
      >
        +
      </button>

      <p>${(product.price * quantity).toFixed(2)}</p>

      <button
        type="button"
        aria-label={`Remove ${product.title}`}
        onClick={() => removeItem(product.id)}
      >
        Remove
      </button>
    </li>
  );
}
