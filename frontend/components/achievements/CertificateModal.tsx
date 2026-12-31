// components/achievements/CertificateModal.tsx
"use client";

import { useEffect, useState } from "react";
import Image from "@/components/PortfolioImage";
import type { Achievement } from "@/lib/types";

interface CertificateModalProps {
  certificate: Achievement | null;
  onClose: () => void;
}

export function CertificateModal({ certificate, onClose }: CertificateModalProps) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    if (certificate) {
      document.body.style.overflow = "hidden";
      window.addEventListener("keydown", handleKeyDown);
    }
    return () => {
      document.body.style.overflow = "auto";
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [certificate, onClose]);

  if (!certificate) return null;

  async function handleShare() {
    const url = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({
          title: certificate?.title,
          text: `Check out Manish Vichare's certificate in ${certificate?.title} issued by ${certificate?.issuer || "the listed issuer"}.`,
          url,
        });
        return;
      } catch {
        // Fallback to clipboard
      }
    }
    navigator.clipboard.writeText(certificate?.certificate_url || url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  }

  // Derive skill tags from description or title
  const tags: string[] = [];
  const textToScan = `${certificate.title} ${certificate.description || ""}`.toLowerCase();
  const candidates = [
    "PyTorch", "TensorFlow", "Deep Learning", "Machine Learning", "Neural Networks",
    "Computer Vision", "NLP", "Transformers", "LLMs", "Generative AI", "MLOps",
    "Data Science", "Python", "Cloud", "AWS", "Docker"
  ];
  for (const cand of candidates) {
    if (textToScan.includes(cand.toLowerCase()) && !tags.includes(cand)) {
      tags.push(cand);
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className="relative max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-white/10 bg-white p-6 shadow-2xl dark:bg-neutral-900 dark:border-neutral-800"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          onClick={onClose}
          aria-label="Close modal"
          className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-full bg-neutral-100 text-neutral-600 transition hover:bg-neutral-200 dark:bg-neutral-800 dark:text-neutral-300 dark:hover:bg-neutral-700"
        >
          ✕
        </button>

        {/* Certificate Image Preview */}
        {certificate.certificate_image_url ? (
          <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xl border border-neutral-200 bg-neutral-950/5 dark:border-neutral-800">
            <Image
              src={certificate.certificate_image_url}
              alt={certificate.title}
              fill
              className="object-contain"
              priority
            />
          </div>
        ) : (
          <div className="flex aspect-[16/10] w-full flex-col items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500/10 via-purple-500/5 to-cyan-500/10 border border-indigo-500/20 p-6 text-center">
            <span className="text-4xl">🎓</span>
            <p className="mt-3 font-display text-lg font-semibold text-ink dark:text-neutral-100">
              {certificate.title}
            </p>
            <p className="text-xs text-muted">{certificate.issuer}</p>
          </div>
        )}

        {/* Certificate Metadata */}
        <div className="mt-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              {certificate.certificate_url?.trim() && <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                <svg className="h-3.5 w-3.5" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.857-9.809a.75.75 0 00-1.214-.882l-3.483 4.79-1.88-1.88a.75.75 0 10-1.06 1.061l2.5 2.5a.75.75 0 001.137-.089l4-5.5z" clipRule="evenodd" />
                </svg>
                Verification link available
              </span>}
              {certificate.is_featured && (
                <span className="rounded-full bg-ai-violet/10 px-2.5 py-0.5 text-xs font-semibold text-ai-violet">
                  ⭐ Featured
                </span>
              )}
            </div>

            {certificate.issued_on && (
              <span className="text-xs font-mono text-muted">
                Issued: {new Date(certificate.issued_on).toLocaleDateString(undefined, { month: "short", year: "numeric" })}
              </span>
            )}
          </div>

          <h2 className="mt-3 font-display text-xl font-bold text-ink sm:text-2xl dark:text-neutral-50">
            {certificate.title}
          </h2>

          {certificate.issuer && (
            <p className="mt-1 text-sm font-medium text-accent dark:text-ai-violet">
              Issued by {certificate.issuer}
            </p>
          )}

          {certificate.description && (
            <p className="mt-3 text-sm leading-relaxed text-muted dark:text-neutral-300">
              {certificate.description}
            </p>
          )}

          {tags.length > 0 && (
            <div className="mt-4">
              <p className="text-xs font-medium uppercase tracking-wider text-muted mb-2">Related topics</p>
              <div className="flex flex-wrap gap-1.5">
                {tags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-md border border-border bg-neutral-50 px-2 py-0.5 text-xs font-mono text-ink dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-200"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Action buttons */}
          <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-border pt-4 dark:border-neutral-800">
            {certificate.certificate_url?.trim() && (
              <a
                href={certificate.certificate_url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-accent to-ai-violet px-5 py-2.5 text-sm font-semibold text-white shadow-md transition-all hover:opacity-95"
              >
                <span>View verification link</span>
              </a>
            )}

            <button
              type="button"
              onClick={handleShare}
              className="inline-flex items-center gap-2 rounded-xl border border-border bg-white px-4 py-2.5 text-sm font-medium text-ink transition hover:bg-neutral-50 dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-100 dark:hover:bg-neutral-700"
            >
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" />
              </svg>
              <span>{copied ? "Link Copied! ✓" : "Share Certificate"}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
