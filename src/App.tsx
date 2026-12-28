import { BrowserRouter, Route, Routes } from 'react-router';
import { Navbar } from './components/Navbar';
import { CartPage } from './pages/CartPage';
import { CatalogPage } from './pages/CatalogPage';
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
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <Navbar />
      <Routes>
        <Route path="/" element={<CatalogPage />} />
        <Route path="/cart" element={<CartPage />} />
      </Routes>
    </BrowserRouter>
  );
}
