// components/home/Hero.tsx
import Link from "next/link";
import { ButtonLink } from "../shared/Button";
import { ProfileCard } from "./ProfileCard";
import type { About } from "@/lib/types";

interface HeroStats {
  projects: number;
  posts: number;
  skills: number;
  achievements: number;
}

export function Hero({ about, stats }: { about: About | null; stats: HeroStats }) {
  const name = about?.full_name || "Manish Vichare";

  return (
    <section className="relative overflow-hidden py-16 sm:py-24">
      <div className="relative mx-auto max-w-content px-6">
        <div className="grid grid-cols-1 items-center gap-14 lg:grid-cols-[1.2fr_0.8fr]">
          <div>
            {/* Status Pill */}
            <div className="inline-flex items-center gap-2 rounded-full border border-border bg-white/80 px-3.5 py-1.5 text-xs font-medium text-ink shadow-sm backdrop-blur-sm dark:border-neutral-800 dark:bg-neutral-900/80 dark:text-neutral-200">
              <span className="h-2 w-2 rounded-full bg-accent dark:bg-ai-violet" />
              <span>AI / ML Engineering Student</span>
            </div>

            {/* Main Headline */}
            <h1 className="mt-5 font-display text-4xl font-bold leading-[1.1] tracking-tight text-ink sm:text-6xl dark:text-neutral-50">
              Hi, I&apos;m <span className="bg-gradient-to-r from-accent via-ai-violet to-ai-cyan bg-clip-text text-transparent">{name}</span>
            </h1>

            <p className="mt-2 font-mono text-sm font-semibold uppercase tracking-wider text-accent dark:text-ai-violet">
              Artificial Intelligence &amp; Machine Learning Student
            </p>

            <p className="mt-5 max-w-xl text-base leading-relaxed text-muted sm:text-lg">
              {about?.tagline ||
                about?.bio ||
                "Building practical machine learning projects and developing skills in applied AI."}
            </p>
            {about?.education && (
              <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted">{about.education}</p>
            )}
            {about?.goals && (
              <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted">{about.goals}</p>
            )}

            {/* Quick Action CTAs */}
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <ButtonLink href="/projects">View projects →</ButtonLink>
              {about?.resume_url ? (
                <a href={about.resume_url} target="_blank" rel="noreferrer" className="inline-flex items-center rounded-xl border border-border bg-white px-5 py-2.5 text-sm font-semibold text-ink shadow-sm transition hover:border-accent/40 hover:bg-neutral-50 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-100 dark:hover:bg-neutral-800">
                  View résumé
                </a>
              ) : (
                <Link href="/about#resume" className="inline-flex items-center rounded-xl border border-border bg-white px-5 py-2.5 text-sm font-semibold text-ink shadow-sm transition hover:border-accent/40 hover:bg-neutral-50 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-100 dark:hover:bg-neutral-800">
                  Résumé details
                </Link>
              )}
              <Link href="/contact" className="inline-flex items-center rounded-xl px-4 py-2.5 text-sm font-semibold text-muted transition hover:text-ink dark:hover:text-neutral-100">Contact me</Link>
            </div>

            {(about?.github_url || about?.linkedin_url) && (
              <div className="mt-5 flex gap-4 text-sm font-medium text-muted">
                {about.github_url && <a href={about.github_url} target="_blank" rel="noreferrer" className="hover:text-accent dark:hover:text-ai-violet">GitHub</a>}
                {about.linkedin_url && <a href={about.linkedin_url} target="_blank" rel="noreferrer" className="hover:text-accent dark:hover:text-ai-violet">LinkedIn</a>}
              </div>
            )}

            {/* Profile counts */}
            <div className="mt-12 grid grid-cols-2 gap-4 sm:grid-cols-4 sm:gap-6 border-t border-border/80 pt-8 dark:border-neutral-800">
              {[
                { label: "Projects", value: stats.projects, suffix: "" },
                { label: "Technical Articles", value: stats.posts, suffix: "" },
                { label: "Skills", value: stats.skills, suffix: "" },
                { label: "Certificates", value: stats.achievements, suffix: "" },
              ].map((stat) => (
                <div key={stat.label}>
                  <p className="font-display text-3xl font-bold text-ink dark:text-neutral-50">
                    {stat.value}{stat.suffix}
                  </p>
                  <p className="mt-0.5 text-xs text-muted">{stat.label}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Profile image and short biography */}
          <div className="mx-auto w-full max-w-md lg:ml-auto">
            <ProfileCard profileImageUrl={about?.profile_image_url ?? null} name={name} profileSummary={about?.bio} />
          </div>
        </div>
      </div>
    </section>
  );
}
