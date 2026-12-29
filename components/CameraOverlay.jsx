"use client";

import { FacePosition, useFaceParallax } from "../hooks/useFaceParallax";
import styles from "./CameraOverlay.module.css";

export default function CameraOverlay({ children }) {
  const { sceneRef, videoRef, active, detected, status, toggleCamera, position } = useFaceParallax();
  const action = active ? "Turn off camera" : "Turn on camera";
  const tracking = detected ? "Face detected" : "Looking for a face…";

  return (
    <>
      <FacePosition.Provider value={position}>
        <div ref={sceneRef}>{children}</div>
      </FacePosition.Provider>
      <video ref={videoRef} hidden muted playsInline />
      <aside className={styles.overlay}>
        <span className={styles.srOnly} role="status">
          {status || (active ? tracking : "")}
        </span>
        <button onClick={toggleCamera} aria-label={action}>
          {active && detected && <span className={styles.dot} />}
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" aria-hidden="true">
            <rect x="2" y="6" width="13" height="12" rx="3" />
            <path d="M15 10l7-4v12l-7-4z" />
            {active && <path d="M2 2l20 20" />}
          </svg>
        </button>
      </aside>
    </>
  );
}
