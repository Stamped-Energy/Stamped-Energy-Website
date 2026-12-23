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
      <RouteMotionSync />
      <EditorialNavbar />
      <main className="min-w-0 overflow-x-clip">{children}</main>
      <EditorialFooter />
    </>
  );
}
