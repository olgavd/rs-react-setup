import { useCartStore } from '../store/cartStore';
import type { Product } from '../types/product';
import { CartItemQuantity } from './CartItemQuantity';

type CartItemProps = {
  product: Product;
  quantity: number;
};

export function CartItem({ product, quantity }: CartItemProps) {
  const removeItem = useCartStore((state) => state.removeItem);

  return (
    <li className="cart-item">
      <div className="cart-item__image-wrapper">
        <img className="cart-item__image" src={product.image} alt={product.title} />
      </div>

      <div className="cart-item__details">
        <h3 className="cart-item__title">{product.title}</h3>
        <p className="cart-item__price">${product.price.toFixed(2)}</p>
      </div>

      <div className="cart-item__actions">
        <CartItemQuantity productId={product.id} productTitle={product.title} quantity={quantity} />

        <p className="cart-item__subtotal">${(product.price * quantity).toFixed(2)}</p>

        <button
          className="cart-item__remove"
          type="button"
          aria-label={`Remove ${product.title}`}
          onClick={() => removeItem(product.id)}
        >
          Remove
        </button>
      </div>
    </li>
  );
}
