"use client";

import { useContext, useEffect, useRef, useState } from "react";
import { FacePosition } from "../../hooks/useFaceParallax";
import styles from "./FlowerhornPage.module.css";

export default function FlowerhornPage() {
  const position = useContext(FacePosition);
  const canvas = useRef(null);
  const dial = useRef(null);
  const marker = useRef(null);
  const water = useRef(null);
  const [mode, setMode] = useState("manual");
  const viewer = useRef(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const observer = new IntersectionObserver(async ([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      try {
        const { mountViewer } = await import("../../lib/flowerhorn/viewer");
        if (!cancelled) {
          viewer.current = mountViewer(canvas.current, position, {
            dial: dial.current,
            marker: marker.current,
            water: water.current,
            onMode: setMode,
          });
        }
      } catch (error) {
        console.warn(error);
        if (!cancelled) setFailed(true);
      }
    }, { rootMargin: "50% 0px" });
    observer.observe(canvas.current);
    return () => {
      cancelled = true;
      observer.disconnect();
      viewer.current?.dispose();
    };
  }, [position]);

  return (
    <section className={styles.page} aria-labelledby="fish-title">
      <div ref={water} className={styles.water} aria-hidden="true" />
      <header>
        <div>
          <span>Freshwater cichlid</span>
          <h2 id="fish-title">Ikan Louhan</h2>
        </div>
        <div className={styles.indicator} data-live={mode === "face"}>
          <div>
            <span role="status">{mode === "face" ? "Head tracking" : "Manual"}</span>
            <div className={styles.angle} ref={dial}>0°</div>
          </div>
          <div className={styles.target} aria-hidden="true">
            <div ref={marker} className={styles.marker} />
          </div>
        </div>
      </header>
      <canvas
        ref={canvas}
        tabIndex={0}
        aria-label="3D Flowerhorn cichlid. Drag or use the left and right arrows to rotate."
      />
      <footer>
        {failed ? <p>3D view unavailable. Enable WebGL and reload.</p> : (
          <>
            <button onClick={() => viewer.current?.reset()}>
              <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <path d="M4 3v6h6M4 9a8.5 8.5 0 1 1 0 6" />
              </svg>
              Recenter
            </button>
            <p>{mode === "face"
              ? "Turn, nod or tilt your head. Face forward to return."
              : "Drag to rotate or turn on the camera for head tracking."}</p>
          </>
        )}
      </footer>
    </section>
  );
}
