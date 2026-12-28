import { useCartStore } from '../store/cartStore';

type CartItemQuantityProps = {
  productId: number;
  productTitle: string;
  quantity: number;
};

export function CartItemQuantity({ productId, productTitle, quantity }: CartItemQuantityProps) {
  const updateQuantity = useCartStore((state) => state.updateQuantity);

  return (
    <div className="cart-item__quantity">
      <button
        type="button"
        aria-label={`Decrease ${productTitle} quantity`}
        disabled={quantity <= 1}
        onClick={() => updateQuantity(productId, quantity - 1)}
      >
        -
      </button>

      <span>{quantity}</span>

      <button
        type="button"
        aria-label={`Increase ${productTitle} quantity`}
        onClick={() => updateQuantity(productId, quantity + 1)}
      >
        +
      </button>
    </div>
  );
}
