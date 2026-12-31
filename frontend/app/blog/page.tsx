// app/blog/page.tsx
import { BlogList } from "@/components/blog/BlogList";
import { blogsApi } from "@/lib/api";
import { pageSeo } from "@/lib/site-seo";

export const metadata = pageSeo("/blog", "Technical Blogs — Manish Vichare", "Technical articles on AI, machine learning and projects by Manish Vichare.");

export default async function BlogPage() {
  const posts = await blogsApi.list(true).catch(() => []);

  return (
    <div className="ai-grid-pattern min-h-screen pb-24 pt-12">
      <div className="mx-auto max-w-content px-6">
        {/* Header */}
        <div className="mb-10 text-center max-w-2xl mx-auto" data-scroll-reveal>
          <h1 className="mt-3 font-display text-3xl font-bold tracking-tight text-ink sm:text-5xl dark:text-neutral-50">
            Writing and notes
          </h1>
          <p className="comic-section-label">Blog</p>
          <p className="mt-2 text-sm sm:text-base text-muted">
            Articles, project notes, and things I&apos;m learning along the way.
          </p>
        </div>

        {/* Blog Feed / Grid */}
        <div data-scroll-reveal><BlogList posts={posts} /></div>
      </div>
    </div>
  );
}
