// components/home/FeaturedBlog.tsx
import Link from "next/link";
import type { Blog } from "@/lib/types";
import { BlogList } from "../blog/BlogList";

export function FeaturedBlog({ posts }: { posts: Blog[] }) {
  if (posts.length === 0) return null;

  return (
    <section className="border-t border-border bg-white/40 py-16 dark:border-neutral-800 dark:bg-neutral-900/30">
      <div className="mx-auto max-w-content px-6">
        <div className="mb-8 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-2">
          <div>
            <p className="text-xs font-mono font-semibold uppercase tracking-widest text-accent dark:text-ai-violet">
              Writing
            </p>
            <h2 className="mt-1 font-display text-2xl font-bold text-ink sm:text-3xl dark:text-neutral-50">
              Latest from the Blog
            </h2>
          </div>
          <Link
            href="/blog"
            className="text-sm font-semibold text-accent hover:underline dark:text-ai-violet flex items-center gap-1"
          >
            View all posts <span>→</span>
          </Link>
        </div>
        <BlogList posts={posts.slice(0, 3)} />
      </div>
    </section>
  );
}
