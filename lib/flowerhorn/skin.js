// The same photo-space coordinates are used for the mesh and both flank UVs.
import * as THREE from "three";

export function loadSkin() {
  const map = new THREE.TextureLoader().load("/flowerhorn.png");
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 4;
  return map;
}

export function surface(cols, rows, sample) {
  const geometry = new THREE.PlaneGeometry(1, 1, cols, rows);
  const { position, uv } = geometry.attributes;
  for (let i = 0; i < position.count; i++) {
    const [x, y, z, s = x, t = y] = sample(uv.getX(i), uv.getY(i));
    position.setXYZ(i, (x - 864) / 310, (450 - y) / 310, z / 310);
    uv.setXY(i, s / 1728, 1 - t / 910);
  }
  geometry.computeVertexNormals();
  return geometry;
}
