// Posisi pangkal hidung menggerakkan lapisan produk dan teks lewat variabel CSS.

import { createContext, useCallback, useRef, useState } from "react";
import { useFaceTracking } from "./useFaceTracking";

const clamp = (value) => Math.max(-1, Math.min(1, value));
export const FacePosition = createContext(null);

export function useFaceParallax() {
  const sceneRef = useRef(null);
  const position = useRef(null);
  const [detected, setDetected] = useState(false);

  const updatePosition = useCallback((points, aspect = 1) => {
    const scene = sceneRef.current;
    if (!scene) return;

    const nose = points[168];
    setDetected(Boolean(nose));
    // Balik sumbu X agar gerakannya mengikuti arah pengguna seperti cermin.
    const x = nose ? clamp((0.5 - nose.x) * 4) : 0;
    const y = nose ? clamp((nose.y - 0.5) * 4) : 0;
    position.current = nose ? { x, y, points, aspect } : null;
    scene.style.setProperty("--x", x);
    scene.style.setProperty("--y", y);
  }, []);

  const tracking = useFaceTracking(updatePosition);
  return { ...tracking, sceneRef, detected, position };
}
