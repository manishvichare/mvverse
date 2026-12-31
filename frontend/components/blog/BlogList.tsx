// components/blog/BlogList.tsx
"use client";

import { useState, useMemo } from "react";
import Image from "@/components/PortfolioImage";
import Link from "next/link";
import type { Blog } from "@/lib/types";
import { InstagramPostCard } from "./InstagramPostCard";

export function BlogList({ posts }: { posts: Blog[] }) {
  const [viewMode, setViewMode] = useState<"feed" | "grid">("feed");
  const [activeTag, setActiveTag] = useState<string>("All");
  const [search, setSearch] = useState("");
  const [savedOnly, setSavedOnly] = useState(false);

  // Extract all unique tags
  const allTags = useMemo(() => {
    const set = new Set<string>();
    posts.forEach((p) => {
      p.tags?.split(",").forEach((t) => {
        const cleaned = t.trim().replace(/^#/, "");
        if (cleaned) set.add(cleaned);
      });
    });
    return ["All", ...Array.from(set)];
  }, [posts]);

  // Filter posts
  const filtered = useMemo(() => {
    return posts.filter((post) => {
      const matchesSearch =
        post.title.toLowerCase().includes(search.toLowerCase()) ||
        (post.excerpt && post.excerpt.toLowerCase().includes(search.toLowerCase())) ||
        (post.tags && post.tags.toLowerCase().includes(search.toLowerCase()));

      const postTags = post.tags?.split(",").map((t) => t.trim().replace(/^#/, "").toLowerCase()) || [];
      const matchesTag = activeTag === "All" || postTags.includes(activeTag.toLowerCase());

      let matchesSaved = true;
      if (savedOnly && typeof window !== "undefined") {
        matchesSaved = localStorage.getItem(`blog_saved_${post.id}`) === "true";
      }

      return matchesSearch && matchesTag && matchesSaved;
    });
  }, [posts, search, activeTag, savedOnly]);

  if (posts.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-border p-12 text-center text-muted dark:border-neutral-800">
        <p className="text-base">No blog posts published yet.</p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Controls: Search, View Mode Toggle, Saved Posts, Tags */}
      <div className="space-y-4">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          {/* Search */}
          <div className="relative max-w-sm flex-1">
            <input
              type="text"
              placeholder="Search posts, topics, hashtags..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-xl border border-border bg-white py-2 pl-9 pr-4 text-sm text-ink placeholder:text-muted focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-100"
            />
            <svg
              className="absolute left-3 top-2.5 h-4 w-4 text-muted"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>

          <div className="flex items-center gap-3">
            {/* Saved Toggle */}
            <button
              onClick={() => setSavedOnly(!savedOnly)}
              className={`flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-medium transition ${
                savedOnly
                  ? "border-accent bg-accent/10 text-accent dark:border-ai-violet dark:bg-ai-violet/15 dark:text-ai-violet"
                  : "border-border bg-white text-muted hover:text-ink dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-300"
              }`}
            >
              <svg className={`h-4 w-4 ${savedOnly ? "fill-current" : "fill-none stroke-current"}`} viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" />
              </svg>
              <span>Saved</span>
            </button>

            {/* View Mode: Feed vs Grid */}
            <div className="flex rounded-xl border border-border bg-white p-1 dark:border-neutral-800 dark:bg-neutral-900">
              <button
                onClick={() => setViewMode("feed")}
                aria-label="Feed view"
                className={`flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-medium transition ${
                  viewMode === "feed"
                    ? "bg-accent text-white shadow-sm"
                    : "text-muted hover:text-ink dark:text-neutral-400 dark:hover:text-neutral-200"
                }`}
              >
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                </svg>
                <span>Feed</span>
              </button>

              <button
                onClick={() => setViewMode("grid")}
                aria-label="Grid view"
                className={`flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-medium transition ${
                  viewMode === "grid"
                    ? "bg-accent text-white shadow-sm"
                    : "text-muted hover:text-ink dark:text-neutral-400 dark:hover:text-neutral-200"
                }`}
              >
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
                </svg>
                <span>Grid</span>
              </button>
            </div>
          </div>
        </div>

        {/* Tag Pills */}
        {allTags.length > 1 && (
          <div className="flex flex-wrap items-center gap-1.5 pt-1">
            {allTags.map((tag) => (
              <button
                key={tag}
                onClick={() => setActiveTag(tag)}
                className={`rounded-full px-3 py-1 text-xs font-mono font-medium transition ${
                  activeTag === tag
                    ? "bg-ink text-white dark:bg-neutral-100 dark:text-ink"
                    : "border border-border bg-white text-muted hover:border-accent/40 hover:text-ink dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-400 dark:hover:text-neutral-100"
                }`}
              >
                {tag === "All" ? "All Topics" : `#${tag}`}
              </button>
            ))}
          </div>
        )}
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border p-12 text-center text-muted dark:border-neutral-800">
          <p className="text-base">No posts found matching your criteria.</p>
        </div>
      ) : viewMode === "feed" ? (
        /* Feed View (Instagram scroll feed) */
        <div className="mx-auto max-w-xl space-y-8">
          {filtered.map((post) => (
            <InstagramPostCard key={post.id} post={post} onSelectTag={(t) => setActiveTag(t)} />
          ))}
        </div>
      ) : (
        /* Grid View (Instagram 3x3 profile grid style) */
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((post) => {
            return (
              <Link
                key={post.id}
                href={`/blog/${post.slug}`}
                className="group relative aspect-square w-full overflow-hidden rounded-xl border border-border bg-neutral-950 transition-all hover:shadow-xl dark:border-neutral-800"
              >
                {post.cover_image_url ? (
                  <Image
                    src={post.cover_image_url}
                    alt={post.title}
                    fill
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                ) : (
                  <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-indigo-900 via-neutral-900 to-purple-900 p-4 text-center">
                    <span className="text-3xl">🧠</span>
                    <span className="mt-2 text-xs font-semibold text-white/90 line-clamp-2">{post.title}</span>
                  </div>
                )}

                {/* Instagram Hover Overlay */}
                <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/60 opacity-0 backdrop-blur-[2px] transition-opacity duration-200 group-hover:opacity-100 p-4 text-center text-white">
                  <p className="font-display text-sm font-semibold line-clamp-2">{post.title}</p>
                  <span className="mt-3 rounded-full bg-white/20 px-2.5 py-0.5 text-[10px] font-mono">
                    View Post →
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
