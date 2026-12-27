import type { Product } from '../types/product';

type ProductCardProps = {
  product: Product;
};

export function ProductCard({ product }: ProductCardProps) {
  return (
    <article>
      <img src={product.image} alt={product.title} />

      <h2>{product.title}</h2>

      <p>${product.price.toFixed(2)}</p>
    </article>
  );
}
