import { BrowserRouter, Route, Routes } from 'react-router';
import { Navbar } from './components/Navbar';
import { CartPage } from './pages/CartPage';
import { CatalogPage } from './pages/CatalogPage';

export function App() {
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
