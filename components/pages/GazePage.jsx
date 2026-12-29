import styles from "./GazePage.module.css";

// Coordinates match the eyelids in the 1672 × 941 portrait.
const eyes = [
  {
    id: "left", x: 750.5, y: 373, direction: 1,
    lid: "M704 383 C722 358 749 356 766 361 Q784 365 799 385 C772 393 745 411 704 383Z",
  },
  {
    id: "right", x: 998, y: 353, direction: -1,
    lid: "M957 372 C975 344 990 337 1009 337 Q1031 337 1045 353 C1025 386 990 378 957 372Z",
  },
];

function Eye({ id, x, y, direction, lid }) {
  return (
    <g>
      <defs>
        <clipPath id={`lid-${id}`}>
          <path d={lid} />
        </clipPath>
        <mask id={`iris-${id}`} maskUnits="userSpaceOnUse" x={x - 24} y={y - 24} width="48" height="48">
          <circle cx={x} cy={y} r="22" fill="url(#iris-edge)" />
        </mask>
        <radialGradient id={`sclera-${id}`} gradientUnits="userSpaceOnUse" cx={x} cy={y} r="35">
          <stop offset="63%" stopColor="#815d44" />
          <stop offset="100%" stopColor="#805a40" stopOpacity="0" />
        </radialGradient>
      </defs>
      <g clipPath={`url(#lid-${id})`}>
        <path d={lid} fill={`url(#sclera-${id})`} />
        <g className={styles.gaze} style={{ "--direction": direction }}>
          <use href="#portrait" mask={`url(#iris-${id})`} />
        </g>
        <path d={lid} fill="url(#lid-shadow)" />
      </g>
    </g>
  );
}

export default function GazePage() {
  return (
    <section className={styles.page} aria-label="Following gaze">
      <svg viewBox="72 0 1600 941" preserveAspectRatio="xMidYMid slice" role="img"
        aria-label="Professor Snape follows your eyes when the camera is on">
        <defs>
          <image id="portrait" href="/portrait-hd.png" width="1672" height="941" />
          <radialGradient id="iris-edge">
            <stop offset="87%" stopColor="white" />
            <stop offset="100%" stopColor="white" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="lid-shadow" x2="0" y2="1">
            <stop stopColor="#140b06" stopOpacity="0.84" />
            <stop offset="36%" stopColor="#140b06" stopOpacity="0" />
            <stop offset="83%" stopColor="#140b06" stopOpacity="0" />
            <stop offset="100%" stopColor="#391c10" stopOpacity="0.28" />
          </linearGradient>
        </defs>
        <use href="#portrait" />
        {eyes.map(eye => <Eye key={eye.id} {...eye} />)}
      </svg>
    </section>
  );
}
