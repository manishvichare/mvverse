"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { analyticsApi } from "@/lib/api";
import type { AnalyticsSummary } from "@/lib/types";

const sections = [
  { href: "/admin/projects", title: "Projects", description: "Add project details, images and links." },
  { href: "/admin/blogs", title: "Technical Blogs", description: "Write drafts, publish and update articles." },
  { href: "/admin/about", title: "Profile", description: "Update your biography and contact details." },
  { href: "/admin/skills", title: "Skills", description: "Organize your technical skills." },
  { href: "/admin/messages", title: "Messages", description: "Read messages from visitors." },
  { href: "/admin/comments", title: "Blog discussions", description: "Review, approve or remove visitor comments." },
  { href: "/admin/analytics", title: "Analytics", description: "View current projects, blog and message counts." },
  { href: "/admin/settings", title: "Account settings", description: "View your signed-in admin account details." },
];

export default function AdminOverviewPage() {
  const [stats, setStats] = useState<AnalyticsSummary | null>(null);

  useEffect(() => {
    analyticsApi.get().then(setStats).catch(() => setStats(null));
  }, []);

  return (
    <div>
      <h1 className="font-display text-2xl font-semibold text-ink">Content dashboard</h1>
      <p className="mt-1 text-sm text-muted">Manage your portfolio from one place.</p>
      <div className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          ["Projects", stats?.total_projects],
          ["Blog posts", stats?.total_blogs],
          ["Published posts", stats?.published_blogs],
          ["New messages", stats?.new_messages],
        ].map(([label, value]) => (
          <div key={label} className="rounded-xl border border-border bg-white p-4">
            <p className="text-2xl font-semibold text-ink">{value ?? "—"}</p>
            <p className="text-sm text-muted">{label}</p>
          </div>
        ))}
      </div>
      <h2 className="mt-8 text-lg font-semibold text-ink">Manage content</h2>
      <div className="mt-3 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {sections.map(section => (
          <Link key={section.href} href={section.href} className="rounded-xl border border-border bg-white p-5 transition hover:border-accent">
            <h3 className="font-semibold text-ink">{section.title} </h3>
            <p className="mt-1 text-sm text-muted">{section.description}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
