export function LiveDemoLink({ href }: { href: string }) {
  return (
    <a className="live-demo-link" href={href} target="_blank" rel="noopener noreferrer">
      <svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
        <path d="M6.5 4.2a1 1 0 0 0-1.5.86v9.88a1 1 0 0 0 1.5.86l8.2-4.94a1 1 0 0 0 0-1.72L6.5 4.2Z" />
      </svg>
      Live Demo
      <span className="sr-only"> (opens in a new tab)</span>
    </a>
  );
}
