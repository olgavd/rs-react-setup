import { useProductsStore } from '../store/productsStore';
import { ProductCard } from './ProductCard';

export function ProductList() {
  const products = useProductsStore((state) => state.products);
  const status = useProductsStore((state) => state.status);
  const error = useProductsStore((state) => state.error);

  if (status === 'loading') {
    return <p>Loading products...</p>;
  }

  if (status === 'error') {
    return <p role="alert">{error ?? 'Failed to load products.'}</p>;
  }

  if (products.length === 0) {
    return <p>No products available.</p>;
  }

  return (
    <section className="product-grid" aria-label="Product list">
      {products.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </section>
  );
}
