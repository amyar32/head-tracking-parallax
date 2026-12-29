// Menyiapkan MediaPipe dan mendeteksi titik wajah pada setiap frame baru dari webcam.

const WASM_URL = "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@1.5.0/wasm";
const MODEL_URL =
  "https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task";

// The WASM loader shares global state. Initialize one detector at a time.
let pendingInit = Promise.resolve();

export function loadFaceLandmarker(signal) {
  const init = pendingInit.then(() => {
    if (!signal.aborted) return createFaceLandmarker();
  });
  pendingInit = init.then(() => undefined, () => undefined);
  return init;
}

async function createFaceLandmarker() {
  const { FaceLandmarker, FilesetResolver } = await import("@mediapipe/tasks-vision");
  const vision = await FilesetResolver.forVisionTasks(WASM_URL);

  // MediaPipe's WASM loader reads Module.printErr during initialization.
  const wasmModule = {
    printErr(message) {
      if (message.trim() === "INFO: Created TensorFlow Lite XNNPACK delegate for CPU.") {
        console.info(message);
      } else {
        console.error(message);
      }
    },
  };
  window.Module ??= wasmModule;
  try {
    return await FaceLandmarker.createFromOptions(vision, {
      baseOptions: {
        modelAssetPath: MODEL_URL,
      },
      runningMode: "VIDEO",
    });
  } finally {
    if (window.Module === wasmModule) delete window.Module;
  }
}

export function trackFace(video, landmarker, onLandmarks, onError) {
  let frame;
  let lastTime = -1;

  function render(time) {
    try {
      if (video.readyState >= 2 && video.currentTime !== lastTime) {
        lastTime = video.currentTime;
        const result = landmarker.detectForVideo(video, time);
        onLandmarks(result.faceLandmarks[0] ?? []);
      }
      frame = requestAnimationFrame(render);
    } catch (error) {
      onError(error);
    }
  }

  frame = requestAnimationFrame(render);
  return () => cancelAnimationFrame(frame);
}
