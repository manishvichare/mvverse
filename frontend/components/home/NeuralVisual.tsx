"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import { Component, useEffect, useRef, useState, type ReactNode } from "react";

function BrainFallback() {
  return <Image className="brain-fallback" src="/images/neon-ai-brain.svg" alt="Blue and pink neural brain" width={800} height={570} unoptimized />;
}

class BrainBoundary extends Component<{ children: ReactNode; onFailure: () => void }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch() { this.props.onFailure(); }
  render() { return this.state.failed ? <BrainFallback /> : this.props.children; }
}

const BrainScene = dynamic(() => import("./BrainScene"), {
  ssr: false,
  loading: () => <BrainFallback />,
});

export function NeuralVisual() {
  const container = useRef<HTMLDivElement>(null);
  const fire = useRef(0);
  const [ready, setReady] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [reduced, setReduced] = useState(false);
  const [mobile, setMobile] = useState(false);
  const [visible, setVisible] = useState(true);
  const [nearViewport, setNearViewport] = useState(false);
  const [tabVisible, setTabVisible] = useState(true);
  const [webglAvailable, setWebglAvailable] = useState<boolean | null>(null);

  useEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const small = window.matchMedia("(max-width: 767px)");
    const updateMotion = () => { setReduced(motion.matches); setPlaying(!motion.matches); };
    const updateSize = () => setMobile(small.matches);
    const updateTab = () => setTabVisible(!document.hidden);
    // Three.js requires WebGL 2. Keep the illustration visible if the device cannot create it.
    let supported = false;
    try {
      const probe = document.createElement("canvas").getContext("webgl2");
      supported = !!probe;
      probe?.getExtension("WEBGL_lose_context")?.loseContext();
    } catch { /* Some browsers disable WebGL. */ }
    setWebglAvailable(supported);
    const element = container.current;
    const onContextLost = () => setWebglAvailable(false);
    element?.addEventListener("webglcontextlost", onContextLost, true);
    updateMotion(); updateSize(); updateTab(); setReady(true);
    motion.addEventListener("change", updateMotion);
    small.addEventListener("change", updateSize);
    document.addEventListener("visibilitychange", updateTab);
    const observer = typeof IntersectionObserver === "undefined" ? null : new IntersectionObserver(
      ([entry]) => setVisible(entry.isIntersecting), { threshold: 0.05 },
    );
    const loadObserver = typeof IntersectionObserver === "undefined" ? null : new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) { setNearViewport(true); loadObserver?.disconnect(); }
      }, { rootMargin: "200px" },
    );
    if (!loadObserver) setNearViewport(true);
    if (container.current) observer?.observe(container.current);
    if (container.current) loadObserver?.observe(container.current);
    return () => {
      observer?.disconnect();
      loadObserver?.disconnect();
      motion.removeEventListener("change", updateMotion);
      small.removeEventListener("change", updateSize);
      document.removeEventListener("visibilitychange", updateTab);
      element?.removeEventListener("webglcontextlost", onContextLost, true);
    };
  }, []);

  return (
    <div className="neural-art neural-interactive" ref={container}>
      <div className={`neural-canvas${ready && webglAvailable ? " neural-canvas--webgl" : ""}`} aria-label="Interactive 3D neural brain">
        {ready && webglAvailable && nearViewport ? (
          <BrainBoundary onFailure={() => setWebglAvailable(false)}>
            <BrainScene mobile={mobile} playing={playing} reduced={reduced}
              active={visible && tabVisible} fire={fire} />
          </BrainBoundary>
        ) : <BrainFallback />}
      </div>
      {webglAvailable === false && <p className="neural-fallback-note">3D preview is unavailable on this device.</p>}
      <div className="neural-controls" hidden={webglAvailable === false}>
        <button type="button" onClick={() => { fire.current++; }}>Fire neurons</button>
        <button type="button" onClick={() => setPlaying(value => !value)} aria-pressed={!playing}>
          {playing ? "Pause" : "Play"}
        </button>
      </div>
    </div>
  );
}
