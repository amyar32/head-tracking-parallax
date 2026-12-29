// MediaPipe iris centers, with eye corners as a fallback during blinks.
function eyeCenter(points, iris, outer, inner, top, bottom) {
  const a = points[outer], b = points[inner];
  if (!a || !b) return points[iris];

  const opening = Math.abs(points[top].y - points[bottom].y);
  if (points[iris] && opening > 0.12 * Math.abs(a.x - b.x)) return points[iris];
  return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
}

export function getGazeTarget(points) {
  const a = eyeCenter(points, 468, 33, 133, 159, 145);
  const b = eyeCenter(points, 473, 263, 362, 386, 374);
  if (!a || !b) return { x: 0, y: 0, convergence: 0 };

  // Mirror the camera's horizontal axis. Keep diagonal looks inside the lids.
  const x = (0.5 - (a.x + b.x) / 2) * 3.8;
  const y = ((a.y + b.y) / 2 - 0.44) * 3.8;
  const scale = Math.max(1, Math.hypot(x, y));
  const convergence = Math.min(1, Math.max(0, (Math.abs(b.x - a.x) - 0.14) * 6));
  return { x: x / scale, y: y / scale, convergence };
}
