import Link from "next/link";
import type { Blog } from "@/lib/types";

export function TechnicalNotes({ posts }: { posts: Blog[] }) {
  const published = posts.filter(post => post.is_published).slice(0, 3);
  return (
    <section id="technical-notes" className="notes-section">
      <div className="portfolio-container">
        <div className="section-heading" data-scroll-reveal>
          <div><div className="eyebrow"><span /> TECHNICAL WRITING</div><h2>Technical Blogs</h2></div>
          <Link href="/blog" className="text-link">All posts </Link>
        </div>
        <p className="section-description" data-scroll-reveal>Short articles on AI, machine learning and the things I’m learning.</p>
        {published.length ? (
          <div className="notes-grid">
            {published.map(post => (
              <Link href={`/blog/${post.slug}`} key={post.id} className="note-card" data-scroll-reveal>
                <div className="note-meta"><span>TECHNICAL BLOG</span></div>
                <h3>{post.title}</h3>
                {post.excerpt && <p>{post.excerpt}</p>}
                <div className="note-bottom">
                  <span>{post.tags?.split(",").map(tag => tag.trim()).filter(Boolean).slice(0, 2).join(" · ") || "Article"}</span>
                  <span aria-hidden="true">Read blog</span>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="notes-empty" data-scroll-reveal>
            <div className="workspace-icon" aria-hidden="true">
              <svg viewBox="0 0 32 32" fill="none"><path d="M8 3h13l7 7v19H8z M21 3v8h7 M12 16h12 M12 21h12" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/></svg>
            </div>
            <div><h3>Blogs coming soon</h3><p>Published technical blogs will appear here.</p></div>
          </div>
        )}
      </div>
    </section>
  );
}
