import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  experimental: {
    // The styles travel inside the page: on a slow phone the opening no longer waits for a second file.
    inlineCss: true,
  },
  images: {
    qualities: [75, 90, 95],
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
        pathname: "/**",
      },
    ],
  },
  async headers() {
    return [
      // Baseline security headers on every response. No CSP here: the pages inline their styles and
      // Next.js hydration scripts, and Vercel Analytics posts to its own endpoint.
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=(), usb=()" },
        ],
      },
      // The plant scenes use many small pictures. A return visit within a day does not ask for them again.
      { source: "/brand/v2/:kind(plant|scenes)/:path*", headers: [{ key: "Cache-Control", value: "public, max-age=86400, stale-while-revalidate=604800" }] },
      // A copy put up for opinions stays out of search results.
      ...(process.env.SITE_PREVIEW === "1" ? [{ source: "/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }] }] : []),
    ];
  },
  async redirects() {
    return [
      {
        // Exact match only: do not redirect /blog/[slug] or /blog/admin
        source: "/blog",
        destination: "/case-studies",
        permanent: true,
      },
      {
        source: "/how-it-works",
        destination: "/platform",
        permanent: true,
      },
      {
        source: "/how-it-works/:path*",
        destination: "/platform",
        permanent: true,
      },
      {
        source: "/resources",
        destination: "/case-studies",
        permanent: true,
      },
      {
        source: "/resources/:path*",
        destination: "/case-studies",
        permanent: true,
      },
      // One Agents page and one Industries page (ADR-052). Old addresses land on the matching section.
      { source: "/solutions/:area(process|quality|planning)", destination: "/solutions#:area", permanent: true },
      { source: "/solutions/maintenance", destination: "/solutions/predictive-maintenance", permanent: true },
      // Energy and maintenance now have their own buyer pages (PR #51).
      { source: "/solutions/load-energy", destination: "/solutions/energy-optimization", permanent: true },
      { source: "/solutions/energy", destination: "/solutions/energy-optimization", permanent: true },
      { source: "/solutions/control", destination: "/solutions#process", permanent: true },
      { source: "/solutions/production", destination: "/solutions#planning", permanent: true },
      { source: "/solutions/equipment-intelligence", destination: "/solutions/predictive-maintenance", permanent: true },
      { source: "/industries/auto-components", destination: "/industries/automotive", permanent: true },
      { source: "/industries/chemical", destination: "/industries/chemicals", permanent: true },
      // Legacy blog slugs → the published posts (one hop, no chains).
      // Older notes, folded into one (RETIRED_SLUGS in lib/blog/local-posts.ts).
      {
        source: "/blog/weekend-furnace-holding-heat-treatment-cost",
        destination: "/blog/faridabad-precision-plant-floor-lessons",
        permanent: true,
      },
      {
        source: "/blog/shift-start-die-casting-margins",
        destination: "/blog/faridabad-precision-plant-floor-lessons",
        permanent: true,
      },
      {
        source: "/blog/metering-to-prescriptions-intelligence-gap",
        destination: "/blog/faridabad-precision-plant-floor-lessons",
        permanent: true,
      },
      {
        source: "/blog/2025-energy-reality-check-indian-manufacturers",
        destination: "/blog/faridabad-precision-plant-floor-lessons",
        permanent: true,
      },
      {
        source: "/blog/prescriptive-energy-forging-heat-treatment-plants",
        destination: "/blog/faridabad-precision-plant-floor-lessons",
        permanent: true,
      },
      {
        source: "/blog/weekend-furnace-holding-silent-cost",
        destination: "/blog/faridabad-precision-plant-floor-lessons",
        permanent: true,
      },
      {
        source: "/blog/why-shift-start-kills-die-casting-margins",
        destination: "/blog/faridabad-precision-plant-floor-lessons",
        permanent: true,
      },
      // Removed long ago, but search engines still list it.
      {
        source: "/blog/energy-decision-layer-large-chemical-plants-india",
        destination: "/blog/faridabad-precision-plant-floor-lessons",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
