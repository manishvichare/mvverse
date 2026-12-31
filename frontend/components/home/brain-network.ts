import * as THREE from "three";

type Node = { position: THREE.Vector3; color: THREE.Color };
export type Edge = { a: number; b: number };

// Seeded geometry keeps the network stable across renders.
export function createBrainNetwork(mobile: boolean) {
  let seed = 481516;
  const random = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  const blue = new THREE.Color("#35caff");
  const pink = new THREE.Color("#ff2d95");
  const nodes: Node[] = [];
  const hemisphereCount = mobile ? 300 : 750;
  const cerebellumCount = mobile ? 100 : 250;

  function add(position: THREE.Vector3) {
    const blend = THREE.MathUtils.smoothstep(position.x, -0.22, 0.22);
    nodes.push({ position, color: blue.clone().lerp(pink, blend) });
  }
  for (const side of [-1, 1]) {
    for (let i = 0; i < hemisphereCount; i++) {
      const x = random();
      const angle = random() * Math.PI * 2;
      const radial = Math.sqrt(1 - x * x);
      const y = radial * Math.cos(angle);
      const z = radial * Math.sin(angle);
      // Most points trace folded cortex, with the remainder inside the volume.
      const radius = random() < 0.62 ? 0.94 + random() * 0.06 : Math.cbrt(random()) * 0.92;
      const folds = 1 + 0.055 * Math.sin(13 * z + 4 * y) * Math.cos(11 * y - 3 * x)
        + 0.025 * Math.sin(19 * x + 8 * z);
      // Two halves of a shared cortex keep the longitudinal fissure narrow.
      const px = 0.035 + x * 1.48 * radius * folds;
      const medialDip = 1 - 0.07 * Math.exp(-px * 16);
      add(new THREE.Vector3(side * px, 0.23 + y * 0.93 * radius * folds * medialDip,
        z * 1.31 * radius * folds));
    }
  }
  for (let i = 0; i < cerebellumCount; i++) {
    const y = 2 * random() - 1;
    const angle = random() * Math.PI * 2;
    const r = Math.sqrt(1 - y * y);
    const radius = random() < 0.65 ? 1 : Math.cbrt(random());
    const z = r * Math.sin(angle);
    const fold = 1 + 0.075 * Math.cos(y * 32);
    add(new THREE.Vector3(r * Math.cos(angle) * 0.69 * radius,
      -0.88 + y * 0.40 * radius * fold, -0.69 + z * 0.52 * radius * fold));
  }
  // Random reveal order distributes the construction throughout the volume.
  for (let i = nodes.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [nodes[i], nodes[j]] = [nodes[j], nodes[i]];
  }

  const cellSize = mobile ? 0.38 : 0.29;
  const cells = new Map<string, number[]>();
  const key = (x: number, y: number, z: number) => x + "," + y + "," + z;
  const cell = (p: THREE.Vector3) => [
    Math.floor(p.x / cellSize), Math.floor(p.y / cellSize), Math.floor(p.z / cellSize),
  ];
  nodes.forEach((node, i) => {
    const [x, y, z] = cell(node.position);
    const k = key(x, y, z);
    const bucket = cells.get(k) || [];
    bucket.push(i);
    cells.set(k, bucket);
  });
  const edges: Edge[] = [];
  const used = new Set<string>();
  nodes.forEach((node, i) => {
    const [x, y, z] = cell(node.position);
    const nearby: { index: number; distance: number }[] = [];
    for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) for (let dz = -1; dz <= 1; dz++) {
      for (const j of cells.get(key(x + dx, y + dy, z + dz)) || []) {
        if (j === i) continue;
        const distance = node.position.distanceToSquared(nodes[j].position);
        if (distance < cellSize * cellSize && distance > 0.001) nearby.push({ index: j, distance });
      }
    }
    nearby.sort((a, b) => a.distance - b.distance);
    for (const candidate of nearby.slice(0, 3)) {
      const a = Math.min(i, candidate.index), b = Math.max(i, candidate.index);
      const id = a + ":" + b;
      if (!used.has(id)) { used.add(id); edges.push({ a, b }); }
    }
  });
  edges.sort((a, b) => Math.max(a.a, a.b) - Math.max(b.a, b.b));
  return { nodes, edges, random };
}

export function makeNeuronTexture() {
  const size = 64;
  const data = new Uint8Array(size * size * 4);
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const d = Math.hypot((x + 0.5) / size * 2 - 1, (y + 0.5) / size * 2 - 1);
    const alpha = Math.max(0, 1 - d);
    const k = (y * size + x) * 4;
    data[k] = data[k + 1] = data[k + 2] = 255;
    data[k + 3] = Math.round(255 * Math.min(1, Math.exp(-d * d * 28) + 0.3 * Math.pow(alpha, 2)));
  }
  const texture = new THREE.DataTexture(data, size, size, THREE.RGBAFormat);
  texture.needsUpdate = true;
  texture.magFilter = THREE.LinearFilter;
  texture.minFilter = THREE.LinearFilter;
  return texture;
}
