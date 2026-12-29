// Horizontal sections in texture pixels: height, front, back and half-thickness.
import * as THREE from "three";
import { loadSkin, surface } from "./skin";

const sections = [
  [13,332,337,1], [21,272,397,51], [46,204,461,98],
  [78,148,562,131], [111,114,848,155], [175,73,1008,180],
  [252,51,1100,194], [315,62,1164,192], [378,91,1212,184],
  [415,128,1270,179], [433,151,1304,177], [459,123,1330,185],
  [504,83,1335,191], [523,98,1330,194], [533,104,1324,195],
  [541,67,1316,196], [560,62,1295,196], [595,81,1246,193],
  [639,103,1130,185], [672,153,1080,172], [699,181,1035,158],
  [734,271,981,135], [769,305,928,109], [804,397,878,75],
  [821,493,842,51], [834,638,819,30], [839,724,731,1],
];

function spline(rows) {
  const curves = rows[0].map((_, k) => new THREE.SplineCurve(
    rows.map((row, i) => new THREE.Vector2(i, row[k]))
  ));
  return t => curves.map(curve => curve.getPoint(t).y);
}

const profile = spline(sections);

function bodyPoint(u, v) {
  const [y, front, back, radius] = profile(v);
  const angle = u * 2 * Math.PI;
  const f = (1 - Math.cos(angle)) / 2;
  const x = front + f * (back - front);
  // Full cheeks, a narrower tail base and a rounded cap above the eye.
  const shoulder = Math.exp(-(((x - 309) / 235) ** 2 + ((y - 245) / 160) ** 2));
  const z = Math.sin(angle) * (radius * (1.36 - 0.94 * f) + 45 * shoulder);
  // Wrap the pearling over the forehead and keep the UVs inside the cutout.
  const forehead = THREE.MathUtils.smoothstep(412 - y, 0, 90);
  const wrap = (13 + Math.abs(z) * 0.58 * forehead) * Math.exp(-(x - front) / 63);
  const skinX = THREE.MathUtils.lerp(x + wrap, 340, THREE.MathUtils.smoothstep(40 - y, 0, 30));
  return [x, y, z, skinX, y + Math.max(0, 1 - y / 100) * 8];
}

export function createFlowerhorn() {
  const fish = new THREE.Group();
  const map = loadSkin();
  function add(geometry, options = {}, parent = fish) {
    const mesh = new THREE.Mesh(geometry, new THREE.MeshStandardMaterial(options));
    parent.add(mesh);
    return mesh;
  }

  const body = surface(128, 160, bodyPoint);
  add(body, { map, roughness: 0.46, side: THREE.DoubleSide });

  // Angle both eyes slightly forward so the pupils follow the curved cheeks.
  const [eyeX, eyeY, eyeZ] = bodyPoint(0.109, 10 / (sections.length - 1));
  for (const side of [-1, 1]) {
    const eye = new THREE.Group();
    eye.position.set((eyeX - 864) / 310, (450 - eyeY) / 310, side * eyeZ / 310);
    eye.rotation.y = side === 1 ? -0.48 : Math.PI + 0.48;
    eye.scale.z = 0.5;
    fish.add(eye);

    function layer(radius, depth, offset, color, roughness) {
      const mesh = add(new THREE.SphereGeometry(1, 40, 24), { color, roughness }, eye);
      mesh.scale.set(radius, radius, depth);
      mesh.position.z = offset;
      return mesh;
    }

    layer(0.151, 0.099, -0.009, 0x832135, 0.44);
    layer(0.129, 0.109, 0.021, 0x390e1b, 0.28);
    layer(0.112, 0.084, 0.058, 0xea2813, 0.24);
    layer(0.065, 0.039, 0.114, 0x090511, 0.17);
    const glint = layer(0.014, 0.008, 0.148, 0xffffff, 0.1);
    glint.position.x = -0.022;
    glint.position.y = 0.033;
    glint.material.emissive.set(0xaaaaaa);
  }

  const fins = [];

  // Two wave shapes let the GPU flex each fin without rebuilding it every frame.
  function fin(root, rim, kind, side = 0) {
    const inner = spline(root), outer = spline(rim);
    const chest = kind === "pectoral";
    const shape = phase => surface(144, 18, (u, v) => {
      const [a, b] = inner(u);
      const [c, d] = outer(u);
      const x = a + (c - a) * v;
      const y = b + (d - b) * v;
      const ridge = 4 * Math.sin(u * 130) * v;
      // v runs from the fixed root to the flexible edge.
      const angle = phase - v * 1.2 - u * (chest ? 1.1 : 3);
      const wave = phase === null ? 0 : v * v * Math.sin(angle);
      const lift = phase === null ? 0 : v * v * Math.cos(angle);
      if (chest) {
        const reach = (c - a) * v;
        const z = side * (188 - 22 * u + reach * 0.35 + 66 * wave);
        return [x - 0.1 * reach - 27 * wave, y + 42 * lift, z + ridge, x, y];
      }
      const bend = kind === "tail" ? 88 : 32;
      const z = side * (24 + 54 * v) + ridge + bend * wave;
      return [x, y + (kind === "tail" ? 18 : 12) * lift, z, x, y];
    });
    const geometry = shape(null);
    const waves = [shape(0), shape(Math.PI / 2)];
    for (const attr of ["position", "normal"]) {
      geometry.morphAttributes[attr] = waves.map(g => g.attributes[attr]);
    }
    const mesh = add(geometry, {
      map, side: THREE.DoubleSide, alphaTest: 0.3, roughness: 0.56,
      transparent: chest, opacity: chest ? 0.73 : 1,
    });
    fins.push({ mesh, speed: chest ? 6.2 : 3.6, phase: side * 0.55 + (kind === "tail" ? -2 : 0) });
  }

  fin([[482,134],[706,169],[912,204],[1058,279],[1165,375],[1250,406]],
      [[435,45],[595,58],[840,13],[1110,44],[1397,109],[1630,48]], "dorsal");
  fin([[780,803],[885,738],[1011,678],[1098,601],[1198,565]],
      [[823,838],[948,845],[1114,845],[1295,836],[1443,811]], "anal");
  for (const side of [-1, 1]) {
    fin([[493,785],[561,778],[621,783],[671,794]],
        [[521,818],[615,859],[758,885],[849,882]], "pelvic", side);
    fin([[515,565],[508,606],[520,648]],
        [[628,537],[802,508],[836,551],[802,652],[714,723],[603,685]], "pectoral", side);
  }
  fin([[1180,393],[1230,445],[1250,506],[1200,570],[1100,621]],
      [[1260,388],[1514,269],[1650,337],[1692,460],[1668,620],[1599,747],[1470,797],[1204,640]], "tail");

  function animateFins(seconds) {
    for (const { mesh, speed, phase } of fins) {
      const t = seconds * speed + phase;
      mesh.morphTargetInfluences[0] = Math.cos(t);
      mesh.morphTargetInfluences[1] = Math.sin(t);
    }
  }
  return { fish, animateFins };
}
