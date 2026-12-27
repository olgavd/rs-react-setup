import { useEffect } from 'react';
import { useProductsStore } from './store/productsStore';
import { ProductList } from './components/ProductList';

export function App() {
  const loadProducts = useProductsStore((state) => state.loadProducts);

  useEffect(() => {
    const controller = new AbortController();

    void loadProducts(controller.signal);

    return () => {
      controller.abort();
    };
  }, [loadProducts]);

  return (
    <main>
      <h1>Mini-shop</h1>
      <ProductList />
    </main>
  );
}
