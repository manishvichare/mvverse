// app/blog/[slug]/page.tsx
import Image from "@/components/PortfolioImage";
import Link from "next/link";
import { notFound } from "next/navigation";
import { MarkdownRenderer } from "@/components/blog/MarkdownRenderer";
import { PostInteractiveBar } from "@/components/blog/PostInteractiveBar";
import { PostComments } from "@/components/blog/PostComments";
import { blogsApi } from "@/lib/api";
import type { Metadata } from "next";
import { pageSeo, seoDescription, siteUrl } from "@/lib/site-seo";

type BlogParams = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: BlogParams): Promise<Metadata> {
  const { slug } = await params;
  const post = await blogsApi.getBySlug(slug).catch(() => null);
  if (!post?.is_published) return { robots: { index: false, follow: false } };
  const description = seoDescription(post.excerpt || post.content, "Technical blog by Manish Vichare.");
  const metadata = pageSeo(`/blog/${encodeURIComponent(post.slug)}`, `${post.title} | Manish Vichare`, description);
  return { ...metadata, openGraph: {
    ...metadata.openGraph, type: "article", publishedTime: post.published_at || post.created_at,
    modifiedTime: post.updated_at, authors: [siteUrl ? `${siteUrl}/about` : "Manish Vichare"],
  } };
}

export default async function BlogPostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = await blogsApi.getBySlug(slug).catch(() => null);
  if (!post || !post.is_published) notFound();

  const tags = post.tags?.split(",").map((t) => t.trim().replace(/^#/, "")).filter(Boolean) ?? [];

  return (
    <article className="ai-grid-pattern min-h-screen pb-24 pt-10">
      <div className="mx-auto max-w-3xl px-6">
        {/* Navigation Breadcrumb */}
        <div className="mb-6">
          <Link
            href="/blog"
            className="inline-flex items-center gap-2 text-xs font-semibold text-accent transition hover:underline dark:text-ai-violet"
          >
            <span>←</span> Back to Blog
          </Link>
        </div>

        {/* Post Metadata Header */}
        <div className="space-y-3" data-scroll-reveal>
          <div className="flex flex-wrap items-center gap-3 text-xs text-muted">
            <span className="rounded-full bg-accent/10 px-2.5 py-0.5 font-semibold text-accent dark:bg-ai-violet/15 dark:text-ai-violet">
              Technical Blog
            </span>
            <span>•</span>
            <span>{new Date(post.published_at ?? post.created_at).toLocaleDateString(undefined, { dateStyle: "medium" })}</span>
          </div>

          <h1 className="font-display text-3xl font-bold tracking-tight text-ink sm:text-5xl dark:text-neutral-50">
            {post.title}
          </h1>

          <div className="blog-byline">
            <span className="blog-byline-avatar" aria-hidden="true">MV</span>
            <span>By <Link href="/about">Manish Vichare</Link></span>
          </div>

          {tags.length > 0 && (
            <div className="flex flex-wrap gap-2 pt-2">
              {tags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-full border border-border bg-white px-3 py-0.5 text-xs font-mono text-ink dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-300"
                >
                  #{tag}
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Cover Media */}
        {post.cover_image_url && (
          <div className="relative mt-8 aspect-[16/9] w-full overflow-hidden rounded-2xl border border-border bg-neutral-950 shadow-md dark:border-neutral-800" data-scroll-reveal>
            <Image src={post.cover_image_url} alt={post.title} fill className="object-cover" priority />
          </div>
        )}

        {/* Markdown Content */}
        <div className="prose prose-neutral mt-8 max-w-none dark:prose-invert" data-scroll-reveal>
          <MarkdownRenderer content={post.content} />
        </div>

        <div data-scroll-reveal>
          <PostInteractiveBar
            postId={post.id}
            postTitle={post.title}
            slug={post.slug}
            readingTime={post.reading_time_minutes}
          />
        </div>

        {/* Interactive Discussion */}
        <div data-scroll-reveal><PostComments slug={post.slug} /></div>
      </div>
    </article>
  );
}
