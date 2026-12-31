// app/journey/page.tsx
import Link from "next/link";
import { journeyApi } from "@/lib/api";
import type { JourneyItem } from "@/lib/types";
import { pageSeo } from "@/lib/site-seo";

export const metadata = pageSeo("/journey", "Journey & Internships — Manish Vichare", "Education, experience, hackathons and technical milestones of Manish Vichare.");

export default async function JourneyPage() {
  const items: JourneyItem[] = await journeyApi.list().catch(() => []);

  // Sort items: ongoing first, then by date/display_order
  const sorted = [...items].sort((a, b) => {
    if (a.is_ongoing && !b.is_ongoing) return -1;
    if (!a.is_ongoing && b.is_ongoing) return 1;
    return (a.display_order ?? 0) - (b.display_order ?? 0);
  });

  return (
    <div className="ai-grid-pattern min-h-screen pb-24 pt-12">
      <div className="mx-auto max-w-4xl px-6">
        {/* Header */}
        <div className="text-center max-w-2xl mx-auto mb-14">
          <div className="inline-flex items-center gap-2 rounded-full border border-accent/20 bg-accent/5 px-3 py-1 text-xs font-semibold text-accent dark:border-ai-violet/30 dark:bg-ai-violet/10 dark:text-ai-violet">
            <span>🚀</span> Career Milestones &amp; Experience
          </div>
          <h1 className="mt-3 font-display text-3xl font-bold tracking-tight text-ink sm:text-5xl dark:text-neutral-50">
            Work Experience &amp; Journey
          </h1>
          <p className="mt-2 text-sm sm:text-base text-muted">
            A timeline of education, experience, and other milestones.
          </p>
        </div>

        {sorted.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border p-12 text-center text-muted dark:border-neutral-800">
            <p className="text-base">No journey milestones added yet.</p>
          </div>
        ) : (
          <div className="relative border-l-2 border-border pl-6 sm:pl-10 space-y-12 dark:border-neutral-800 ml-4 sm:ml-6">
            {sorted.map((item) => {
              const startDate = item.start_date
                ? new Date(item.start_date).toLocaleDateString(undefined, { month: "short", year: "numeric" })
                : "";
              const endDate = item.is_ongoing
                ? "Present"
                : item.end_date
                ? new Date(item.end_date).toLocaleDateString(undefined, { month: "short", year: "numeric" })
                : "";

              return (
                <div key={item.id} className="relative group">
                  {/* Glowing Node on Timeline */}
                  <div
                    className={`absolute -left-[31px] sm:-left-[47px] top-1.5 flex h-7 w-7 items-center justify-center rounded-full border-2 bg-white text-xs shadow-sm transition-transform duration-200 group-hover:scale-125 dark:bg-neutral-900 ${
                      item.is_ongoing
                        ? "border-emerald-500 text-emerald-500 dark:border-emerald-400"
                        : "border-accent text-accent dark:border-ai-violet dark:text-ai-violet"
                    }`}
                  >
                    {item.icon ? (
                      <span>{item.icon}</span>
                    ) : item.is_ongoing ? (
                      <span className="h-2.5 w-2.5 rounded-full bg-emerald-500 animate-ping" />
                    ) : (
                      <span className="h-2 w-2 rounded-full bg-accent dark:bg-ai-violet" />
                    )}
                  </div>

                  {/* Milestone Card */}
                  <div className="glass-card overflow-hidden rounded-2xl p-6 shadow-sm transition-all duration-300 hover:border-accent/40 hover:shadow-lg dark:hover:border-ai-violet/40">
                    <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="font-display text-xl font-bold text-ink dark:text-neutral-50">
                            {item.title}
                          </h3>
                          {item.is_ongoing && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                              Current Role
                            </span>
                          )}
                        </div>

                        {item.organization && (
                          <p className="mt-1 text-sm font-semibold text-accent dark:text-ai-violet">
                            🏢 {item.organization}
                          </p>
                        )}
                      </div>

                      {(startDate || endDate) && (
                        <span className="inline-block rounded-lg bg-neutral-100 px-3 py-1 text-xs font-mono font-medium text-muted dark:bg-neutral-800 dark:text-neutral-300">
                          {startDate} {startDate && endDate ? "—" : ""} {endDate}
                        </span>
                      )}
                    </div>

                    {item.description && (
                      <div className="mt-4 text-sm leading-relaxed text-muted dark:text-neutral-300 whitespace-pre-line">
                        {item.description}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Bottom CTA to contact or resume */}
        <div className="mt-16 text-center">
          <div className="inline-flex items-center gap-4 rounded-2xl border border-border bg-white/70 p-6 backdrop-blur-sm dark:border-neutral-800 dark:bg-neutral-900/70">
            <div className="text-left">
              <h4 className="font-display text-base font-bold text-ink dark:text-neutral-50">
                Want to get in touch?
              </h4>
              <p className="text-xs text-muted">
                Reach out to discuss a project, opportunity, or question.
              </p>
            </div>
            <Link
              href="/contact"
              className="rounded-xl bg-accent px-5 py-2.5 text-xs font-semibold text-white shadow transition hover:bg-accent-dark dark:bg-ai-violet dark:hover:opacity-90"
            >
              Get in Touch →
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
