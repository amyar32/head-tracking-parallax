import Image from "next/image";
import styles from "./RonaldoPage.module.css";

function Confetti() {
  // Fixed positions keep the server and browser renders identical.
  return (
    <div className={styles.confetti} aria-hidden="true">
      {Array.from({ length: 86 }, (_, i) => (
        <i key={i} style={{
          left: (i * 37.7) % 100 + "%",
          top: (i * i * 1.73 + i * 11) % 100 + "%",
          rotate: (i * 137) % 360 + "deg",
          animationDelay: -i * 0.34 + "s",
        }} />
      ))}
    </div>
  );
}

export default function RonaldoPage() {
  return (
    <section className={styles.page} aria-labelledby="ronaldo-title">
      <div className={styles.stadium}>
        <Image
          src="/stadium.png"
          alt=""
          fill
          sizes="100vw"
        />
      </div>
      <div className={styles.spotlight} aria-hidden="true" />
      <div className={styles.lights} aria-hidden="true" />
      <div className={styles.number} aria-hidden="true">7</div>
      <Confetti />
      <div className={styles.athlete}>
        <svg
          viewBox="530 46 304 692"
          role="img"
          aria-label="Cristiano Ronaldo mid-air during his signature goal celebration for Al Nassr"
        >
          <image href="/ronaldo.png" width="1442" height="811" />
        </svg>
      </div>

      <div className={styles.club}>Al Nassr FC</div>
      <h2 className={styles.headline} id="ronaldo-title">SUII!</h2>
      <div className={styles.player}>
        Cristiano Ronaldo
        <span>Forward &nbsp; / &nbsp; No. 7</span>
      </div>
      <div className={styles.stripes} aria-hidden="true" />
    </section>
  );
}
