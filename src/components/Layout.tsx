import { Link, NavLink, Outlet } from 'react-router';
import styles from './Layout.module.css';

export function Layout() {
  const getLinkClassName = ({ isActive }: { isActive: boolean }): string =>
    isActive ? `${styles.link} ${styles.activeLink}` : styles.link;

  return (
    <div className={styles.wrapper}>
      <header className={styles.header}>
        <Link to="/characters?page=1" className={styles.brand}>
          Rick &amp; Morty Catalog
        </Link>
        <nav aria-label="Main navigation" className={styles.nav}>
          <NavLink to="/characters?page=1" className={getLinkClassName}>
            Catalog
          </NavLink>
          <NavLink to="/about" className={getLinkClassName}>
            About
          </NavLink>
        </nav>
      </header>

      <main className={styles.main}>
        <Outlet />
      </main>
    </div>
  );
}
