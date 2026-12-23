import type { Metadata } from "next";
import { Analytics } from "@vercel/analytics/next";
import { Azeret_Mono, DM_Sans, Hanken_Grotesk, Kalam } from "next/font/google";

import { SiteChrome } from "@/components/layout/SiteChrome";
import { MotionProvider } from "@/components/motion/MotionProvider";
import { JsonLd } from "@/components/seo/JsonLd";
import { siteConfig } from "@/lib/content";
import { GEO_METADATA } from "@/lib/seo/constants";
import { siteMetadataBase } from "@/lib/seo/metadata";
import { PAGE_SEO } from "@/lib/seo/pages";
import { organizationSchema, websiteSchema } from "@/lib/seo/schemas";
import { cn } from "@/lib/utils";

import "./globals.css";

const hankenGrotesk = Hanken_Grotesk({
  subsets: ["latin"],
  variable: "--font-hanken-grotesk",
  weight: ["300", "400", "500", "600"],
  display: "swap",
});

const dmSans = DM_Sans({
  subsets: ["latin"],
  variable: "--font-dm-sans",
  weight: ["400", "500"],
  display: "swap",
});

const azeretMono = Azeret_Mono({
  subsets: ["latin"],
  variable: "--font-azeret-mono",
  weight: ["400", "500", "600"],
  display: "swap",
});

/** Handwriting on plant records and slips. Never for headings or body copy. */
const kalam = Kalam({
  subsets: ["latin"],
  variable: "--font-kalam",
  weight: "400",
  display: "swap",
  preload: false,
});

export const metadata: Metadata = {
  ...siteMetadataBase,
  title: {
    default: siteConfig.name,
    template: `%s | ${siteConfig.name}`,
  },
  description: PAGE_SEO.home.description,
  other: {
    ...GEO_METADATA,
    "stamped-build": process.env.VERCEL_GIT_COMMIT_SHA?.slice(0, 7) ?? "local",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en-IN"
      data-motion-pending=""
      className={cn(hankenGrotesk.variable, dmSans.variable, azeretMono.variable, kalam.variable)}
      suppressHydrationWarning
    >
      <body
        className="min-h-screen bg-surface font-sans text-on-surface antialiased"
        suppressHydrationWarning
      >
        <JsonLd data={[organizationSchema, websiteSchema]} />
        <MotionProvider>
          <SiteChrome>{children}</SiteChrome>
        </MotionProvider>
        <Analytics />
      </body>
    </html>
  );
}
