// components/home/FeaturedProjects.tsx
import Link from "next/link";
import type { Project } from "@/lib/types";
import { ProjectGrid } from "../projects/ProjectGrid";

export function FeaturedProjects({ projects }: { projects: Project[] }) {
  if (projects.length === 0) return null;

  return (
    <section className="mx-auto max-w-content px-6 py-16">
      <div className="mb-8 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-2">
        <div>
          <p className="text-xs font-mono font-semibold uppercase tracking-widest text-accent dark:text-ai-violet">
            Selected work
          </p>
          <h2 className="mt-1 font-display text-2xl font-bold text-ink sm:text-3xl dark:text-neutral-50">
            Projects
          </h2>
        </div>
        <Link
          href="/projects"
          className="text-sm font-semibold text-accent hover:underline dark:text-ai-violet flex items-center gap-1"
        >
          View all projects <span>→</span>
        </Link>
      </div>
      <ProjectGrid projects={projects} />
    </section>
  );
}
