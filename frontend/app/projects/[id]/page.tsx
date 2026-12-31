// app/projects/[id]/page.tsx
import Image from "@/components/PortfolioImage";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ButtonLink } from "@/components/shared/Button";
import { LiveDemoLink } from "@/components/projects/LiveDemoLink";
import { projectsApi } from "@/lib/api";
import type { Metadata } from "next";
import { pageSeo, seoDescription } from "@/lib/site-seo";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const project = /^\d+$/.test(id) ? await projectsApi.get(Number(id)).catch(() => null) : null;
  if (!project) return { robots: { index: false, follow: false } };
  return pageSeo(`/projects/${project.id}`, `${project.title} | Manish Vichare`,
    seoDescription(project.short_description || project.description, "Explore this project by Manish Vichare."));
}

export default async function ProjectDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const project = await projectsApi.get(Number(id)).catch(() => null);
  if (!project) notFound();

  const tech = project.tech_stack?.split(",").map((t) => t.trim()).filter(Boolean) ?? [];

  return (
    <div className="ai-grid-pattern min-h-screen pb-24 pt-10">
      <div className="mx-auto max-w-content px-6">
        <div className="mb-6">
          <Link
            href="/projects"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-accent transition hover:underline dark:text-ai-violet"
          >
            <span>←</span> Back to Projects
          </Link>
        </div>

        {project.cover_image_url && (
          <div className="relative aspect-video w-full overflow-hidden rounded-2xl border border-border bg-neutral-950 shadow-lg dark:border-neutral-800">
            <Image src={project.cover_image_url} alt={project.title} fill className="object-cover" priority />
          </div>
        )}

        <div className="mt-8 flex flex-wrap items-start justify-between gap-6">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-accent/10 px-3 py-1 text-xs font-semibold text-accent dark:bg-ai-violet/15 dark:text-ai-violet">
              <span>Project</span>
            </div>
            <h1 className="project-title mt-3 font-display text-3xl font-bold tracking-tight sm:text-5xl">
              {project.title}
            </h1>

            {tech.length > 0 && (
              <div className="mt-4 flex flex-wrap gap-2">
                {tech.map((t) => (
                  <span
                    key={t}
                    className="project-tag"
                  >
                    {t}
                  </span>
                ))}
              </div>
            )}
          </div>

          <div className="flex flex-wrap gap-3">
            {project.demo_url && (
              <LiveDemoLink href={project.demo_url} />
            )}
            {project.repo_url && (
              <ButtonLink href={project.repo_url} variant="secondary" target="_blank">
                View GitHub Repo
              </ButtonLink>
            )}
          </div>
        </div>

        {project.description && (
          <div className="mt-10 max-w-3xl rounded-2xl border border-border bg-white/70 p-6 backdrop-blur-sm sm:p-8 dark:border-neutral-800 dark:bg-neutral-900/70">
            <h2 className="font-display text-lg font-bold text-ink dark:text-neutral-50">Project details</h2>
            <div className="mt-4 space-y-4 text-sm leading-relaxed text-muted dark:text-neutral-300">
              {project.description.split(/\n+/).filter((line) => line.trim()).map((line, index) => {
                const section = line.match(/^(Problem|My contribution|Approach|Results):\s*(.*)$/i);
                return section ? (
                  <section key={index}>
                    <h3 className="font-semibold text-ink dark:text-neutral-100">{section[1]}</h3>
                    {section[2] && <p className="mt-1 whitespace-pre-line">{section[2]}</p>}
                  </section>
                ) : <p key={index} className="whitespace-pre-line">{line}</p>;
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
