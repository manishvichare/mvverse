"use client";

import { useEffect, useState } from "react";
import Image from "@/components/PortfolioImage";
import Link from "next/link";
import type { Blog } from "@/lib/types";

export function InstagramPostCard({ post, onSelectTag }: { post: Blog; onSelectTag?: (tag: string) => void }) {
  const [saved, setSaved] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [notice, setNotice] = useState("");
  const tags = post.tags?.split(",").map(t => t.trim().replace(/^#/, "")).filter(Boolean) ?? [];

  useEffect(() => {
    try { setSaved(localStorage.getItem(`blog_saved_${post.id}`) === "true"); } catch {}
  }, [post.id]);

  function toggleSave() {
    try {
      localStorage.setItem(`blog_saved_${post.id}`, String(!saved));
      setSaved(!saved);
      setNotice(saved ? "Bookmark removed." : "Saved in this browser.");
    } catch { setNotice("Browser storage is unavailable."); }
  }

  async function share() {
    const url = new URL(`/blog/${post.slug}`, window.location.origin).href;
    if (navigator.share) {
      try { await navigator.share({ title: post.title, url }); return; }
      catch (error) { if (error instanceof Error && error.name === "AbortError") return; }
    }
    try { await navigator.clipboard.writeText(url); setNotice("Link copied."); }
    catch { setNotice("Could not copy the link."); }
  }

  return (
    <article className="glass-card mx-auto w-full max-w-xl overflow-hidden rounded-2xl">
      <div className="flex items-center justify-between px-4 py-3">
        <strong className="text-sm text-ink">Manish Vichare</strong>
      </div>
      <Link href={`/blog/${post.slug}`} className="relative flex aspect-[16/10] items-center justify-center bg-neutral-950">
        {post.cover_image_url
          ? <Image src={post.cover_image_url} alt={post.title} fill className="object-cover" />
          : <span className="px-6 text-center font-display text-lg font-bold text-white">{post.title}</span>}
      </Link>
      <div className="p-4">
        <div className="blog-action-bar">
          <Link href={`/blog/${post.slug}#comments`}>Discuss</Link>
          <button type="button" onClick={toggleSave} aria-pressed={saved}>{saved ? "Saved" : "Save"}</button>
          <button type="button" onClick={share}>Share / Copy link</button>
        </div>
        {notice && <p className="blog-action-notice" role="status">{notice}</p>}
        <Link href={`/blog/${post.slug}`} className="mt-4 block font-semibold text-ink">{post.title}</Link>
        {post.excerpt && <p className="mt-2 text-sm text-muted">
          {expanded ? post.excerpt : post.excerpt.slice(0, 110)}
          {post.excerpt.length > 110 && <button type="button" onClick={() => setExpanded(!expanded)}>
            {expanded ? " less" : " ...more"}
          </button>}
        </p>}
        <div className="mt-3 flex flex-wrap gap-2">
          {tags.map(tag => <button key={tag} type="button" onClick={() => onSelectTag?.(tag)} className="text-xs text-accent">#{tag}</button>)}
        </div>
        <Link href={`/blog/${post.slug}`} className="mt-4 inline-block text-sm text-accent">Read article →</Link>
      </div>
    </article>
  );
}
