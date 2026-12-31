import type { Metadata } from "next";
import "./globals.css";
import { SiteFrame } from "@/components/layout/SiteFrame";
import { siteUrl } from "@/lib/site-seo";

export const revalidate = 60;

export const metadata: Metadata = {
  ...(siteUrl ? { metadataBase: new URL(siteUrl) } : {}),
  title: "Manish Vichare | AI & ML Student",
  description: "Manish Vichare’s student portfolio. Exploring artificial intelligence, machine learning and practical projects.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="bg-paper font-body text-ink">
        <SiteFrame>{children}</SiteFrame>
      </body>
    </html>
  );
}
