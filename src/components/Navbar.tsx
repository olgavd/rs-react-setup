import { Link } from 'react-router';
import { ThemeToggle } from './ThemeToggle';
import { selectCartItemCount } from '../store/cartSelectors';
import { useCartStore } from '../store/cartStore';

export function Navbar() {
  const itemCount = useCartStore(selectCartItemCount);

  return (
    <nav aria-label="Main navigation">
      <Link to="/">Каталог</Link>

      <Link to="/cart" aria-label={`Cart, ${itemCount} items`}>
        🛒 Корзина
        {itemCount > 0 && <span>{itemCount}</span>}
      </Link>

      <ThemeToggle />
    </nav>
  );
}
