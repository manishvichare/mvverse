// app/admin/skills/page.tsx
"use client";

import { FormEvent, useEffect, useState } from "react";
import { Button } from "@/components/shared/Button";
import { TextField } from "@/components/admin/FormField";
import { DataTable, Column } from "@/components/admin/DataTable";
import { skillsApi } from "@/lib/api";
import type { Skill } from "@/lib/types";

const emptyForm = { name: "", category: "", icon: "", proficiency: "", display_order: "0" };

export default function AdminSkillsPage() {
  const [skills, setSkills] = useState<Skill[]>([]);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);

  async function refresh() {
    setSkills(await skillsApi.list().catch(() => []));
  }

  useEffect(() => {
    refresh();
  }, []);

  function startCreate() {
    setEditingId(null);
    setForm(emptyForm);
    setShowForm(true);
  }

  function startEdit(skill: Skill) {
    setEditingId(skill.id);
    setForm({
      name: skill.name,
      category: skill.category,
      icon: skill.icon ?? "",
      proficiency: skill.proficiency?.toString() ?? "",
      display_order: skill.display_order.toString(),
    });
    setShowForm(true);
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    const payload = {
      name: form.name,
      category: form.category,
      icon: form.icon || null,
      proficiency: form.proficiency ? Number(form.proficiency) : null,
      display_order: Number(form.display_order) || 0,
    };
    try {
      if (editingId) {
        await skillsApi.update(editingId, payload);
      } else {
        await skillsApi.create(payload);
      }
      setShowForm(false);
      await refresh();
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: number) {
    if (!confirm("Delete this skill?")) return;
    await skillsApi.remove(id);
    await refresh();
  }

  const columns: Column<Skill>[] = [
    { header: "Name", render: (s) => s.name },
    { header: "Category", render: (s) => s.category },
    { header: "Order", render: (s) => s.display_order },
    {
      header: "Actions",
      render: (s) => (
        <div className="flex gap-3">
          <button onClick={() => startEdit(s)} className="text-accent hover:underline">Edit</button>
          <button onClick={() => handleDelete(s.id)} className="text-red-600 hover:underline">Delete</button>
        </div>
      ),
    },
  ];

  return (
    <div>
      <div className="flex items-center justify-between">
        <h1 className="font-display text-2xl font-semibold text-ink">Skills</h1>
        <Button onClick={startCreate}>New Skill</Button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="mt-6 space-y-4 rounded-xl border border-border bg-white p-6">
          <TextField id="name" label="Name" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <TextField id="category" label="Category" required value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} />
          <TextField id="icon" label="Icon" hint="Icon name or URL" value={form.icon} onChange={(e) => setForm({ ...form, icon: e.target.value })} />
          <TextField id="proficiency" label="Proficiency (0-100)" type="number" value={form.proficiency} onChange={(e) => setForm({ ...form, proficiency: e.target.value })} />
          <TextField id="display_order" label="Display Order" type="number" value={form.display_order} onChange={(e) => setForm({ ...form, display_order: e.target.value })} />

          <div className="flex gap-3">
            <Button type="submit" disabled={saving}>{saving ? "Saving…" : "Save"}</Button>
            <Button type="button" variant="secondary" onClick={() => setShowForm(false)}>Cancel</Button>
          </div>
        </form>
      )}

      <div className="mt-6">
        <DataTable columns={columns} rows={skills} rowKey={(s) => s.id} emptyMessage="No skills yet." />
      </div>
    </div>
  );
}
