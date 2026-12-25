"use client";

import { usePathname } from "next/navigation";

import { EditorialFooter } from "@/components/v2/layout/EditorialFooter";
import { EditorialNavbar } from "@/components/v2/layout/EditorialNavbar";
import { RouteMotionSync } from "@/components/motion/RouteMotionSync";

type SiteChromeProps = {
  children: React.ReactNode;
};

export function SiteChrome({ children }: SiteChromeProps) {
  const pathname = usePathname();
  const isBlogAdmin = pathname.startsWith("/blog/admin");

  if (isBlogAdmin) {
    return <>{children}</>;
  }

  return (
    <>
      <a
        href="#main"
        className="fixed left-4 top-4 z-[60] -translate-y-[200%] rounded-full bg-on-surface px-5 py-3 font-display text-[0.95rem] font-medium text-white focus:translate-y-0"
      >
        Skip to content
      </a>
      <RouteMotionSync />
      <EditorialNavbar />
      <main id="main" tabIndex={-1} className="min-w-0 overflow-x-clip outline-none">{children}</main>
      <EditorialFooter />
    </>
  );
}
