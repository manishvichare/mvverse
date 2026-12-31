// app/admin/analytics/page.tsx
"use client";

import { useEffect, useState } from "react";
import { analyticsApi } from "@/lib/api";
import type { AnalyticsSummary } from "@/lib/types";

export default function AdminAnalyticsPage() {
  const [stats, setStats] = useState<AnalyticsSummary | null>(null);

  useEffect(() => {
    analyticsApi.get().then(setStats).catch(() => setStats(null));
  }, []);

  return (
    <div>
      <h1 className="font-display text-2xl font-semibold text-ink">Analytics</h1>
      <p className="mt-1 text-sm text-muted">
        Lightweight content counts today. Wire up a visitor/page-view tracker on the backend to add
        traffic charts here.
      </p>

      {stats ? (
        <dl className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
          {Object.entries(stats).map(([key, value]) => (
            <div key={key} className="rounded-xl border border-border bg-white p-5">
              <dt className="text-xs uppercase tracking-wide text-muted">{key.replace(/_/g, " ")}</dt>
              <dd className="mt-1 text-2xl font-semibold text-ink">{value}</dd>
            </div>
          ))}
        </dl>
      ) : (
        <p className="mt-8 text-muted">Loading…</p>
      )}
    </div>
  );
}
