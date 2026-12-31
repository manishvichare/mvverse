// app/admin/projects/page.tsx
"use client";

import { FormEvent, useEffect, useState } from "react";
import { Button } from "@/components/shared/Button";
import { TextField, TextAreaField } from "@/components/admin/FormField";
import { DataTable, Column } from "@/components/admin/DataTable";
import { ImageUploader } from "@/components/admin/ImageUploader";
import { projectsApi } from "@/lib/api";
import type { Project } from "@/lib/types";

const emptyForm = {
  title: "",
  short_description: "",
  description: "",
  cover_image_url: "",
  demo_url: "",
  repo_url: "",
  tech_stack: "",
  is_featured: false,
};

export default function AdminProjectsPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);

  async function refresh() {
    setProjects(await projectsApi.list().catch(() => []));
  }

  useEffect(() => {
    refresh();
  }, []);

  function startCreate() {
    setEditingId(null);
    setForm(emptyForm);
    setShowForm(true);
  }

  function startEdit(project: Project) {
    setEditingId(project.id);
    setForm({
      title: project.title,
      short_description: project.short_description ?? "",
      description: project.description ?? "",
      cover_image_url: project.cover_image_url ?? "",
      demo_url: project.demo_url ?? "",
      repo_url: project.repo_url ?? "",
      tech_stack: project.tech_stack ?? "",
      is_featured: project.is_featured,
    });
    setShowForm(true);
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      if (editingId) {
        await projectsApi.update(editingId, form);
      } else {
        await projectsApi.create(form);
      }
      setShowForm(false);
      await refresh();
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: number) {
    if (!confirm("Delete this project?")) return;
    await projectsApi.remove(id);
    await refresh();
  }

  const columns: Column<Project>[] = [
    { header: "Title", render: (p) => p.title },
    { header: "Featured", render: (p) => (p.is_featured ? "Yes" : "—") },
    {
      header: "Actions",
      render: (p) => (
        <div className="flex gap-3">
          <button onClick={() => startEdit(p)} className="text-accent hover:underline">Edit</button>
          <button onClick={() => handleDelete(p.id)} className="text-red-600 hover:underline">Delete</button>
        </div>
      ),
    },
  ];

  return (
    <div>
      <div className="flex items-center justify-between">
        <h1 className="font-display text-2xl font-semibold text-ink">Projects</h1>
        <Button onClick={startCreate}>New Project</Button>
      </div>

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
            id="short_description"
            label="Short Description"
            value={form.short_description}
            onChange={(e) => setForm({ ...form, short_description: e.target.value })}
          />
          <TextAreaField
            id="description"
            label="Project Details"
            hint="Use real details and metrics only. Suggested format: Problem: … / My contribution: … / Approach: … / Results: … (leave a section out if you do not have verified details)."
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
          />
          <ImageUploader
            label="Cover Image"
            value={form.cover_image_url}
            onUploaded={(url) => setForm({ ...form, cover_image_url: url })}
          />
          <TextField
            id="demo_url"
            label="Demo URL"
            value={form.demo_url}
            onChange={(e) => setForm({ ...form, demo_url: e.target.value })}
          />
          <TextField
            id="repo_url"
            label="Repo URL"
            value={form.repo_url}
            onChange={(e) => setForm({ ...form, repo_url: e.target.value })}
          />
          <TextField
            id="tech_stack"
            label="Tech Stack"
            hint="Comma-separated, e.g. React, FastAPI, Postgres"
            value={form.tech_stack}
            onChange={(e) => setForm({ ...form, tech_stack: e.target.value })}
          />
          <label className="flex items-center gap-2 text-sm text-ink">
            <input
              type="checkbox"
              checked={form.is_featured}
              onChange={(e) => setForm({ ...form, is_featured: e.target.checked })}
            />
            Featured on homepage
          </label>

          <div className="flex gap-3">
            <Button type="submit" disabled={saving}>{saving ? "Saving…" : "Save"}</Button>
            <Button type="button" variant="secondary" onClick={() => setShowForm(false)}>Cancel</Button>
          </div>
        </form>
      )}

      <div className="mt-6">
        <DataTable columns={columns} rows={projects} rowKey={(p) => p.id} emptyMessage="No projects yet." />
      </div>
    </div>
  );
}
