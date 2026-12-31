"use client";

import { usePathname } from "next/navigation";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";

export function SiteFrame({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  if (pathname.startsWith("/admin")) return <div className="admin-frame">{children}</div>;
  return (
    <div className="public-site">
      <Navbar />
      <main className="min-h-[60vh]">{children}</main>
      <Footer />
    </div>
  );
}
