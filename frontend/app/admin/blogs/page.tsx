// app/admin/blogs/page.tsx
"use client";

import { FormEvent, useEffect, useState } from "react";
import { Button } from "@/components/shared/Button";
import { TextField, TextAreaField } from "@/components/admin/FormField";
import { DataTable, Column } from "@/components/admin/DataTable";
import { ImageUploader } from "@/components/admin/ImageUploader";
import { blogsApi } from "@/lib/api";
import type { Blog } from "@/lib/types";

const emptyForm = {
  title: "",
  excerpt: "",
  content: "",
  cover_image_url: "",
  tags: "",
  is_published: false,
};

export default function AdminBlogsPage() {
  const [blogs, setBlogs] = useState<Blog[]>([]);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function refresh() {
    setBlogs(await blogsApi.list(false).catch(() => []));
  }

  useEffect(() => {
    refresh();
  }, []);

  function startCreate() {
    setError("");
    setEditingId(null);
    setForm(emptyForm);
    setShowForm(true);
  }

  function startEdit(blog: Blog) {
    setError("");
    setEditingId(blog.id);
    setForm({
      title: blog.title,
      excerpt: blog.excerpt ?? "",
      content: blog.content,
      cover_image_url: blog.cover_image_url ?? "",
      tags: blog.tags ?? "",
      is_published: blog.is_published,
    });
    setShowForm(true);
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      if (editingId) {
        await blogsApi.update(editingId, form);
      } else {
        await blogsApi.create(form);
      }
      setShowForm(false);
      await refresh();
    } catch {
      setError("Could not save the post. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  async function togglePublication(blog: Blog) {
    setError("");
    try {
      await blogsApi.update(blog.id, { is_published: !blog.is_published });
      await refresh();
    } catch {
      setError("Could not change the publication status. Please try again.");
    }
  }

  async function handleDelete(id: number) {
    if (!confirm("Delete this post?")) return;
    await blogsApi.remove(id);
    await refresh();
  }

  const columns: Column<Blog>[] = [
    { header: "Title", render: (b) => b.title },
    { header: "Status", render: (b) => (b.is_published ? "Published" : "Draft") },
    { header: "Reading Time", render: (b) => `${b.reading_time_minutes} min` },
    {
      header: "Actions",
      render: (b) => (
        <div className="flex gap-3">
          <button onClick={() => startEdit(b)} className="text-accent hover:underline">Edit</button>
          <button onClick={() => togglePublication(b)} className="text-accent hover:underline">
            {b.is_published ? "Unpublish" : "Publish"}
          </button>
          <button onClick={() => handleDelete(b.id)} className="text-red-600 hover:underline">Delete</button>
        </div>
      ),
    },
  ];

  return (
    <div>
      <div className="flex items-center justify-between">
        <h1 className="font-display text-2xl font-semibold text-ink">Blogs</h1>
        <Button onClick={startCreate}>New Post</Button>
      </div>

      {error && <p role="alert" className="mt-4 text-sm text-red-600">{error}</p>}
      <p className="mt-2 text-sm text-muted">Save a draft while writing, then publish it when you’re ready.</p>

      {showForm && (
        <form onSubmit={handleSubmit} className="mt-6 space-y-4 rounded-xl border border-border bg-white p-6">
          <TextField
            id="title"
            label="Title"
            required
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
          />
          <TextField
            id="excerpt"
            label="Excerpt"
            value={form.excerpt}
            onChange={(e) => setForm({ ...form, excerpt: e.target.value })}
          />
          <TextAreaField
            id="content"
            label="Content (Markdown)"
            required
            rows={12}
            value={form.content}
            onChange={(e) => setForm({ ...form, content: e.target.value })}
          />
          <ImageUploader
            label="Cover Image"
            value={form.cover_image_url}
            onUploaded={(url) => setForm({ ...form, cover_image_url: url })}
          />
          <TextField
            id="tags"
            label="Tags"
            hint="Comma-separated, e.g. python, fastapi"
            value={form.tags}
            onChange={(e) => setForm({ ...form, tags: e.target.value })}
          />
          <label className="flex items-center gap-2 text-sm text-ink">
            <input
              type="checkbox"
              checked={form.is_published}
              onChange={(e) => setForm({ ...form, is_published: e.target.checked })}
            />
            Publish publicly
          </label>

          <div className="flex gap-3">
            <Button type="submit" disabled={saving}>{saving ? "Saving…" : "Save"}</Button>
            <Button type="button" variant="secondary" onClick={() => setShowForm(false)}>Cancel</Button>
          </div>
        </form>
      )}

      <div className="mt-6">
        <DataTable columns={columns} rows={blogs} rowKey={(b) => b.id} emptyMessage="No posts yet." />
      </div>
    </div>
  );
}
