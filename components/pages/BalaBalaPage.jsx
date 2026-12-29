import Image from "next/image";
import styles from "./BalaBalaPage.module.css";

export default function BalaBalaPage() {
  return (
    <section className={styles.page} aria-labelledby="bala-title">
      <header className={styles.header}>
        <div className={styles.brand}>
          <svg width="44" height="34" viewBox="0 0 44 34" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round">
            <path d="M6 20Q10 38 22 30Q34 38 38 20ZM13 13q-4-4 0-9m9 9q-4-4 0-9m9 9q-4-4 0-9" />
          </svg>
          bala-bala
        </div>
      </header>

      <div className={styles.scene}>
        <svg className={styles.title} viewBox="0 0 1000 240" aria-hidden="true">
          <text x="495" y="222" textAnchor="middle" textLength="995" lengthAdjust="spacingAndGlyphs">CRUNCH!</text>
        </svg>
        <div className={styles.shadow} />
        <Image
          src="/bala-bala.png"
          alt="Golden bala-bala with crisp edges, carrots and scallions"
          width={1254}
          height={1254}
          className={styles.product}
          preload
        />
      </div>

      <footer className={styles.footer} lang="su">
        <div>
          <h1 id="bala-title">Sayur gé bisa kriuk!</h1>
          <p>Ieu téh bala-bala, goréngan sayur has Jawa Barat nu konéng kaemasan tur renyah.</p>
        </div>
      </footer>
    </section>
  );
}
