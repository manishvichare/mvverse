"use client";

import { useState } from "react";
import { authHeader } from "@/lib/auth";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api";

interface DocumentUploaderProps {
  value?: string | null;
  onUploaded: (url: string) => void;
  label?: string;
}

export function DocumentUploader({ value, onUploaded, label = "PDF document" }: DocumentUploaderProps) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    setError(null);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch(`${API_URL}/uploads/document`, {
        method: "POST",
        headers: authHeader(),
        body: formData,
      });
      if (!res.ok) throw new Error((await res.json().catch(() => ({}))).detail || "Upload failed");
      onUploaded((await res.json()).url);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="space-y-2">
      <label className="block text-sm font-medium text-ink">{label}</label>
      {value && <a href={value} target="_blank" rel="noreferrer" className="block text-sm text-accent hover:underline">View uploaded PDF</a>}
      <input type="file" accept="application/pdf" onChange={handleChange} disabled={uploading} className="block text-sm text-muted file:mr-4 file:rounded-full file:border-0 file:bg-accent-light file:px-4 file:py-2 file:text-sm file:font-medium file:text-accent-dark hover:file:bg-accent/20" />
      {uploading && <p className="text-xs text-muted">Uploading…</p>}
      {error && <p className="text-xs text-red-600">{error}</p>}
    </div>
  );
}
