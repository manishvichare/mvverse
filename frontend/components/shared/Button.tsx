// components/shared/Button.tsx
import Link from "next/link";
import { ButtonHTMLAttributes, ReactNode } from "react";

type Variant = "primary" | "secondary" | "ghost";

interface BaseProps {
  variant?: Variant;
  children: ReactNode;
  className?: string;
}

const variantClasses: Record<Variant, string> = {
  primary: "bg-ink text-paper hover:bg-accent dark:bg-neutral-100 dark:text-neutral-900 dark:hover:bg-accent dark:hover:text-white",
  secondary: "bg-transparent border border-ink text-ink hover:bg-ink hover:text-paper dark:border-neutral-300 dark:text-neutral-100 dark:hover:bg-neutral-100 dark:hover:text-neutral-900",
  ghost: "bg-transparent text-ink hover:text-accent dark:text-neutral-100 dark:hover:text-accent",
};

const base =
  "inline-flex items-center justify-center gap-2 rounded-full px-5 py-2.5 text-sm font-medium transition-colors duration-150";

export function Button({
  variant = "primary",
  children,
  className = "",
  ...rest
}: BaseProps & ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button className={`${base} ${variantClasses[variant]} ${className}`} {...rest}>
      {children}
    </button>
  );
}

export function ButtonLink({
  href,
  variant = "primary",
  children,
  className = "",
  target,
  rel,
}: BaseProps & { href: string; target?: string; rel?: string }) {
  return (
    <Link
      href={href}
      target={target}
      rel={rel || (target === "_blank" ? "noreferrer noopener" : undefined)}
      className={`${base} ${variantClasses[variant]} ${className}`}
    >
      {children}
    </Link>
  );
}
