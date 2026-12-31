import Link from "next/link";
import type { About, Achievement, JourneyItem } from "@/lib/types";

export function JourneyCertificates({
  about,
  journey,
  achievements,
}: {
  about: About | null;
  journey: JourneyItem[];
  achievements: Achievement[];
}) {
  const milestones = [...journey]
    .sort((a, b) => (a.display_order ?? 0) - (b.display_order ?? 0))
    .slice(0, 2);
  const certificates = achievements.slice(0, 3);

  return (
    <section className="border-t border-border py-16 dark:border-neutral-800">
      <div className="mx-auto max-w-content px-6">
        <div className="grid gap-10 lg:grid-cols-2">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-accent dark:text-ai-violet">Education &amp; journey</p>
            <h2 className="mt-1 font-display text-2xl font-bold text-ink sm:text-3xl dark:text-neutral-50">Learning and experience</h2>
            {about?.education && <p className="mt-4 whitespace-pre-line text-sm leading-relaxed text-muted">{about.education}</p>}
            {milestones.length > 0 ? <ul className="mt-5 space-y-4">{milestones.map((item) => <li key={item.id} className="border-l-2 border-accent/30 pl-4 dark:border-ai-violet/40">
              <h3 className="font-semibold text-ink dark:text-neutral-100">{item.title}</h3>
              <p className="text-sm text-muted">{[item.organization, item.is_ongoing ? "Current" : ""].filter(Boolean).join(" · ")}</p>
              {item.description && <p className="mt-1 text-sm text-muted">{item.description}</p>}
            </li>)}</ul> : !about?.education && <p className="mt-4 text-sm text-muted">Education and experience details will appear here when added to the profile.</p>}
            <Link href="/journey" className="mt-5 inline-flex text-sm font-semibold text-accent hover:underline dark:text-ai-violet">View full journey →</Link>
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-accent dark:text-ai-violet">Certificates</p>
            <h2 className="mt-1 font-display text-2xl font-bold text-ink sm:text-3xl dark:text-neutral-50">Selected credentials</h2>
            {certificates.length > 0 ? <ul className="mt-5 divide-y divide-border rounded-2xl border border-border bg-white dark:divide-neutral-800 dark:border-neutral-800 dark:bg-neutral-900">
              {certificates.map((item) => <li key={item.id} className="flex items-start justify-between gap-4 px-4 py-4">
                <div><h3 className="text-sm font-semibold text-ink dark:text-neutral-100">{item.title}</h3><p className="mt-1 text-xs text-muted">{item.issuer || "Certificate"}</p></div>
                {item.certificate_url && <a href={item.certificate_url} target="_blank" rel="noreferrer" className="shrink-0 text-xs font-semibold text-accent hover:underline dark:text-ai-violet">Verify</a>}
              </li>)}
            </ul> : <p className="mt-4 text-sm text-muted">Certificates will appear here when added.</p>}
            <Link href="/achievements" className="mt-5 inline-flex text-sm font-semibold text-accent hover:underline dark:text-ai-violet">View all certificates →</Link>
          </div>
        </div>
      </div>
    </section>
  );
}
