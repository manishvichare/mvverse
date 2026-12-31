"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Bloom, EffectComposer } from "@react-three/postprocessing";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { createBrainNetwork, makeNeuronTexture, type Edge } from "./brain-network";

type SceneProps = {
  mobile: boolean;
  playing: boolean;
  active: boolean;
  reduced: boolean;
  fire: { current: number };
};

function makeResources(mobile: boolean) {
  const network = createBrainNetwork(mobile);
  const { nodes, edges, random } = network;
  const texture = makeNeuronTexture();
  const positions = new Float32Array(nodes.length * 3);
  const colors = new Float32Array(nodes.length * 3);
  nodes.forEach((node, i) => {
    node.position.toArray(positions, i * 3);
    node.color.toArray(colors, i * 3);
  });
  const pointGeometry = new THREE.BufferGeometry();
  pointGeometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  pointGeometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  const pointMaterial = new THREE.PointsMaterial({
    size: mobile ? 0.14 : 0.13, map: texture, vertexColors: true,
    blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, opacity: 0.95,
  });
  const points = new THREE.Points(pointGeometry, pointMaterial);
  const brightNodes = nodes.filter((_, i) => i % 9 === 0);
  const brightGeometry = new THREE.BufferGeometry();
  brightGeometry.setAttribute("position", new THREE.Float32BufferAttribute(
    brightNodes.flatMap(node => node.position.toArray()), 3,
  ));
  brightGeometry.setAttribute("color", new THREE.Float32BufferAttribute(
    brightNodes.flatMap(node => node.color.clone().multiplyScalar(2.5).toArray()), 3,
  ));
  const brightMaterial = new THREE.PointsMaterial({
    size: mobile ? 0.23 : 0.22, map: texture, vertexColors: true,
    blending: THREE.AdditiveBlending, transparent: true, depthWrite: false,
  });
  const brightPoints = new THREE.Points(brightGeometry, brightMaterial);

  const linePositions = new Float32Array(edges.length * 6);
  const lineColors = new Float32Array(edges.length * 6);
  edges.forEach((edge, i) => {
    nodes[edge.a].position.toArray(linePositions, i * 6);
    nodes[edge.b].position.toArray(linePositions, i * 6 + 3);
    nodes[edge.a].color.clone().multiplyScalar(1.5).toArray(lineColors, i * 6);
    nodes[edge.b].color.clone().multiplyScalar(1.5).toArray(lineColors, i * 6 + 3);
  });
  const lineGeometry = new THREE.BufferGeometry();
  lineGeometry.setAttribute("position", new THREE.BufferAttribute(linePositions, 3));
  lineGeometry.setAttribute("color", new THREE.BufferAttribute(lineColors, 3));
  const lineMaterial = new THREE.LineBasicMaterial({
    vertexColors: true, transparent: true, opacity: mobile ? 0.20 : 0.13,
    blending: THREE.AdditiveBlending, depthWrite: false,
  });
  const lines = new THREE.LineSegments(lineGeometry, lineMaterial);

  const maxBurst = mobile ? 80 : 180;
  const burstGeometry = new THREE.BufferGeometry();
  const burstPositions = new THREE.BufferAttribute(new Float32Array(maxBurst * 6), 3);
  const burstColors = new THREE.BufferAttribute(new Float32Array(maxBurst * 6), 3);
  burstGeometry.setAttribute("position", burstPositions);
  burstGeometry.setAttribute("color", burstColors);
  const burstMaterial = new THREE.LineBasicMaterial({
    vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false,
  });
  const burstLines = new THREE.LineSegments(burstGeometry, burstMaterial);
  burstLines.frustumCulled = false;

  const signalCount = mobile ? 24 : 55;
  const signalGeometry = new THREE.BufferGeometry();
  const signalPositions = new THREE.BufferAttribute(new Float32Array((signalCount + 24) * 3), 3);
  const signalColors = new THREE.BufferAttribute(new Float32Array((signalCount + 24) * 3), 3);
  signalGeometry.setAttribute("position", signalPositions);
  signalGeometry.setAttribute("color", signalColors);
  const signalMaterial = new THREE.PointsMaterial({
    size: 0.13, map: texture, vertexColors: true, transparent: true,
    blending: THREE.AdditiveBlending, depthWrite: false,
  });
  const signals = new THREE.Points(signalGeometry, signalMaterial);
  signals.frustumCulled = false;
  const travelling = Array.from({ length: signalCount }, () => ({
    edge: edges[Math.floor(random() * edges.length)],
    phase: random(), speed: 0.45 + random() * 0.55,
  }));
  const pulseAt = new Float32Array(nodes.length).fill(-100);
  return {
    ...network, points, brightPoints, lines, signals, burstLines, pointGeometry, lineGeometry,
    burstGeometry, burstPositions, burstColors, burstMaterial, signalGeometry,
    signalPositions, signalColors, maxBurst, travelling, pulseAt,
    dispose() {
      [pointGeometry, brightGeometry, lineGeometry, burstGeometry, signalGeometry].forEach(g => g.dispose());
      [pointMaterial, brightMaterial, lineMaterial, burstMaterial, signalMaterial, texture].forEach(m => m.dispose());
    },
  };
}

function NetworkScene({ mobile, playing, active, reduced, fire }: SceneProps) {
  const { camera, gl, invalidate } = useThree();
  const network = useMemo(() => makeResources(mobile), [mobile]);
  const controls = useRef<OrbitControls | null>(null);
  const interacting = useRef(false);
  const lastInteraction = useRef(0);
  const touchVelocity = useRef(0);
  const clock = useRef(reduced ? 5 : 0);
  const lastDraw = useRef(-1);
  const lastFire = useRef(fire.current);
  const drawNetwork = useRef(network);
  const burst = useRef<{ at: number; edges: Edge[] } | null>(null);

  useEffect(() => () => network.dispose(), [network]);
  useEffect(() => {
    if (!active) return;
    if (!playing) { invalidate(); return; }
    // Limit GPU work on phones while retaining smooth camera interaction.
    const interval = 1000 / (mobile ? 30 : 60);
    let frame = 0;
    let last = 0;
    const tick = (now: number) => {
      if (now - last >= interval - 0.5) {
        last = now - ((now - last) % interval);
        invalidate();
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [active, playing, mobile, invalidate]);
  useEffect(() => {
    if (!playing) {
      touchVelocity.current = 0;
      lastInteraction.current = -Infinity;
    }
  }, [playing]);
  useEffect(() => {
    const canvas = gl.domElement;
    const orbit = new OrbitControls(camera, canvas);
    orbit.enableDamping = true;
    orbit.dampingFactor = 0.065;
    orbit.enablePan = false;
    orbit.enableZoom = false;
    orbit.autoRotateSpeed = 0.55;
    orbit.minPolarAngle = 0.05;
    orbit.maxPolarAngle = Math.PI - 0.05;
    orbit.target.set(0, -0.08, 0);
    orbit.update();
    controls.current = orbit;
    const redraw = () => invalidate();
    orbit.addEventListener("change", redraw);
    // OrbitControls sets touch-action: none. Allow the browser to handle vertical swipes.
    canvas.style.touchAction = "pan-y";
    let pointer: { id: number; x: number; y: number; lastX: number; at: number; moved: boolean; touch: boolean } | null = null;
    const start = (event: PointerEvent) => {
      if (!event.isPrimary || event.button !== 0) return;
      pointer = { id: event.pointerId, x: event.clientX, y: event.clientY,
        lastX: event.clientX, at: performance.now(), moved: false, touch: event.pointerType === "touch" };
      interacting.current = true;
      lastInteraction.current = performance.now();
      touchVelocity.current = 0;
      if (pointer.touch) {
        event.stopImmediatePropagation();
        canvas.setPointerCapture(event.pointerId);
      }
    };
    const move = (event: PointerEvent) => {
      if (!pointer || pointer.id !== event.pointerId) return;
      const dx = event.clientX - pointer.x, dy = event.clientY - pointer.y;
      if (Math.hypot(dx, dy) > 6) pointer.moved = true;
      if (pointer.touch) {
        event.stopImmediatePropagation();
        if (pointer.moved && Math.abs(dx) > Math.abs(dy)) {
          const now = performance.now();
          const angle = (event.clientX - pointer.lastX) * 0.009;
          const offset = camera.position.clone().sub(orbit.target);
          offset.applyAxisAngle(new THREE.Vector3(0, 1, 0), -angle);
          camera.position.copy(orbit.target).add(offset);
          orbit.update();
          touchVelocity.current = -angle / Math.max(0.016, (now - pointer.at) / 1000);
          pointer.at = now;
          pointer.lastX = event.clientX;
        }
      }
    };
    const end = (event: PointerEvent) => {
      if (!pointer || pointer.id !== event.pointerId) return;
      if (pointer.touch) event.stopImmediatePropagation();
      if (event.type === "pointerup" && !pointer.moved &&
        Math.hypot(event.clientX - pointer.x, event.clientY - pointer.y) <= 6) fire.current++;
      if (performance.now() - pointer.at > 100) touchVelocity.current = 0;
      pointer = null;
      interacting.current = false;
      lastInteraction.current = performance.now();
    };
    canvas.addEventListener("pointerdown", start, true);
    canvas.addEventListener("pointermove", move, true);
    canvas.addEventListener("pointerup", end, true);
    canvas.addEventListener("pointercancel", end, true);
    return () => {
      canvas.removeEventListener("pointerdown", start, true);
      canvas.removeEventListener("pointermove", move, true);
      canvas.removeEventListener("pointerup", end, true);
      canvas.removeEventListener("pointercancel", end, true);
      orbit.removeEventListener("change", redraw);
      orbit.dispose();
      controls.current = null;
    };
  }, [camera, gl, fire, invalidate]);

  useFrame((_, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    if (drawNetwork.current !== network) {
      drawNetwork.current = network;
      lastDraw.current = -1;
      lastFire.current = fire.current;
      burst.current = null;
    }
    const orbit = controls.current;
    if (!active) return;
    if (orbit) {
      orbit.autoRotate = playing && !interacting.current && performance.now() - lastInteraction.current > 2200;
      if (!interacting.current && Math.abs(touchVelocity.current) > 0.005) {
        const offset = camera.position.clone().sub(orbit.target);
        offset.applyAxisAngle(new THREE.Vector3(0, 1, 0), touchVelocity.current * delta);
        camera.position.copy(orbit.target).add(offset);
        touchVelocity.current *= Math.exp(-5 * delta);
      }
      if (playing || interacting.current || performance.now() - lastInteraction.current < 1600) orbit.update(delta);
    }
    if (playing) clock.current += delta;
    const time = clock.current;
    if (playing && lastFire.current !== fire.current) {
      lastFire.current = fire.current;
      const extra: Edge[] = [];
      for (let attempts = 0; extra.length < network.maxBurst && attempts < network.maxBurst * 12; attempts++) {
        const a = Math.floor(network.random() * network.nodes.length);
        const b = Math.floor(network.random() * network.nodes.length);
        const distance = network.nodes[a].position.distanceTo(network.nodes[b].position);
        if (distance > 0.22 && distance < 1.05) extra.push({ a, b });
      }
      burst.current = { at: time, edges: extra };
    }
    if (lastDraw.current === time) return;
    lastDraw.current = time;
    const reveal = Math.min(1, time / 3.8);
    const visibleNodes = Math.floor(network.nodes.length * reveal);
    network.pointGeometry.setDrawRange(0, visibleNodes);
    network.brightPoints.geometry.setDrawRange(0, Math.ceil(visibleNodes / 9));
    let visibleEdges = 0;
    while (visibleEdges < network.edges.length &&
      Math.max(network.edges[visibleEdges].a, network.edges[visibleEdges].b) < visibleNodes) visibleEdges++;
    network.lineGeometry.setDrawRange(0, visibleEdges * 2);

    let signalIndex = 0;
    const position = new THREE.Vector3();
    const color = new THREE.Color();
    function signal(edge: Edge, fraction: number) {
      position.lerpVectors(network.nodes[edge.a].position, network.nodes[edge.b].position, fraction);
      color.copy(network.nodes[edge.a].color).lerp(network.nodes[edge.b].color, fraction).multiplyScalar(3);
      network.signalPositions.setXYZ(signalIndex, position.x, position.y, position.z);
      network.signalColors.setXYZ(signalIndex, color.r, color.g, color.b);
      signalIndex++;
    }
    for (const item of network.travelling) {
      const progress = (time * item.speed + item.phase) % 1;
      if (Math.max(item.edge.a, item.edge.b) >= visibleNodes) continue;
      if (progress < item.phase && time < 0.06) continue;
      if (progress < item.speed * delta) network.pulseAt[item.edge.b] = time;
      signal(item.edge, progress);
    }
    const current = burst.current;
    if (current) {
      const age = time - current.at;
      if (age > 2.5) burst.current = null;
      else {
        const fade = Math.min(1, Math.max(0, (2.5 - age) / 1.3));
        network.burstMaterial.opacity = fade * 0.85;
        current.edges.forEach((edge, i) => {
          const growth = THREE.MathUtils.clamp((age - i / current.edges.length * 0.5) / 0.55, 0, 1);
          const a = network.nodes[edge.a], b = network.nodes[edge.b];
          position.lerpVectors(a.position, b.position, growth);
          network.burstPositions.setXYZ(i * 2, a.position.x, a.position.y, a.position.z);
          network.burstPositions.setXYZ(i * 2 + 1, position.x, position.y, position.z);
          network.burstColors.setXYZ(i * 2, a.color.r * 2, a.color.g * 2, a.color.b * 2);
          network.burstColors.setXYZ(i * 2 + 1, b.color.r * 2, b.color.g * 2, b.color.b * 2);
          if (growth >= 1 && i % 8 === 0) {
            const progress = THREE.MathUtils.clamp((age - 1 - i / current.edges.length * 0.3) / 0.8, 0, 1);
            if (progress > 0 && progress < 1) signal(edge, progress);
            if (progress === 1 && age < 1.85) network.pulseAt[edge.b] = Math.max(network.pulseAt[edge.b], current.at + 1.8 + i / current.edges.length * 0.3);
          }
        });
        network.burstGeometry.setDrawRange(0, current.edges.length * 2);
        network.burstPositions.needsUpdate = true;
        network.burstColors.needsUpdate = true;
      }
    }
    if (!burst.current) network.burstGeometry.setDrawRange(0, 0);
    const pointColors = network.pointGeometry.getAttribute("color") as THREE.BufferAttribute;
    network.nodes.forEach((node, i) => {
      const elapsed = time - network.pulseAt[i];
      const flash = elapsed >= 0 ? Math.exp(-elapsed * 9) * 3.5 : 0;
      pointColors.setXYZ(i, node.color.r * (1.7 + flash), node.color.g * (1.7 + flash), node.color.b * (1.7 + flash));
    });
    pointColors.needsUpdate = true;
    network.signalGeometry.setDrawRange(0, signalIndex);
    network.signalPositions.needsUpdate = true;
    network.signalColors.needsUpdate = true;
  });

  return (
    <>
      <primitive object={network.points} />
      <primitive object={network.brightPoints} />
      <primitive object={network.lines} />
      <primitive object={network.burstLines} />
      <primitive object={network.signals} />
      <EffectComposer multisampling={0} frameBufferType={mobile ? THREE.UnsignedByteType : THREE.HalfFloatType}>
        <Bloom intensity={0.9} luminanceThreshold={0.65} luminanceSmoothing={0.25} mipmapBlur />
      </EffectComposer>
    </>
  );
}

export default function BrainScene(props: SceneProps) {
  return (
    <Canvas
      camera={{ position: [3.4, 1.25, 4.5], fov: 35, near: 0.1, far: 50 }}
      dpr={props.mobile ? 1 : [1, 1.5]}
      gl={{ alpha: true, antialias: false, powerPreference: props.mobile ? "low-power" : "high-performance" }}
      style={{ touchAction: "pan-y" }}
      frameloop="demand"
    >
      <NetworkScene {...props} />
    </Canvas>
  );
}
