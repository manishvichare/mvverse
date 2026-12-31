"use client";

import { usePathname } from "next/navigation";
import dynamic from "next/dynamic";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { ScrollMotion } from "@/components/home/ScrollMotion";

const DotGrid = dynamic(() => import("@/components/effects/DotGrid"), { ssr: false });

export function SiteFrame({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  if (pathname.startsWith("/admin")) return <div className="admin-frame">{children}</div>;
  return (
    <div className="public-site">
      <div className="global-dot-grid-layer" aria-hidden="true">
        <DotGrid
          className="global-dot-grid"
          style={{}}
          baseColor="#007BA7"
          activeColor="#FF2D95"
          shape="circle"
          dotSize={3}
          gap={26}
          proximity={128}
          strength={0.72}
          bounce={0.4}
          tension={0.27}
          returnDuration={0.75}
          shockRadius={280}
          shockStrength={3}
          swell={0.45}
          stretch={0.3}
          glow={0.3}
          fade={0.08}
          intro
          opacity={0.48}
          mouseInteraction
          clickShock
          dpr={1.1}
        />
      </div>
      <Navbar />
      <main className="min-h-[60vh]">
        {pathname === "/" ? children : <ScrollMotion className="site-scroll-motion">{children}</ScrollMotion>}
      </main>
      <Footer />
    </div>
  );
}
