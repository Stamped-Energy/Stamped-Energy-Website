import type { ReactNode } from "react";

import { HOME_CANONICAL_URL, shareUrl } from "@/lib/seo/metadata";

/**
 * Next.js metadata resolution drops the trailing slash on the home canonical, og:url, and hreflang.
 * Hoisted <link> / <meta> tags keep https://stamped.work/ aligned with sitemap and JSON-LD.
 */
export default function HomeLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <link rel="canonical" href={HOME_CANONICAL_URL} />
      <link rel="alternate" hrefLang="en-IN" href={HOME_CANONICAL_URL} />
      <link rel="alternate" hrefLang="x-default" href={HOME_CANONICAL_URL} />
      <meta property="og:url" content={shareUrl("/")} />
      {children}
    </>
  );
}
