import * as THREE from "three";
import { createFlowerhorn } from "./model";
import { createPoseTracker } from "./pose";

const limit = angle => THREE.MathUtils.clamp(angle, -Math.PI / 2, Math.PI / 2);

export function mountViewer(canvas, position, { dial, marker, water, onMode }) {
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 80);
  const { fish, tail } = createFlowerhorn();
  const pivot = new THREE.Group();
  pivot.add(fish);
  scene.add(pivot, new THREE.HemisphereLight(0xdffaff, 0x91b4ff, 1.65));

  // Suspended specks provide a distant depth cue when the viewer moves.
  const particles = new THREE.BufferGeometry();
  const coords = Float32Array.from({ length: 900 }, (_, i) =>
    i % 3 === 2 ? -4 - Math.random() * 6 : (Math.random() - 0.5) * 21
  );
  particles.setAttribute("position", new THREE.BufferAttribute(coords, 3));
  const dust = new THREE.Points(particles, new THREE.PointsMaterial({
    color: 0xaffff9, size: 0.072, transparent: true, opacity: 0.36,
  }));
  scene.add(dust);

  function light(color, power, x, y, z) {
    const lamp = new THREE.DirectionalLight(color, power);
    lamp.position.set(x, y, z);
    scene.add(lamp);
  }
  light(0xffeddb, 1.7, -4, 6, 4);
  light(0xffdec5, 1.45, -2, -1, 5);
  light(0x89ffff, 3.4, 1, 4, -3);

  const resize = new ResizeObserver(() => {
    const { clientWidth: w, clientHeight: h } = canvas;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  });
  resize.observe(canvas);

  // Drag sets the base angle. Head motion offsets it without accumulating spin.
  const tracker = createPoseTracker();
  let yaw = 0, pitch = 0, drag, previousTime, mode;
  pivot.rotation.order = "ZXY";
  function reset() {
    pivot.rotation.y = Math.atan2(Math.sin(pivot.rotation.y), Math.cos(pivot.rotation.y));
    yaw = pitch = 0;
    tracker.reset(position.current);
  }
  canvas.onpointerdown = e => {
    canvas.setPointerCapture(e.pointerId);
    yaw = pivot.rotation.y;
    pitch = pivot.rotation.x;
    drag = { x: e.clientX, y: e.clientY, yaw, pitch };
  };
  canvas.onpointermove = e => {
    if (!drag) return;
    yaw = drag.yaw + (e.clientX - drag.x) * 7 / canvas.clientWidth;
    pitch = limit(drag.pitch + (e.clientY - drag.y) * 4 / canvas.clientHeight);
  };
  canvas.onlostpointercapture = () => { drag = null; tracker.reset(); };
  canvas.onkeydown = e => {
    if (e.key === "ArrowLeft") yaw -= Math.PI / 8;
    if (e.key === "ArrowRight") yaw += Math.PI / 8;
    if (e.key === "Home") reset();
  };

  function render(time) {
    const dt = Math.min((time - (previousTime ?? time)) / 1000, 0.05);
    previousTime = time;
    const face = drag ? null : tracker.sample(position.current, time);
    const nextMode = drag ? "drag" : face ? "face" : "manual";
    if (mode !== nextMode) {
      mode = nextMode;
      onMode(mode);
    }

    const { x = 0, y = 0, roll = 0 } = face ?? {};
    const smooth = (from, to) => THREE.MathUtils.damp(from, to, 16, dt);
    pivot.rotation.y = smooth(pivot.rotation.y, yaw + x * Math.PI);
    pivot.rotation.x = smooth(pivot.rotation.x, limit(pitch + y * Math.PI / 2));
    pivot.rotation.z = smooth(pivot.rotation.z, roll);
    pivot.position.x = smooth(pivot.position.x, x * 0.28);
    pivot.position.y = smooth(pivot.position.y, -y * 0.17);
    const pointerX = face ? pivot.position.x / 0.28 : Math.sin(pivot.rotation.y);
    const pointerY = face ? -pivot.position.y / 0.17 : Math.sin(pivot.rotation.x);
    const range = 25 / Math.max(1, Math.hypot(pointerX, pointerY));
    marker.style.transform = `translate(${pointerX * range}px, ${pointerY * range}px) rotate(${roll}rad)`;
    water.style.transform = `translate(${-pointerX * 5}%, ${-pointerY * 4}%)`;
    dust.position.x = smooth(dust.position.x, -pointerX * 1.2);
    dust.position.y = smooth(dust.position.y, pointerY * 0.8);

    const vertical = Math.abs(Math.sin(pivot.rotation.x) * Math.sin(pivot.rotation.y));
    camera.position.z = Math.max(8.9 + vertical * 3, 10.6 / camera.aspect);
    tail.rotation.y = 0.15 * Math.sin(time * 0.003);
    fish.position.y = 0.035 * Math.sin(time * 0.0018);
    const degrees = Math.round(THREE.MathUtils.radToDeg(pivot.rotation.y));
    const label = ((degrees % 360 + 360) % 360) + "°";
    if (dial.textContent !== label) dial.textContent = label;
    renderer.render(scene, camera);
  }

  const visibility = new IntersectionObserver(([entry]) => {
    tracker.reset();
    renderer.setAnimationLoop(entry.isIntersecting ? render : null);
  });
  visibility.observe(canvas);

  function dispose() {
    visibility.disconnect();
    resize.disconnect();
    canvas.onpointerdown = canvas.onpointermove = canvas.onlostpointercapture = canvas.onkeydown = null;
    renderer.setAnimationLoop(null);
    particles.dispose();
    dust.material.dispose();
    fish.traverse(mesh => {
      mesh.geometry?.dispose();
      mesh.material?.map?.dispose();
      mesh.material?.dispose();
    });
    renderer.dispose();
  }
  return { reset, dispose };
}
