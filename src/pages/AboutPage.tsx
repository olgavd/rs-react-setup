import styles from './AboutPage.module.css';

export function AboutPage() {
  return (
    <section className={styles.section}>
      <h1 className={styles.title}>About the Project</h1>
      <p>
        This Single Page Application (SPA) was built as part of the React curriculum to practice
        URL-driven state management, nested routing with <code>Outlet</code>, and end-to-end testing
        with Playwright.
      </p>
      <p>
        <strong>Author: </strong>
        <a
          href="https://github.com/olgavd"
          target="_blank"
          rel="noopener noreferrer"
          className={styles.link}
        >
          olgavd
        </a>
      </p>
      <p>
        Learn more about the program at{' '}
        <a
          href="https://rs.school/courses/reactjs"
          target="_blank"
          rel="noopener noreferrer"
          className={styles.link}
        >
          RS School React Course
        </a>
        .
      </p>
    </section>
  );
}
