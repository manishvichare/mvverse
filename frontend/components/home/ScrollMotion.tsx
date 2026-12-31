"use client";

import { useEffect, useRef, type ReactNode } from "react";

export function ScrollMotion({ children, className = "portfolio-home" }: { children: ReactNode; className?: string }) {
  const container = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = container.current;
    if (!root) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const elements = Array.from(root.querySelectorAll<HTMLElement>("[data-scroll-reveal]"));
    let observer: IntersectionObserver | undefined;

    function setupReveals() {
      observer?.disconnect();
      elements.forEach(element => element.removeAttribute("data-reveal-state"));
      if (reduced.matches || !("IntersectionObserver" in window)) return;

      observer = new IntersectionObserver(entries => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            (entry.target as HTMLElement).dataset.revealState = "visible";
            observer?.unobserve(entry.target);
          }
        });
      }, { rootMargin: "0px 0px -8% 0px", threshold: 0.1 });

      elements.forEach(element => {
        // Keep content already on screen visible during hydration.
        if (element.getBoundingClientRect().top < window.innerHeight) return;
        element.dataset.revealState = "pending";
        observer?.observe(element);
      });
    }

    setupReveals();
    reduced.addEventListener("change", setupReveals);
    return () => {
      observer?.disconnect();
      reduced.removeEventListener("change", setupReveals);
      elements.forEach(element => element.removeAttribute("data-reveal-state"));
    };
  }, []);

  return (
    <div className={className} ref={container}>
      {children}
    </div>
  );
}
