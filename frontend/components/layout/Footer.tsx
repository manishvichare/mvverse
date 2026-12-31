import Link from "next/link";

export function Footer() {
  return (
    <footer className="portfolio-footer">
      <div className="portfolio-container footer-inner">
        <div><strong>Manish Vichare</strong></div>
        <div className="footer-links">
          <Link href="/blog">Writing</Link>
          <Link href="/skills">Skills</Link>
          <Link href="/about">About</Link>
          <Link href="/contact">Contact</Link>
        </div>
        <span>© {new Date().getFullYear()} Manish Vichare</span>
      </div>
    </footer>
  );
}
