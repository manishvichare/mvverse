// components/achievements/CertificatesGallery.tsx
"use client";

import { useState } from "react";
import Image from "@/components/PortfolioImage";
import type { Achievement } from "@/lib/types";
import { CertificateModal } from "./CertificateModal";

interface CertificatesGalleryProps {
  achievements: Achievement[];
}

export function CertificatesGallery({ achievements }: CertificatesGalleryProps) {
  const [selectedCertificate, setSelectedCertificate] = useState<Achievement | null>(null);
  const [search, setSearch] = useState("");
  const [activeIssuer, setActiveIssuer] = useState("All");

  // Extract unique issuers
  const issuers = ["All", ...Array.from(new Set(achievements.map((a) => a.issuer).filter(Boolean) as string[]))];

  const filtered = achievements.filter((item) => {
    const matchesSearch =
      item.title.toLowerCase().includes(search.toLowerCase()) ||
      (item.description && item.description.toLowerCase().includes(search.toLowerCase())) ||
      (item.issuer && item.issuer.toLowerCase().includes(search.toLowerCase()));

    const matchesIssuer = activeIssuer === "All" || item.issuer === activeIssuer;
    return matchesSearch && matchesIssuer;
  });

  return (
    <div className="space-y-8">
      {/* Search & Issuer Filter Bar */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative max-w-sm flex-1">
          <input
            type="text"
            placeholder="Search certificates, skills, topics..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-xl border border-border bg-white py-2 pl-9 pr-4 text-sm text-ink placeholder:text-muted focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-100"
          />
          <svg
            className="absolute left-3 top-2.5 h-4 w-4 text-muted"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
        </div>

        {issuers.length > 2 && (
          <div className="flex flex-wrap items-center gap-1.5">
            {issuers.map((issuer) => (
              <button
                key={issuer}
                onClick={() => setActiveIssuer(issuer)}
                className={`rounded-lg px-3 py-1 text-xs font-medium transition ${
                  activeIssuer === issuer
                    ? "bg-accent text-white shadow-sm"
                    : "border border-border bg-white text-muted hover:text-ink dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-300"
                }`}
              >
                {issuer}
              </button>
            ))}
          </div>
        )}
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border p-12 text-center text-muted dark:border-neutral-800">
          <p className="text-base">No certificates found matching your criteria.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((item) => (
            <article
              key={item.id}
              className="group overflow-hidden rounded-2xl border border-border bg-white transition-all duration-300 hover:-translate-y-1 hover:border-accent/40 hover:shadow-xl dark:border-neutral-800 dark:bg-neutral-900 dark:hover:border-ai-violet/50"
            >
              {/* Image thumbnail / placeholder */}
              <div className="relative aspect-[16/10] w-full overflow-hidden bg-neutral-100 dark:bg-neutral-950">
                {item.certificate_image_url ? (
                  <Image
                    src={item.certificate_image_url}
                    alt={item.title}
                    fill
                    className="object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                ) : (
                  <div className="flex h-full w-full flex-col items-center justify-center p-4 text-center">
                    <span className="text-3xl">📜</span>
                    <span className="mt-2 text-xs font-medium text-muted">{item.issuer || "Certificate"}</span>
                  </div>
                )}

                {item.certificate_url?.trim() && <div className="absolute right-3 top-3">
                  <span className="inline-flex items-center gap-1 rounded-full bg-black/60 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-400 backdrop-blur-md">
                    <svg className="h-3 w-3" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.857-9.809a.75.75 0 00-1.214-.882l-3.483 4.79-1.88-1.88a.75.75 0 10-1.06 1.061l2.5 2.5a.75.75 0 001.137-.089l4-5.5z" clipRule="evenodd" />
                    </svg>
                    Verified
                  </span>
                </div>}
              </div>

              {/* Card body */}
              <div className="p-5">
                <div className="flex items-center justify-between text-xs text-muted">
                  <span className="font-medium text-accent dark:text-ai-violet">{item.issuer || "Certificate"}</span>
                  {item.issued_on && (
                    <span>{new Date(item.issued_on).toLocaleDateString(undefined, { month: "short", year: "numeric" })}</span>
                  )}
                </div>

                <h3 className="mt-2 font-display text-base font-semibold leading-snug text-ink transition-colors group-hover:text-accent dark:text-neutral-100 dark:group-hover:text-ai-violet">
                  {item.title}
                </h3>

                {item.description && (
                  <p className="mt-1.5 text-xs text-muted line-clamp-2">
                    {item.description}
                  </p>
                )}

                <div className="mt-4 flex items-center justify-between border-t border-border/70 pt-3 dark:border-neutral-800">
                  <button type="button" onClick={() => setSelectedCertificate(item)} className="text-xs font-semibold text-accent hover:underline dark:text-ai-violet">View certificate</button>
                  {item.certificate_url?.trim() ? (
                    <a href={item.certificate_url} target="_blank" rel="noreferrer" className="text-xs font-semibold text-muted hover:text-ink dark:hover:text-neutral-100">Verify</a>
                  ) : <span className="text-xs text-muted">Preview</span>}
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Detail Modal */}
      <CertificateModal
        certificate={selectedCertificate}
        onClose={() => setSelectedCertificate(null)}
      />
    </div>
  );
}
