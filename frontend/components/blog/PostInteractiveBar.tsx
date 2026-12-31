"use client";

import { useEffect, useState } from "react";

interface Props {
  postId: number;
  postTitle: string;
  slug: string;
  readingTime: number;
}

export function PostInteractiveBar({ postId, postTitle }: Props) {
  const [saved, setSaved] = useState(false);
  const [notice, setNotice] = useState("");

  useEffect(() => {
    try { setSaved(localStorage.getItem(`blog_saved_${postId}`) === "true"); } catch {}
  }, [postId]);

  function toggleSave() {
    const next = !saved;
    try {
      localStorage.setItem(`blog_saved_${postId}`, String(next));
      setSaved(next);
      setNotice(next ? "Saved in this browser." : "Removed from saved posts.");
    } catch { setNotice("Browser storage is unavailable."); }
  }

  async function share() {
    const url = window.location.href.split("#")[0];
    if (navigator.share) {
      try { await navigator.share({ title: postTitle, url }); return; }
      catch (error) { if (error instanceof Error && error.name === "AbortError") return; }
    }
    try { await navigator.clipboard.writeText(url); setNotice("Link copied."); }
    catch { setNotice("Could not copy the link. Copy it from your address bar."); }
  }

  return (
    <div className="blog-article-actions">
      <div className="blog-action-bar">
        <a href="#comments">
          <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M21 11.5a8.5 8.5 0 0 1-8.5 8.5 9 9 0 0 1-3.7-.8L3 21l1.7-5.1A8.5 8.5 0 1 1 21 11.5Z" />
          </svg>
          Discuss
        </a>
        <button type="button" onClick={toggleSave} aria-pressed={saved}>
          <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M6 5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v16l-6-4-6 4Z" />
          </svg>
          {saved ? "Saved" : "Save"}
        </button>
        <button type="button" onClick={share}>
          <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M9 15 15 9m-7 4-2 2a4 4 0 0 0 6 6l3-3m1-7 2-2a4 4 0 0 0-6-6L9 6" />
          </svg>
          Share / Copy link
        </button>
      </div>
      {notice && <p className="blog-action-notice" role="status">{notice}</p>}
    </div>
  );
}
