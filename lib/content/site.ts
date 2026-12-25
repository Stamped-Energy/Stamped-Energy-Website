import type { NavLink } from "./types";
import { icp } from "./icp";

/** Click-to-chat link, e.g. https://wa.me/91XXXXXXXXXX. WhatsApp buttons render only when this is set. */
const whatsappUrl = process.env.NEXT_PUBLIC_WHATSAPP_URL?.trim() ?? "";

export const siteConfig = {
  name: "Stamped",
  tagline: "AI for plant operations",
  description: icp.seo.entityDefinition,
  /** Public Case Studies & Blogs listing */
  blogUrl: "/case-studies",
  /** Legacy inbox kept until the stamped.work domain mailbox is live. */
  contactEmail: "contact@stamped.work",
  whatsappUrl,
  primaryCta: { label: "Book a site survey", href: "/contact" },
} as const;

/** Main navigation: left cluster, centred wordmark, right cluster. */
export const editorialNavLeft = [
  { label: "Platform", href: "/platform" },
  { label: "Agents", href: "/solutions" },
  { label: "Industries", href: "/industries" },
] as const;

export const editorialNavRight = [
  { label: "About", href: "/about" },
  {
    label: "Field Notes",
    href: "/case-studies",
    activePrefixes: ["/blog/", "/case-studies/"],
  },
] as const;

export const navLinks: NavLink[] = [
  { label: "Platform", href: "/platform" },
  { label: "Agents", href: "/solutions" },
  { label: "Industries", href: "/industries" },
  { label: "Field Notes", href: "/case-studies", activePrefixes: ["/blog/"] },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
];
