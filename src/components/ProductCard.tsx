import type { Product } from '../types/product';
import { useCartStore } from '../store/cartStore';

type ProductCardProps = {
  product: Product;
};

export function ProductCard({ product }: ProductCardProps) {
  const addItem = useCartStore((state) => state.addItem);

  return (
    <article>
      <img src={product.image} alt={product.title} />

      <h2>{product.title}</h2>

      <p>${product.price.toFixed(2)}</p>

      <button type="button" onClick={() => addItem(product.id)}>
        Add to cart
      </button>
    </article>
  );
}
