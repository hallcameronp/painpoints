import styles from './Nav.module.css';

export default function Nav() {
  return (
    <nav className={styles.nav}>
      <span className={styles.name}>Cameron Hall</span>
      <div className={styles.links}>
        <a href="/">Work</a>
        <a href="/about">About</a>
        <a href="mailto:camtron3000@gmail.com">Contact</a>
      </div>
    </nav>
  );
}
