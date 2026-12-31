// app/admin/about/page.tsx
"use client";

import Link from "next/link";
import { FormEvent, useEffect, useState } from "react";
import { Button } from "@/components/shared/Button";
import { TextField, TextAreaField } from "@/components/admin/FormField";
import { ImageUploader } from "@/components/admin/ImageUploader";
import { DocumentUploader } from "@/components/admin/DocumentUploader";
import { aboutApi } from "@/lib/api";

const emptyForm = {
  full_name: "",
  tagline: "",
  bio: "",
  education: "",
  currently_learning: "",
  interests: "",
  goals: "",
  profile_image_url: "",
  resume_url: "",
  email: "",
  github_url: "",
  linkedin_url: "",
  leetcode_url: "",
  instagram_url: "",
  youtube_url: "",
  twitter_url: "",
  website_url: "",
};

export default function AdminAboutPage() {
  const [form, setForm] = useState(emptyForm);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    aboutApi
      .get()
      .then((about) =>
        setForm({
          full_name: about.full_name ?? "",
          tagline: about.tagline ?? "",
          bio: about.bio ?? "",
          education: about.education ?? "",
          currently_learning: about.currently_learning ?? "",
          interests: about.interests ?? "",
          goals: about.goals ?? "",
          profile_image_url: about.profile_image_url ?? "",
          resume_url: about.resume_url ?? "",
          email: about.email ?? "",
          github_url: about.github_url ?? "",
          linkedin_url: about.linkedin_url ?? "",
          leetcode_url: about.leetcode_url ?? "",
          instagram_url: about.instagram_url ?? "",
          youtube_url: about.youtube_url ?? "",
          twitter_url: about.twitter_url ?? "",
          website_url: about.website_url ?? "",
        })
      )
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    setSaved(false);
    try {
      await aboutApi.update(form);
      setSaved(true);
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <p className="text-muted">Loading…</p>;

  return (
    <div>
      <h1 className="font-display text-2xl font-semibold text-ink">About / Profile</h1>
      <p className="mt-1 text-sm text-muted">This content powers the public About page and homepage hero.</p>

      <div className="mt-4 flex flex-wrap gap-3">
        <Link href="/admin/about/records" className="rounded-lg border border-border bg-white px-4 py-2 text-sm font-semibold text-accent">Manage education, hackathons &amp; certificates</Link>
      </div>

      <form onSubmit={handleSubmit} className="mt-6 max-w-2xl space-y-4 rounded-xl border border-border bg-white p-6">
        <TextField id="full_name" label="Full Name" required value={form.full_name} onChange={(e) => setForm({ ...form, full_name: e.target.value })} />
        <TextField id="tagline" label="Tagline" hint="A short, factual introduction: what you study, the work you want to do, and the roles you are seeking if applicable." value={form.tagline} onChange={(e) => setForm({ ...form, tagline: e.target.value })} />
        <TextAreaField id="bio" label="Bio" value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} />
        <TextAreaField id="education" label="Education" hint="Include your degree/program, institution, expected graduation year, and location if you want those details public." value={form.education} onChange={(e) => setForm({ ...form, education: e.target.value })} />
        <TextAreaField id="currently_learning" label="Currently learning" hint="Enter two to four topics, one per line." value={form.currently_learning} onChange={(e) => setForm({ ...form, currently_learning: e.target.value })} />
        <TextField id="interests" label="Interests" hint="One short line about your interests." value={form.interests} onChange={(e) => setForm({ ...form, interests: e.target.value })} />
        <TextAreaField id="goals" label="Goals" hint="Optional: the roles, internships, or kinds of projects you are currently pursuing." value={form.goals} onChange={(e) => setForm({ ...form, goals: e.target.value })} />
        <ImageUploader label="Profile Image" value={form.profile_image_url} onUploaded={(url) => setForm({ ...form, profile_image_url: url })} />
        <DocumentUploader label="Resume PDF" value={form.resume_url} onUploaded={(url) => setForm({ ...form, resume_url: url })} />
        <TextField id="resume_url" label="Resume URL" hint="Optional: paste an external URL instead of uploading a PDF." value={form.resume_url} onChange={(e) => setForm({ ...form, resume_url: e.target.value })} />
        <TextField id="email" label="Email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
        <TextField id="github_url" label="GitHub URL" value={form.github_url} onChange={(e) => setForm({ ...form, github_url: e.target.value })} />
        <TextField id="linkedin_url" label="LinkedIn URL" value={form.linkedin_url} onChange={(e) => setForm({ ...form, linkedin_url: e.target.value })} />
        <TextField id="leetcode_url" label="LeetCode URL" type="url" value={form.leetcode_url} onChange={(e) => setForm({ ...form, leetcode_url: e.target.value })} />
        <TextField id="instagram_url" label="Instagram URL" type="url" value={form.instagram_url} onChange={(e) => setForm({ ...form, instagram_url: e.target.value })} />
        <TextField id="youtube_url" label="YouTube URL" type="url" value={form.youtube_url} onChange={(e) => setForm({ ...form, youtube_url: e.target.value })} />
        <TextField id="twitter_url" label="Twitter URL" value={form.twitter_url} onChange={(e) => setForm({ ...form, twitter_url: e.target.value })} />
        <TextField id="website_url" label="Website URL" value={form.website_url} onChange={(e) => setForm({ ...form, website_url: e.target.value })} />

        {saved && <p className="text-sm text-accent-dark">Saved.</p>}

        <Button type="submit" disabled={saving}>{saving ? "Saving…" : "Save Changes"}</Button>
      </form>
    </div>
  );
}
