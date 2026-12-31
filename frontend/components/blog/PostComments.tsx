"use client";

import { useEffect, useState, type FormEvent } from "react";
import { commentsApi, type BlogComment } from "@/lib/api";

export function PostComments({ slug }: { slug: string }) {
  const [comments, setComments] = useState<BlogComment[]>([]);
  const [name, setName] = useState("");
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    setLoading(true);
    setComments([]);
    setError("");
    setMessage("");
    commentsApi.list(slug)
      .then(items => { if (active) setComments(items); })
      .catch(() => { if (active) setError("Could not load discussions. Please refresh to try again."); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [slug]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!name.trim() || !text.trim() || sending) return;
    setSending(true);
    setError("");
    setMessage("");
    try {
      await commentsApi.submit(slug, { name: name.trim(), text: text.trim() });
      setText("");
      setMessage("Your thought was submitted for review. It will appear after approval.");
    } catch {
      setError("Could not submit your thought. Please try again later.");
    } finally {
      setSending(false);
    }
  }

  return (
    <section id="comments" className="blog-discussion">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3>Discussion &amp; Thoughts ({comments.length})</h3>
      </div>
      <form onSubmit={submit}>
        <label htmlFor="comment-name">Your name</label>
        <input id="comment-name" required maxLength={100} value={name}
          onChange={e => setName(e.target.value)} placeholder="Your name or handle" />
        <label htmlFor="comment-text">Your thought</label>
        <textarea id="comment-text" required maxLength={2000} rows={4} value={text}
          onChange={e => setText(e.target.value)} placeholder="Share your thoughts or questions..." />
        <button type="submit" disabled={sending}>{sending ? "Submitting..." : "Post Thought"}</button>
      </form>
      {message && <p role="status">{message}</p>}
      {error && <p role="alert">{error}</p>}
      <div className="comment-list">
        {loading && <p>Loading discussions...</p>}
        {!loading && !error && comments.length === 0 && <p>Be the first to share a thought.</p>}
        {comments.map(comment => (
          <article key={comment.id} className="comment-item">
            <div><strong>{comment.name}</strong><time dateTime={comment.created_at}>
              {new Date(comment.created_at).toLocaleDateString()}
            </time></div>
            <p>{comment.text}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
