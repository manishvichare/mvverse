"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";

const links = [
  { href: "/#work", label: "Projects" },
  { href: "/#technical-notes", label: "Blog" },
  { href: "/skills", label: "Skills" },
  { href: "/about", label: "About" },
];

export function Navbar() {
  const pathname = usePathname();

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
            <Image
              src="/logo-full.png"
              alt=""
              width={44}
              height={44}
              className="brand-photo-image"
            />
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
    </header>
  );
}


