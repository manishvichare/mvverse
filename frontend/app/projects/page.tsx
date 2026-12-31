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
        <div className="max-w-2xl" data-scroll-reveal>
          <h1 className="mt-3 font-display text-3xl font-bold tracking-tight text-ink sm:text-5xl dark:text-neutral-50">
            Missions
          </h1>
          <p className="comic-section-label">Projects</p>
          <p className="mt-2 text-base text-muted">
            Selected projects, the tools used to build them, and the problems they explore.
          </p>
        </div>

        <div className="mt-10" data-scroll-reveal>
          <ProjectGrid projects={projects} />
        </div>
      </div>
    </div>
  );
}
