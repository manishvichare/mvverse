// components/projects/ProjectCard.tsx
import Image from "@/components/PortfolioImage";
import Link from "next/link";
import type { Project } from "@/lib/types";
import { LiveDemoLink } from "./LiveDemoLink";

export function ProjectCard({ project }: { project: Project }) {
  const tech = project.tech_stack?.split(",").map((t) => t.trim()).filter(Boolean) ?? [];

  return (
    <div className="group overflow-hidden rounded-2xl border border-border bg-white transition-all duration-300 hover:-translate-y-1 hover:border-accent/40 hover:shadow-xl dark:border-neutral-800 dark:bg-neutral-900 dark:hover:border-ai-violet/40">
      <Link href={`/projects/${project.id}`} className="block">
        <div className="relative aspect-video w-full overflow-hidden bg-neutral-950">
          {project.cover_image_url ? (
            <Image
              src={project.cover_image_url}
              alt={project.title}
              fill
              className="object-cover transition-transform duration-500 group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-indigo-950 via-neutral-900 to-purple-950 p-4 text-center">
              <span className="text-3xl">🤖</span>
              <span className="mt-2 text-xs font-medium text-neutral-300">Project image not available</span>
            </div>
          )}

          {project.is_featured && (
            <div className="absolute left-3 top-3">
              <span className="rounded-full bg-accent/90 px-2.5 py-0.5 text-[11px] font-semibold text-white shadow-md backdrop-blur-sm dark:bg-ai-violet/90">
                Featured
              </span>
            </div>
          )}
        </div>
      </Link>

      <div className="p-5">
        <Link href={`/projects/${project.id}`}>
          <h3 className="project-title font-display text-lg font-bold transition-colors">
            {project.title}
          </h3>
        </Link>

        {project.short_description && (
          <p className="mt-1.5 text-xs sm:text-sm leading-relaxed text-muted line-clamp-2">
            {project.short_description}
          </p>
        )}

        {tech.length > 0 && (
          <div className="mt-3.5 flex flex-wrap gap-1.5">
            {tech.slice(0, 5).map((t) => (
              <span
                key={t}
                className="project-tag"
              >
                {t}
              </span>
            ))}
          </div>
        )}

        <div className="mt-5 flex items-center justify-between border-t border-border/70 pt-3 dark:border-neutral-800">
          <Link
            href={`/projects/${project.id}`}
            className="text-xs font-semibold text-accent transition hover:underline dark:text-ai-violet flex items-center gap-1"
          >
            Project details <span>→</span>
          </Link>

          <div className="flex items-center gap-3 text-xs">
            {project.demo_url && (
              <LiveDemoLink href={project.demo_url} />
            )}
            {project.repo_url && (
              <a
                href={project.repo_url}
                target="_blank"
                rel="noreferrer"
                className="font-medium text-muted hover:text-ink dark:hover:text-neutral-200"
              >
                Code
              </a>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
