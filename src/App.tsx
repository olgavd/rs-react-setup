import { useEffect } from 'react';
import { useProductsStore } from './store/productsStore';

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
      <h1>Mini-shop — start here</h1>
      <p>
        Open <code>docs/TASK.md</code> for the requirements, then work through them with your AI
        assistant as a coach (see <code>AGENTS.md</code>). Log every decision in{' '}
        <code>CHANGELOG.md</code>.
      </p>
    </main>
  );
}
