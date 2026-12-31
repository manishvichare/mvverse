// app/achievements/page.tsx
import { CertificatesGallery } from "@/components/achievements/CertificatesGallery";
import { achievementsApi } from "@/lib/api";
import { pageSeo } from "@/lib/site-seo";

export const metadata = pageSeo("/achievements", "Certificates & Credentials — Manish Vichare", "Certificates and professional recognitions earned by Manish Vichare.");

export default async function AchievementsPage() {
  const achievements = await achievementsApi.list().catch(() => []);

  const totalCertificates = achievements.length;
  const verifiedCount = achievements.filter((a) => a.certificate_url?.trim()).length;

  return (
    <div className="ai-grid-pattern min-h-screen pb-24 pt-12">
      <div className="mx-auto max-w-content px-6">
        {/* Header */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-accent/20 bg-accent/5 px-3 py-1 text-xs font-semibold text-accent dark:border-ai-violet/30 dark:bg-ai-violet/10 dark:text-ai-violet">
              <span>Certificates</span>
            </div>
            <h1 className="mt-3 font-display text-3xl font-bold tracking-tight text-ink sm:text-5xl dark:text-neutral-50">
              Certificates &amp; achievements
            </h1>
            <p className="mt-2 max-w-2xl text-base text-muted">
              Certificates and recognitions. Verification links are provided where available.
            </p>
          </div>

          {/* Quick Metrics */}
          <div className="flex items-center gap-6 rounded-2xl border border-border bg-white/80 p-4 backdrop-blur-sm dark:border-neutral-800 dark:bg-neutral-900/80">
            <div>
              <p className="font-display text-2xl font-bold text-ink dark:text-neutral-50">{totalCertificates}</p>
              <p className="text-xs text-muted">Total Earned</p>
            </div>
            <div className="h-8 w-px bg-border dark:bg-neutral-800" />
            <div>
              <p className="font-display text-2xl font-bold text-emerald-500">{verifiedCount}</p>
              <p className="text-xs text-muted">Verified Links</p>
            </div>
          </div>
        </div>

        {/* Gallery */}
        <div className="mt-12">
          <CertificatesGallery achievements={achievements} />
        </div>
      </div>
    </div>
  );
}
