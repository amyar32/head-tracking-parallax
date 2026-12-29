// Combine lateral motion with the nose tip's displacement relative to the eye line.
// Camera coordinates are mirrored so movement matches the viewer's reflection.
export function readPose({ x, y, points, aspect }) {
  const left = points[33], right = points[263], tip = points[1];
  const dx = (right.x - left.x) * aspect;
  const dy = right.y - left.y;
  const span = Math.max(0.01, Math.hypot(dx, dy));
  const nx = (tip.x - (left.x + right.x) / 2) * aspect;
  const ny = tip.y - (left.y + right.y) / 2;
  return {
    x: x - 2.4 * (nx * dx + ny * dy) / (span * span),
    y: y + 2.8 * (ny * dx - nx * dy) / (span * span),
    roll: Math.atan2(dy, dx),
  };
}

function axis(delta) {
  const magnitude = Math.max(0, Math.abs(delta) - 0.018);
  return Math.sign(delta) * Math.min(1, magnitude / 0.82);
}

export function relativePose(face, center) {
  return {
    x: axis(face.x - center.x),
    y: axis(face.y - center.y),
    roll: Math.max(-0.48, Math.min(0.48, face.roll - center.roll)),
  };
}

// Filter each new camera sample once, independently of the WebGL frame rate.
// Small changes settle slowly, while deliberate turns need less filtering.
function follow(current, target, dt) {
  const delta = target - current;
  const motion = Math.min(1, Math.abs(delta) / 0.14);
  const rate = 5 + 34 * motion * motion;
  return current + delta * (1 - Math.exp(-rate * dt));
}

export function createPoseTracker() {
  const holdMs = 220;
  let center, lastFace, lastTime, filtered;

  function reset(face = null) {
    center = face ? readPose(face) : null;
    lastFace = null;
    filtered = null;
  }

  function sample(face, time) {
    if (!face) {
      if (filtered && time - lastTime <= holdMs) return filtered;
      reset();
      return null;
    }
    if (face === lastFace) return filtered;

    const pose = readPose(face);
    center ??= pose;
    const target = relativePose(pose, center);
    if (filtered) {
      const dt = Math.min((time - lastTime) / 1000, 0.08);
      filtered = {
        x: follow(filtered.x, target.x, dt),
        y: follow(filtered.y, target.y, dt),
        roll: follow(filtered.roll, target.roll, dt),
      };
    } else {
      filtered = target;
    }
    lastTime = time;
    lastFace = face;
    return filtered;
  }

  return { sample, reset };
}
