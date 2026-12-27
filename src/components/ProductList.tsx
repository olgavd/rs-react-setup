import { useProductsStore } from '../store/productsStore';
import { ProductCard } from './ProductCard';

export function ProductList() {
  const products = useProductsStore((state) => state.products);

  if (products.length === 0) {
    return <p>No products available.</p>;
  }

  return (
    <section aria-label="Product list">
      {products.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </section>
  );
}
