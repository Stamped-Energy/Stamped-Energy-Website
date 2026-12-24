import type { Metadata } from "next";

import { SITE_ORIGIN } from "@/lib/config/admin-host";
import { SHARE_ORIGIN } from "@/lib/config/site-preview";
import { siteConfig } from "@/lib/content";
import {
  DEFAULT_OG_IMAGE,
  DEFAULT_OG_IMAGE_ALT,
  DEFAULT_OG_IMAGE_PATH,
  GEO_METADATA,
  SEO_KEYWORDS,
} from "@/lib/seo/constants";
import { normalizeMetaDescription } from "@/lib/seo/meta-description";
import type { PageSeoConfig } from "@/lib/seo/pages";

export function absoluteUrl(path: string): string {
  const base = SITE_ORIGIN.replace(/\/$/, "");
  if (path === "/") {
    return `${base}/`;
  }
  return path.startsWith("/") ? `${base}${path}` : `${base}/${path}`;
}

/** The address a shared link carries. The same as the canonical one, except on a preview copy. */
export const shareUrl = (path: string) => absoluteUrl(path).replace(SITE_ORIGIN, SHARE_ORIGIN);

/** Home canonical / og:url — must keep trailing slash (Next metadata API strips it on `/`). */
export const HOME_CANONICAL_URL = absoluteUrl("/");

/** Page-level `alternates` replaces the root one, so every builder repeats the feed link. */
const FEED_ALTERNATE = { "application/rss+xml": "/feed.xml" };

/** Single-locale site: self-referential hreflang plus x-default, both the canonical URL. */
function languageAlternates(url: string) {
  return { "en-IN": url, "x-default": url };
}

type BuildPageMetadataOptions = {
  title: string;
  description: string;
  path: string;
  image?: string | null;
  type?: "website" | "article";
  /** Bypasses the root layout title template when set. */
  absoluteTitle?: string;
  publishedTime?: string;
  modifiedTime?: string;
  authors?: string[];
  tags?: string[];
  keywords?: string[];
  /** Extra phrases from on-page copy when `description` is under 120 characters (metadata only). */
  descriptionSupplements?: string[];
};

function resolveOgImage(image?: string | null): string {
  if (!image) {
    return DEFAULT_OG_IMAGE;
  }
  return image.startsWith("http") ? image : shareUrl(image);
}

function buildOpenGraphImages(image?: string | null) {
  const url = resolveOgImage(image);
  return [
    {
      url,
      width: 1200,
      height: 630,
      alt: DEFAULT_OG_IMAGE_ALT,
    },
  ];
}

export function buildPageMetadata({
  title,
  description,
  path,
  image,
  type = "website",
  absoluteTitle,
  publishedTime,
  modifiedTime,
  authors,
  tags,
  keywords,
  descriptionSupplements,
}: BuildPageMetadataOptions): Metadata {
  const url = absoluteUrl(path);
  const isHome = path === "/";
  const displayTitle = absoluteTitle ?? `${title} | ${siteConfig.name}`;
  const ogImages = buildOpenGraphImages(image);
  const metaDescription = normalizeMetaDescription(description, descriptionSupplements);

  return {
    title: absoluteTitle ? { absolute: absoluteTitle } : title,
    description: metaDescription,
    // Home canonical, og:url, and hreflang keep the trailing slash via app/(home)/layout.tsx.
    // Next metadata resolution strips `/` on the home URL.
    alternates: isHome
      ? { types: FEED_ALTERNATE }
      : { canonical: url, types: FEED_ALTERNATE, languages: languageAlternates(url) },
    other: { ...GEO_METADATA },
    ...(keywords?.length ? { keywords } : {}),
    openGraph: {
      title: displayTitle,
      description: metaDescription,
      ...(isHome ? {} : { url: shareUrl(path) }),
      type,
      siteName: siteConfig.name,
      locale: "en_IN",
      images: ogImages,
      ...(type === "article" && publishedTime
        ? {
            publishedTime,
            modifiedTime: modifiedTime ?? publishedTime,
            authors: authors ?? [siteConfig.name],
            tags,
          }
        : {}),
    },
    twitter: {
      card: "summary_large_image",
      title: displayTitle,
      description: metaDescription,
      images: [ogImages[0].url],
    },
  };
}

export function buildPageMetadataFromConfig(config: PageSeoConfig): Metadata {
  return buildPageMetadata({
    title: config.absoluteTitle,
    absoluteTitle: config.absoluteTitle,
    description: config.description,
    path: config.path,
    keywords: config.keywords ? [...config.keywords] : [...SEO_KEYWORDS],
  });
}

export const siteMetadataBase: Metadata = {
  metadataBase: new URL(SITE_ORIGIN),
  alternates: { types: FEED_ALTERNATE },
  other: { ...GEO_METADATA },
  keywords: [...SEO_KEYWORDS],
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  openGraph: {
    type: "website",
    locale: "en_IN",
    siteName: siteConfig.name,
    images: [
      {
        url: DEFAULT_OG_IMAGE,
        width: 1200,
        height: 630,
        alt: DEFAULT_OG_IMAGE_ALT,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    images: [DEFAULT_OG_IMAGE],
  },
};

export const defaultOgImageMetadata = {
  path: DEFAULT_OG_IMAGE_PATH,
  url: DEFAULT_OG_IMAGE,
  alt: DEFAULT_OG_IMAGE_ALT,
};
