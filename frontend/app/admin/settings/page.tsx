// app/admin/settings/page.tsx
"use client";

import { useEffect, useState } from "react";
import { authApi } from "@/lib/api";
import type { User } from "@/lib/types";

export default function AdminSettingsPage() {
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    authApi.me().then((u) => setUser(u as User)).catch(() => setUser(null));
  }, []);

  return (
    <div>
      <h1 className="font-display text-2xl font-semibold text-ink">Settings</h1>
      <p className="mt-1 text-sm text-muted">Account details for the signed-in admin.</p>

      <div className="mt-6 max-w-md rounded-xl border border-border bg-white p-6">
        {user ? (
          <dl className="space-y-3 text-sm">
            <div>
              <dt className="text-muted">Name</dt>
              <dd className="text-ink">{user.full_name || "—"}</dd>
            </div>
            <div>
              <dt className="text-muted">Email</dt>
              <dd className="text-ink">{user.email}</dd>
            </div>
            <div>
              <dt className="text-muted">Account created</dt>
              <dd className="text-ink">{new Date(user.created_at).toLocaleDateString()}</dd>
            </div>
          </dl>
        ) : (
          <p className="text-muted">Loading…</p>
        )}
      </div>

      <p className="mt-6 text-xs text-muted">
        Password changes and site-level configuration aren&apos;t wired up yet — add a route on the
        backend (e.g. <code>PUT /api/auth/me</code>) when you need them.
      </p>
    </div>
  );
}
