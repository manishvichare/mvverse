import type { Metadata } from "next";

function configuredSiteUrl(): string | undefined {
  const value = process.env.NEXT_PUBLIC_SITE_URL;
  if (!value) return undefined;
  try {
    const url = new URL(value);
    if (!["https:", "http:"].includes(url.protocol) || url.username || url.password) return undefined;
    return url.origin;
  } catch { return undefined; }
}

export const siteUrl = configuredSiteUrl();

export function pageSeo(path: string, title: string, description: string): Metadata {
  const url = siteUrl ? new URL(path, siteUrl).toString() : undefined;
  return {
    title, description,
    ...(url ? { alternates: { canonical: url } } : {}),
    openGraph: { title, description, ...(url ? { url } : {}), siteName: "Manish Vichare", type: "website" },
    twitter: { card: "summary", title, description },
  };
}

export function seoDescription(value: string | null | undefined, fallback: string): string {
  const text = (value || fallback).replace(/[#*_`>\[\]]/g, "").replace(/\s+/g, " ").trim();
  return text.length > 160 ? `${text.slice(0, 157).replace(/\s+\S*$/, "")}…` : text;
}
