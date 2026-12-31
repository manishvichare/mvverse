// components/blog/BlogCard.tsx
import Image from "@/components/PortfolioImage";
import Link from "next/link";
import type { Blog } from "@/lib/types";

export function BlogCard({ post }: { post: Blog }) {
  return (
    <Link
      href={`/blog/${post.slug}`}
      className="group block overflow-hidden rounded-2xl border border-border bg-white transition-shadow hover:shadow-lg dark:border-neutral-700 dark:bg-neutral-900"
    >
      <div className="relative aspect-[16/9] w-full overflow-hidden bg-accent-light">
        {post.cover_image_url && (
          <Image
            src={post.cover_image_url}
            alt={post.title}
            fill
            className="object-cover transition-transform duration-300 group-hover:scale-105"
          />
        )}
      </div>
      <div className="p-5">
        <h3 className="mt-1 font-medium text-ink dark:text-neutral-100">{post.title}</h3>
        {post.excerpt && <p className="mt-1 text-sm text-muted line-clamp-2">{post.excerpt}</p>}
      </div>
    </Link>
  );
}
