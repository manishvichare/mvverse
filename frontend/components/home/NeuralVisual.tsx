"use client";

import { useCallback, useEffect, useRef, useState } from "react";

type Point = { x: number; y: number };
type WebNode = Point & {
  hx: number;
  hy: number;
  vx: number;
  vy: number;
  depth: number;
  name: string | null;
  kind: "project" | "skill" | null;
};
type Edge = [number, number];
type PointerState = { x: number; y: number; active: boolean; down: boolean; startX: number; startY: number; moved: boolean };

const RED = "#e62429";
const BLUE = "#2f6bff";

export function NeuralVisual({ projectNames, skillNames }: { projectNames: string[]; skillNames: string[] }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pointer = useRef<PointerState>({ x: 0, y: 0, active: false, down: false, startX: 0, startY: 0, moved: false });
  const drawRef = useRef<((now: number) => void) | null>(null);
  const pulseAt = useRef<number | null>(null);
  const shots = useRef<Array<{ x: number; y: number; life: number }>>([]);
  const nodesRef = useRef<WebNode[]>([]);
  const hoverRef = useRef<WebNode | null>(null);
  const playingRef = useRef(false);
  const sectionVisibleRef = useRef(false);
  const frameRef = useRef(0);
  const frameCallbackRef = useRef<(now: number) => void>(() => {});
  const [playing, setPlaying] = useState(false);
  playingRef.current = playing;

  useEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const syncMotion = () => setPlaying(!motion.matches);
    syncMotion();
    motion.addEventListener("change", syncMotion);
    return () => motion.removeEventListener("change", syncMotion);
  }, []);

  const fireSense = useCallback(() => {
    pulseAt.current = performance.now();
    drawRef.current?.(performance.now());
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d", { alpha: true });
    if (!canvas || !ctx) return;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let time = 0;
    let lastDraw = 0;
    let mobile = false;
    let nodes: WebNode[] = [];
    let edges: Edge[] = [];
    const center: Point = { x: 0, y: 0 };
    const spider = { x: 0, y: 0, vx: 0, vy: 0 };
    let restSpider: Point = { x: 0, y: 0 };
    let resizeObserver: ResizeObserver | null = null;

    const build = () => {
      const rect = canvas.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      if (!width || !height) return;
      mobile = window.matchMedia("(max-width: 767px)").matches;
      dpr = Math.min(window.devicePixelRatio || 1, mobile ? 1 : 1.5);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      center.x = width / 2;
      center.y = height / 2;

      const named: Array<{ name: string; kind: "project" | "skill" }> = [
        ...projectNames.map(name => ({ name: name.trim(), kind: "project" as const })),
        ...skillNames.map(name => ({ name: name.trim(), kind: "skill" as const })),
      ].filter(item => item.name.length > 0);
      const uniqueNamed = named.filter((item, index) => named.findIndex(other => other.name.toLowerCase() === item.name.toLowerCase()) === index);
      const extentX = width * 0.44;
      const extentY = height * 0.42;
      nodes = uniqueNamed.map((item, index) => {
        const angle = index * 2.399963 + 0.35;
        const distance = 0.12 + Math.sqrt((index + 1) / (uniqueNamed.length + 1)) * 0.72;
        const hx = center.x + Math.cos(angle) * extentX * distance;
        const hy = center.y + Math.sin(angle) * extentY * distance;
        return { hx, hy, x: hx, y: hy, vx: 0, vy: 0, depth: 1, name: item.name, kind: item.kind };
      });

      let seed = 19790419;
      const random = () => {
        seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
        return seed / 4294967296;
      };
      const ambientCount = mobile ? 20 : 52;
      for (let index = 0; index < ambientCount; index++) {
        const hx = width * (0.05 + random() * 0.9);
        const hy = height * (0.08 + random() * 0.84);
        nodes.push({ hx, hy, x: hx, y: hy, vx: 0, vy: 0, depth: 0.35 + random() * 0.4, name: null, kind: null });
      }
      nodesRef.current = nodes;
      hoverRef.current = null;

      edges = [];
      const used = new Set<string>();
      nodes.forEach((node, index) => {
        const nearest = nodes.map((other, otherIndex) => ({
          otherIndex,
          distance: Math.hypot(node.hx - other.hx, node.hy - other.hy),
        })).filter(item => item.otherIndex !== index).sort((a, b) => a.distance - b.distance);
        const count = node.name ? 4 : 3;
        for (const candidate of nearest.slice(0, count)) {
          const a = Math.min(index, candidate.otherIndex);
          const b = Math.max(index, candidate.otherIndex);
          const key = `${a}:${b}`;
          if (!used.has(key)) {
            used.add(key);
            edges.push([a, b]);
          }
        }
      });

      restSpider = { x: center.x + extentX * 0.2, y: Math.max(12, height * 0.16) };
      spider.x = restSpider.x;
      spider.y = restSpider.y;
      spider.vx = 0;
      spider.vy = 0;
      pointer.current.active = false;
    };

    const strokeThread = (a: Point, b: Point, color: string, lineWidth: number, alpha: number, sag: number) => {
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = color;
      ctx.lineWidth = lineWidth;
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.quadraticCurveTo((a.x + b.x) / 2, (a.y + b.y) / 2 + sag, b.x, b.y);
      ctx.stroke();
    };

    const drawSpider = () => {
      const tilt = Math.max(-0.55, Math.min(0.55, spider.vx * 0.045));
      ctx.save();
      ctx.translate(spider.x, spider.y);
      ctx.rotate(tilt);
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.lineWidth = 0.9;
      for (let side of [-1, 1]) {
        for (let leg = 0; leg < 4; leg++) {
          const bend = playingRef.current ? Math.sin(time / 10 + leg * 1.7 + (side > 0 ? Math.PI : 0)) * 1.5 : 0;
          const startY = (leg - 1.5) * 1.7;
          const endY = (leg < 2 ? -1 : 1) * (6 + (leg % 2));
          ctx.beginPath();
          ctx.strokeStyle = leg % 2 === 0 ? RED : BLUE;
          ctx.globalAlpha = 0.88;
          ctx.moveTo(side * 1.6, startY);
          ctx.quadraticCurveTo(side * (4 + bend), startY + endY * 0.35, side * (7 + bend), endY);
          ctx.stroke();
        }
      }
      ctx.fillStyle = RED;
      ctx.shadowColor = RED;
      ctx.shadowBlur = 3;
      ctx.beginPath();
      ctx.ellipse(0, 0, 2.3, 3.4, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = BLUE;
      ctx.beginPath();
      ctx.arc(0, -3.6, 1.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    };

    const draw = (now: number) => {
      if (!width || !height) return;
      const delta = Math.min(0.05, Math.max(0.001, (now - (lastDraw || now)) / 1000));
      lastDraw = now;
      const isPlaying = playingRef.current;
      const hover = hoverRef.current;
      if (isPlaying) {
        time += delta * 60;
        for (const node of nodes) {
          const dx = pointer.current.x - node.x;
          const dy = pointer.current.y - node.y;
          const distance = Math.hypot(dx, dy);
          const pull = pointer.current.active && distance < 138 ? (1 - distance / 138) * 0.46 : 0;
          const driftX = Math.sin(time / 58 + node.hy * 0.018) * (node.name ? 2.1 : 3.4);
          const driftY = Math.cos(time / 66 + node.hx * 0.014) * (node.name ? 1.5 : 2.5);
          node.vx = (node.vx + (node.hx + driftX - node.x) * 0.032 + dx / (distance || 1) * pull * (node.name ? 0.24 : 0.8)) * 0.88;
          node.vy = (node.vy + (node.hy + driftY - node.y) * 0.032 + dy / (distance || 1) * pull * (node.name ? 0.24 : 0.8)) * 0.88;
          node.x += node.vx;
          node.y += node.vy;
        }
        const follow = hover || (pointer.current.active ? pointer.current : restSpider);
        spider.vx = (spider.vx + (follow.x - spider.x) * 0.018) * 0.9;
        spider.vy = (spider.vy + (follow.y - spider.y) * 0.018 + 0.18) * 0.9;
        spider.x += spider.vx;
        spider.y += spider.vy;
        for (const shot of shots.current) shot.life -= delta * 0.55;
        shots.current = shots.current.filter(shot => shot.life > 0);
      }

      ctx.clearRect(0, 0, width, height);
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      const elapsed = pulseAt.current === null ? -1 : isPlaying ? (now - pulseAt.current) / 1000 : 0;
      const maxPulse = Math.hypot(width, height) * 0.55;
      const waveRadius = elapsed >= 0 ? Math.min(maxPulse, elapsed * maxPulse / 1.05) : -1;
      if (elapsed > 1.05) pulseAt.current = null;

      for (const [aIndex, bIndex] of edges) {
        const a = nodes[aIndex];
        const b = nodes[bIndex];
        const midX = (a.x + b.x) / 2;
        const midY = (a.y + b.y) / 2;
        const midDistance = Math.hypot(midX - center.x, midY - center.y);
        const inWave = waveRadius >= 0 && Math.abs(midDistance - waveRadius) < 22;
        const connectedToHover = hover === a || hover === b;
        const color = inWave || connectedToHover ? ((aIndex + bIndex) % 2 ? RED : BLUE) : "#94a1d2";
        const alpha = inWave || connectedToHover ? 0.92 : Math.min(a.depth, b.depth) * 0.3;
        strokeThread(a, b, color, inWave || connectedToHover ? 1.7 : 0.75, alpha, 5 * Math.min(a.depth, b.depth));
      }

      for (const shot of shots.current) {
        strokeThread(spider, shot, BLUE, 1.1, shot.life, 16);
        ctx.globalAlpha = shot.life;
        ctx.strokeStyle = RED;
        ctx.lineWidth = 1;
        ctx.beginPath();
        for (let ray = 0; ray < 8; ray++) {
          const angle = ray * Math.PI / 4;
          ctx.moveTo(shot.x, shot.y);
          ctx.lineTo(shot.x + Math.cos(angle) * 10, shot.y + Math.sin(angle) * 10);
        }
        ctx.stroke();
      }

      if (elapsed >= 0) {
        for (let band = 0; band < 3; band++) {
          const ringRadius = Math.max(3, waveRadius - band * 19);
          ctx.beginPath();
          ctx.arc(center.x, center.y, ringRadius, 0, Math.PI * 2);
          ctx.globalAlpha = Math.max(0.18, 0.82 - elapsed * 0.54 - band * 0.16);
          ctx.strokeStyle = band % 2 ? BLUE : RED;
          ctx.lineWidth = 1.4;
          ctx.shadowColor = band % 2 ? BLUE : RED;
          ctx.shadowBlur = 4;
          ctx.stroke();
        }
      }
      ctx.shadowBlur = 0;
      ctx.textAlign = "center";
      ctx.textBaseline = "alphabetic";
      ctx.font = `600 ${Math.max(11, Math.min(14, width * 0.027))}px system-ui, sans-serif`;
      for (const node of nodes) {
        const active = hover === node;
        ctx.globalAlpha = node.name ? 0.94 : node.depth * 0.5;
        ctx.fillStyle = node.name ? (node.kind === "project" ? RED : BLUE) : "#94a1d2";
        ctx.beginPath();
        ctx.arc(node.x, node.y, node.name ? (active ? 6 : 4.1) : node.depth * 1.9, 0, Math.PI * 2);
        ctx.shadowColor = node.kind === "project" ? RED : BLUE;
        ctx.shadowBlur = active ? 5 : 2;
        ctx.fill();
        if (active && node.name) {
          ctx.globalAlpha = 1;
          ctx.fillStyle = "#eef1ff";
          ctx.shadowBlur = 0;
          ctx.fillText(node.name, Math.max(58, Math.min(width - 58, node.x)), Math.max(16, node.y - 13), Math.max(90, width - 32));
        }
      }
      drawSpider();
      ctx.globalAlpha = 1;
      ctx.shadowBlur = 0;
    };

    const frame = (now: number) => {
      if (mobile && now - lastDraw < 1000 / 30) {
        if (playingRef.current && sectionVisibleRef.current && !document.hidden) frameRef.current = requestAnimationFrame(frame);
        else frameRef.current = 0;
        return;
      }
      draw(now);
      if (playingRef.current && sectionVisibleRef.current && !document.hidden) frameRef.current = requestAnimationFrame(frame);
      else frameRef.current = 0;
    };
    frameCallbackRef.current = frame;
    const startFrames = () => {
      if (playingRef.current && sectionVisibleRef.current && !document.hidden && !frameRef.current) {
        frameRef.current = requestAnimationFrame(frame);
      }
    };
    const stopFrames = () => {
      cancelAnimationFrame(frameRef.current);
      frameRef.current = 0;
    };
    const resize = () => {
      build();
      draw(performance.now());
    };
    resize();
    drawRef.current = draw;
    if (typeof ResizeObserver !== "undefined") {
      resizeObserver = new ResizeObserver(resize);
      resizeObserver.observe(canvas);
    } else window.addEventListener("resize", resize);
    const visibilityObserver = typeof IntersectionObserver !== "undefined"
      ? new IntersectionObserver(([entry]) => {
        sectionVisibleRef.current = entry.isIntersecting;
        if (entry.isIntersecting) startFrames();
        else stopFrames();
      }, { threshold: 0.01 })
      : null;
    if (visibilityObserver) visibilityObserver.observe(canvas);
    else sectionVisibleRef.current = true;
    const onVisibilityChange = () => {
      if (document.hidden) stopFrames();
      else startFrames();
    };
    document.addEventListener("visibilitychange", onVisibilityChange);
    startFrames();
    return () => {
      stopFrames();
      visibilityObserver?.disconnect();
      document.removeEventListener("visibilitychange", onVisibilityChange);
      resizeObserver?.disconnect();
      window.removeEventListener("resize", resize);
      drawRef.current = null;
    };
  }, [projectNames, skillNames]);

  useEffect(() => {
    if (playing) {
      if (sectionVisibleRef.current && !document.hidden && !frameRef.current) {
        frameRef.current = requestAnimationFrame(frameCallbackRef.current);
      }
    } else {
      cancelAnimationFrame(frameRef.current);
      frameRef.current = 0;
      drawRef.current?.(performance.now());
    }
  }, [playing]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const updatePointer = (event: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      pointer.current.x = event.clientX - rect.left;
      pointer.current.y = event.clientY - rect.top;
      pointer.current.active = true;
      pointer.current.moved ||= Math.hypot(event.clientX - pointer.current.startX, event.clientY - pointer.current.startY) > 7;
      hoverRef.current = nodesRef.current.find(node => node.name && Math.hypot(node.x - pointer.current.x, node.y - pointer.current.y) < 26) || null;
      drawRef.current?.(performance.now());
    };
    const pointerDown = (event: PointerEvent) => {
      pointer.current.down = true;
      pointer.current.moved = false;
      pointer.current.startX = event.clientX;
      pointer.current.startY = event.clientY;
      updatePointer(event);
    };
    const pointerUp = (event: PointerEvent) => {
      if (!pointer.current.down) return;
      updatePointer(event);
      const tap = !pointer.current.moved && Math.hypot(event.clientX - pointer.current.startX, event.clientY - pointer.current.startY) <= 7;
      pointer.current.down = false;
      if (tap) {
        const rect = canvas.getBoundingClientRect();
        const x = event.clientX - rect.left;
        const y = event.clientY - rect.top;
        const hit = nodesAtPoint(x, y);
        if (!hit) shots.current.push({ x, y, life: 1 });
        drawRef.current?.(performance.now());
      }
    };
    const pointerLeave = () => {
      pointer.current.down = false;
      pointer.current.active = false;
      hoverRef.current = null;
      drawRef.current?.(performance.now());
    };
    const nodesAtPoint = (x: number, y: number) => {
      return nodesRef.current.some(node => node.name && Math.hypot(node.x - x, node.y - y) < 19);
    };
    canvas.addEventListener("pointermove", updatePointer);
    canvas.addEventListener("pointerdown", pointerDown);
    canvas.addEventListener("pointerup", pointerUp);
    canvas.addEventListener("pointercancel", pointerLeave);
    canvas.addEventListener("pointerleave", pointerLeave);
    return () => {
      canvas.removeEventListener("pointermove", updatePointer);
      canvas.removeEventListener("pointerdown", pointerDown);
      canvas.removeEventListener("pointerup", pointerUp);
      canvas.removeEventListener("pointercancel", pointerLeave);
      canvas.removeEventListener("pointerleave", pointerLeave);
    };
  }, []);

  return (
    <div className="neural-art neural-interactive">
      <div className="neural-canvas">
        <canvas ref={canvasRef} className="spider-web-canvas" role="img"
          aria-label={`Interactive living web with ${projectNames.length} project nodes and ${skillNames.length} skill nodes`} />
      </div>
      <div className="neural-controls">
        <button type="button" onClick={fireSense}>Spider-Sense!</button>
        <button type="button" onClick={() => setPlaying(value => !value)} aria-pressed={!playing}>
          {playing ? "Pause" : "Play"}
        </button>
      </div>
      <p className="neural-caption">A neural web. Tap to wake the senses.</p>
    </div>
  );
}
