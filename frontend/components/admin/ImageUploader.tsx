// components/admin/ImageUploader.tsx
"use client";

import { useState } from "react";
import { authHeader } from "@/lib/auth";
import { resolvePortfolioImage } from "@/lib/portfolio-image";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api";

interface ImageUploaderProps {
  value?: string | null;
  onUploaded: (url: string) => void;
  label?: string;
}

export function ImageUploader({ value, onUploaded, label = "Image" }: ImageUploaderProps) {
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

      // Expects a backend upload route, e.g. POST /api/uploads/image,
      // built on top of app/utils/file_upload.py's save_upload().
      const res = await fetch(`${API_URL}/uploads/image`, {
        method: "POST",
        headers: { ...authHeader() },
        body: formData,
      });

      if (!res.ok) throw new Error("Upload failed");
      const data = await res.json();
      onUploaded(data.url);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="space-y-2">
      <label className="block text-sm font-medium text-ink">{label}</label>
      {value && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={resolvePortfolioImage(value).src} alt="Preview" className="h-32 w-32 rounded-lg object-cover" />
      )}
      <input
        type="file"
        accept="image/*"
        onChange={handleChange}
        disabled={uploading}
        className="block text-sm text-muted file:mr-4 file:rounded-full file:border-0 file:bg-accent-light file:px-4 file:py-2 file:text-sm file:font-medium file:text-accent-dark hover:file:bg-accent/20"
      />
      {uploading && <p className="text-xs text-muted">Uploading…</p>}
      {error && <p className="text-xs text-red-600">{error}</p>}
    </div>
  );
}
