// components/home/LatestUpdates.tsx
import Link from "next/link";
import type { Achievement, Blog, Project, JourneyItem } from "@/lib/types";

type UpdateType = "project" | "blog" | "achievement" | "journey";

interface UpdateItem {
  id: string;
  type: UpdateType;
  title: string;
  date: string;
  href: string;
  meta?: string;
}

const typeConfig: Record<UpdateType, { label: string; badgeClass: string; icon: string }> = {
  project: {
    label: "Project",
    badgeClass: "bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20",
    icon: "🧠",
  },
  blog: {
    label: "Blog post",
    badgeClass: "bg-purple-500/10 text-purple-600 dark:text-purple-400 border border-purple-500/20",
    icon: "📡",
  },
  achievement: {
    label: "Certificate",
    badgeClass: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20",
    icon: "🛡️",
  },
  journey: {
    label: "Work Milestone",
    badgeClass: "bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20",
    icon: "🚀",
  },
};

function buildFeed(
  projects: Project[],
  posts: Blog[],
  achievements: Achievement[],
  journey: JourneyItem[] = []
): UpdateItem[] {
  const items: UpdateItem[] = [
    ...projects.map((p) => ({
      id: `project-${p.id}`,
      type: "project" as const,
      title: p.title,
      date: p.created_at,
      href: `/projects/${p.id}`,
      meta: p.tech_stack?.split(",")[0],
    })),
    ...posts.map((b) => ({
      id: `blog-${b.id}`,
      type: "blog" as const,
      title: b.title,
      date: b.published_at || b.created_at,
      href: `/blog/${b.slug}`,
      meta: `${b.reading_time_minutes} min read`,
    })),
    ...achievements.map((a) => ({
      id: `achievement-${a.id}`,
      type: "achievement" as const,
      title: a.title,
      date: a.issued_on || a.created_at,
      href: "/achievements",
      meta: a.issuer || undefined,
    })),
    ...journey.map((j) => ({
      id: `journey-${j.id}`,
      type: "journey" as const,
      title: `${j.title}${j.organization ? ` @ ${j.organization}` : ""}`,
      date: j.start_date || j.created_at,
      href: "/journey",
      meta: j.is_ongoing ? "Ongoing" : undefined,
    })),
  ];

  return items
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 6);
}

export function LatestUpdates({
  projects,
  posts,
  achievements,
  journey = [],
}: {
  projects: Project[];
  posts: Blog[];
  achievements: Achievement[];
  journey?: JourneyItem[];
}) {
  const feed = buildFeed(projects, posts, achievements, journey);
  if (feed.length === 0) return null;

  return (
    <section className="border-t border-border py-16 dark:border-neutral-800">
      <div className="mx-auto max-w-content px-6">
        <div className="flex items-end justify-between">
          <div>
            <p className="text-xs font-mono font-semibold uppercase tracking-widest text-accent dark:text-ai-violet">
              Portfolio updates
            </p>
            <h2 className="mt-1 font-display text-2xl font-bold text-ink sm:text-3xl dark:text-neutral-50">
              Recent work, certificates &amp; posts
            </h2>
          </div>
          <span className="hidden text-xs text-muted sm:inline">Updates from this portfolio</span>
        </div>

        <ul className="mt-8 divide-y divide-border rounded-2xl border border-border bg-white shadow-sm dark:divide-neutral-800 dark:border-neutral-800 dark:bg-neutral-900">
          {feed.map((item) => {
            const config = typeConfig[item.type];
            return (
              <li key={item.id}>
                <Link
                  href={item.href}
                  className="flex flex-col gap-2 px-6 py-4 transition-colors hover:bg-neutral-50 sm:flex-row sm:items-center sm:justify-between dark:hover:bg-neutral-800/60"
                >
                  <div className="flex items-center gap-3">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-0.5 text-xs font-semibold ${config.badgeClass}`}
                    >
                      <span>{config.icon}</span>
                      <span>{config.label}</span>
                    </span>
                    <span className="text-sm font-medium text-ink dark:text-neutral-100">
                      {item.title}
                    </span>
                  </div>

                  <div className="flex items-center gap-3 text-xs text-muted">
                    {item.meta && (
                      <span className="rounded bg-neutral-100 px-2 py-0.5 font-mono text-[11px] dark:bg-neutral-800 dark:text-neutral-300">
                        {item.meta}
                      </span>
                    )}
                    <span>
                      {new Date(item.date).toLocaleDateString(undefined, {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                      })}
                    </span>
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
