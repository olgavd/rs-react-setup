import type { Product } from '../types/product';
import { useCartStore } from '../store/cartStore';

type ProductCardProps = {
  product: Product;
};

export function ProductCard({ product }: ProductCardProps) {
  const addItem = useCartStore((state) => state.addItem);

  return (
    <article className="product-card">
      <div className="product-card__image-wrapper">
        <img className="product-card__image" src={product.image} alt={product.title} />
      </div>

      <div className="product-card__content">
        <h2 className="product-card__title">{product.title}</h2>

        <p className="product-card__price">${product.price.toFixed(2)}</p>

        <button className="product-card__button" type="button" onClick={() => addItem(product.id)}>
          Add to cart
        </button>
      </div>
    </article>
  );
}
