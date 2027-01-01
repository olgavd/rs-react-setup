import { Link } from 'react-router';
import styles from './NotFoundPage.module.css';

export function NotFoundPage() {
  return (
    <section className={styles.container}>
      <h1 className={styles.code}>404</h1>
      <p className={styles.message}>Oops! The page you are looking for does not exist.</p>
      <Link to="/characters?page=1" className={styles.backLink}>
        Back to Character Catalog
      </Link>
    </section>
  );
}
