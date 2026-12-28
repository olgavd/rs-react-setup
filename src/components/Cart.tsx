import { CartItem } from './CartItem';
import { useCartStore } from '../store/cartStore';
import { selectCartTotal } from '../store/cartSelectors';
import { useProductsStore } from '../store/productsStore';

export function Cart() {
  const items = useCartStore((state) => state.items);
  const products = useProductsStore((state) => state.products);
  const total = selectCartTotal(items, products);

  return (
    <section className="cart" aria-label="Shopping cart">
      <h2>Shopping cart</h2>

      {items.length === 0 ? (
        <p>Your cart is empty</p>
      ) : (
        <>
          <ul>
            {items.map((item) => {
              const product = products.find(({ id }) => id === item.productId);

              return product ? (
                <CartItem key={item.productId} product={product} quantity={item.quantity} />
              ) : null;
            })}
          </ul>

          <p>Total: ${total.toFixed(2)}</p>
        </>
      )}
    </section>
  );
}
