"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

const links = [
  { href: "/#work", label: "Projects" },
  { href: "/#technical-notes", label: "Blog" },
  { href: "/skills", label: "Skills" },
  { href: "/about", label: "About" },
];

export function Navbar() {
  const pathname = usePathname();
  const progress = useRef<HTMLSpanElement>(null);
  const verticalProgress = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const line = progress.current;
    if (!line) return;
    let frame = 0;
    function update() {
      frame = 0;
      if (!line) return;
      const distance = document.documentElement.scrollHeight - window.innerHeight;
      const fraction = distance > 0 ? Math.min(1, Math.max(0, window.scrollY / distance)) : 0;
      line.style.transform = `scaleX(${fraction})`;
      if (verticalProgress.current) verticalProgress.current.style.transform = `scaleY(${fraction})`;
    }
    function schedule() {
      if (!frame) frame = window.requestAnimationFrame(update);
    }
    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    const observer = typeof ResizeObserver !== "undefined" ? new ResizeObserver(schedule) : undefined;
    observer?.observe(document.body);
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      observer?.disconnect();
    };
  }, [pathname]);

  const renderLinks = () => (
    <>
      {links.map(link => (
        <Link key={link.href} href={link.href}
          aria-current={pathname === link.href ? "page" : undefined}>{link.label}</Link>
      ))}
      <Link href="/contact" aria-current={pathname === "/contact" ? "page" : undefined}>Contact</Link>
    </>
  );
  return (
    <header className="portfolio-header">
      <nav className="portfolio-nav" aria-label="Main navigation">
        <Link href="/" className="portfolio-brand" onClick={() => {
          const menu = document.querySelector<HTMLDetailsElement>(".mobile-navigation");
          if (menu) menu.open = false;
        }}>
          <span className="brand-mark" aria-hidden="true">
            <svg viewBox="12 12 86 86" fill="none" className="brand-brain">
              <g stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M55 29c-8-11-23-4-24 5-11 1-16 13-11 21-6 10 1 22 12 23 5 13 19 14 23 5 5 9 20 7 24-4 13-2 18-15 12-24 5-10-1-20-12-23-3-11-17-13-24-3z M55 29v54" />
                <path d="M32 36c10 2 13 10 11 17m-23 2c12-5 21 0 24 9m-12 14c4-8 12-11 17-10m30-34c-10 2-13 10-11 17m23 4c-12-5-21 0-24 9m12 14c-4-8-12-11-17-10" />
              </g>
              <circle cx="55" cy="55" r="4.5" fill="#FF2D95" />
            </svg>
          </span>
          <span className="brand-name">Manish Vichare</span>
        </Link>
        <div className="nav-links desktop-navigation">{renderLinks()}</div>
        <details className="mobile-navigation" onClick={event => {
          if ((event.target as Element).closest("a")) event.currentTarget.open = false;
        }}>
          <summary className="menu-toggle" aria-label="Navigation menu">
            <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M4 6h16M4 12h16M4 18h16" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
            </svg>
          </summary>
          <div className="nav-links mobile-nav-links">{renderLinks()}</div>
        </details>
      </nav>
      <span className="nav-scroll-progress" ref={progress} aria-hidden="true" />
      <span className="vertical-scroll-progress" ref={verticalProgress} aria-hidden="true" />
    </header>
  );
}


