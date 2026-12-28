import { Link } from 'react-router';
import { ThemeToggle } from './ThemeToggle';
import { selectCartItemCount } from '../store/cartSelectors';
import { useCartStore } from '../store/cartStore';

export function Navbar() {
  const itemCount = useCartStore(selectCartItemCount);

  return (
    <header className="navbar">
      <nav className="container navbar__content" aria-label="Main navigation">
        <Link className="navbar__catalog" to="./">
          Catalog
        </Link>

        <div className="navbar__actions">
          <Link className="navbar__cart" to="/cart" aria-label={`Cart, ${itemCount} items`}>
            <svg
              className="navbar__cart-icon"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M3 3h2l2.4 12.5a2 2 0 0 0 2 1.5h8.8a2 2 0 0 0 2-1.6L22 7H6" />
              <circle cx="10" cy="20" r="1" />
              <circle cx="18" cy="20" r="1" />
            </svg>
            {itemCount > 0 && <span className="navbar__badge">{itemCount}</span>}
          </Link>

          <ThemeToggle />
        </div>
      </nav>
    </header>
  );
}
