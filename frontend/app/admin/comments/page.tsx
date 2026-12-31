"use client";

import { useCallback, useEffect, useState } from "react";
import { commentsApi, type AdminBlogComment } from "@/lib/api";

export default function AdminCommentsPage() {
  const [comments, setComments] = useState<AdminBlogComment[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState<number | null>(null);
  const refresh = useCallback(async () => {
    try { setComments(await commentsApi.adminList()); setError(""); }
    catch { setError("Could not load comments. Check your login and backend connection."); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { void refresh(); }, [refresh]);

  async function moderate(id: number, approved: boolean) {
    setBusy(id);
    try { await commentsApi.moderate(id, approved); await refresh(); }
    catch { setError("Could not update the comment."); }
    finally { setBusy(null); }
  }

  async function remove(id: number) {
    if (!confirm("Delete this comment permanently?")) return;
    setBusy(id);
    try { await commentsApi.remove(id); await refresh(); }
    catch { setError("Could not delete the comment."); }
    finally { setBusy(null); }
  }

  return (
    <div>
      <h1 className="font-display text-2xl font-semibold text-ink">Blog comments</h1>
      <p className="mt-2 text-sm text-muted">Review visitor thoughts before they appear on your blog.</p>
      <button type="button" onClick={() => void refresh()} className="mt-4 rounded-lg border border-border px-3 py-2 text-sm">Refresh</button>
      {error && <p role="alert" className="mt-4 text-red-600">{error}</p>}
      {loading && <p className="mt-4">Loading comments...</p>}
      {!loading && !error && !comments.length && <p className="mt-4">No comments yet.</p>}
      <div className="mt-6 space-y-4">
        {comments.map(comment => (
          <article key={comment.id} className="rounded-xl border border-border bg-white p-4">
            <p className="text-xs text-muted">{comment.blog_title} · {comment.approved ? "Approved" : "Pending review"}</p>
            <h2 className="mt-2 font-semibold text-ink">{comment.name}</h2>
            <p className="mt-2 whitespace-pre-wrap break-words text-sm">{comment.text}</p>
            <p className="mt-2 text-xs text-muted">{new Date(comment.created_at).toLocaleString()}</p>
            <div className="mt-3 flex gap-4 text-sm">
              <button disabled={busy !== null} onClick={() => void moderate(comment.id, !comment.approved)} className="text-accent">
                {comment.approved ? "Unpublish" : "Approve"}
              </button>
              <button disabled={busy !== null} onClick={() => void remove(comment.id)} className="text-red-600">Delete</button>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
