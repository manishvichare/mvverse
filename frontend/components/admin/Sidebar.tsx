// components/admin/Sidebar.tsx
"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { clearToken } from "@/lib/auth";

const links = [
  { href: "/admin", label: "Overview" },
  { href: "/admin/projects", label: "Projects" },
  { href: "/admin/blogs", label: "Blogs" },
  { href: "/admin/skills", label: "Skills" },
  { href: "/admin/about", label: "About" },
  { href: "/admin/messages", label: "Messages" },
  { href: "/admin/comments", label: "Blog discussions" },
  { href: "/admin/analytics", label: "Analytics" },
  { href: "/admin/settings", label: "Account settings" },
];

export function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();

  function handleLogout() {
    clearToken();
    router.push("/admin/login");
  }

  return (
    <aside className="flex h-screen w-60 flex-col border-r border-border bg-white">
      <div className="border-b border-border px-6 py-5">
        <Link href="/admin" className="font-display text-lg font-semibold text-ink">
          MVVerse Admin
        </Link>
      </div>
      <nav className="flex-1 space-y-1 overflow-y-auto p-4">
        {links.map((link) => {
          const active = pathname === link.href;
          return (
            <Link
              key={link.href}
              href={link.href}
              className={`block rounded-lg px-3 py-2 text-sm transition-colors ${
                active ? "bg-accent-light text-accent-dark" : "text-muted hover:bg-paper hover:text-ink"
              }`}
            >
              {link.label}
            </Link>
          );
        })}
      </nav>
      <div className="border-t border-border p-4">
        <button
          onClick={handleLogout}
          className="w-full rounded-lg px-3 py-2 text-left text-sm text-muted hover:bg-paper hover:text-ink"
        >
          Log out
        </button>
      </div>
    </aside>
  );
}
