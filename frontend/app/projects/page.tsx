// app/projects/page.tsx
import { ProjectGrid } from "@/components/projects/ProjectGrid";
import { projectsApi } from "@/lib/api";
import { pageSeo } from "@/lib/site-seo";

export const metadata = pageSeo("/projects", "Projects — Manish Vichare", "Selected projects, tools and implementations by Manish Vichare.");

export default async function ProjectsPage() {
  const projects = await projectsApi.list().catch(() => []);

  return (
    <div className="ai-grid-pattern min-h-screen pb-24 pt-12">
      <div className="mx-auto max-w-content px-6">
        <div className="max-w-2xl">
          <div className="inline-flex items-center gap-2 rounded-full border border-indigo-500/20 bg-indigo-500/5 px-3 py-1 text-xs font-semibold text-indigo-600 dark:border-ai-violet/30 dark:bg-ai-violet/10 dark:text-ai-violet">
            Selected work
          </div>
          <h1 className="mt-3 font-display text-3xl font-bold tracking-tight text-ink sm:text-5xl dark:text-neutral-50">
            Projects
          </h1>
          <p className="mt-2 text-base text-muted">
            Selected projects, the tools used to build them, and the problems they explore.
          </p>
        </div>

        <div className="mt-10">
          <ProjectGrid projects={projects} />
        </div>
      </div>
    </div>
  );
}
