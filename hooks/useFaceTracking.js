import { useEffect, useRef, useState } from "react";
import { loadFaceLandmarker, trackFace } from "../lib/mediapipe/faceLandmarker";
import { drawLandmarks } from "../lib/mediapipe/drawLandmarks";

function cameraErrorMessage(error) {
  return error.name === "NotAllowedError"
    ? "Allow camera access in your browser and try again."
    : "Camera unavailable. Use localhost or HTTPS.";
}

export function useFaceTracking(onLandmarks) {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const [active, setActive] = useState(false);
  const [status, setStatus] = useState("");

  function toggleCamera() {
    setStatus(active ? "" : "Waiting for camera access…");
    setActive(!active);
  }

  useEffect(() => {
    if (!active) return;

    const video = videoRef.current;
    const controller = new AbortController();
    const { signal } = controller;
    let stream;
    let landmarker;
    let stopTracking;

    function fail(message, error) {
      if (signal.aborted) return;
      if (error) console.warn(error);
      setStatus(message);
      setActive(false);
    }

    function stopCamera() {
      stream?.getTracks().forEach((track) => track.stop());
    }

    async function start() {
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: "user" },
          audio: false,
        });
        if (signal.aborted) return stopCamera();

        stream.getVideoTracks()[0].onended = () => fail("Camera disconnected.");
        video.srcObject = stream;
        await video.play();
      } catch (error) {
        fail(cameraErrorMessage(error), error);
        return;
      }

      if (signal.aborted) return;
      setStatus("Loading MediaPipe…");
      try {
        landmarker = await loadFaceLandmarker(signal);
      } catch (error) {
        fail("Could not load MediaPipe. Check your internet connection.", error);
        return;
      }

      if (signal.aborted) return landmarker?.close();
      setStatus("");
      stopTracking = trackFace(
        video,
        landmarker,
        (points) => {
          onLandmarks?.(points, video.videoWidth / video.videoHeight);
          const canvas = canvasRef.current;
          if (canvas) drawLandmarks(video, canvas, points);
        },
        (error) => fail("Face detection failed. Try again.", error)
      );
    }

    start();
    return () => {
      controller.abort();
      stopTracking?.();
      stopCamera();
      video.srcObject = null;
      const canvas = canvasRef.current;
      if (canvas) canvas.width = 0;
      landmarker?.close();
      onLandmarks?.([]);
    };
  }, [active, onLandmarks]);

  return { videoRef, canvasRef, active, status, toggleCamera };
}
