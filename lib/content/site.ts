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

/** Slim v2 editorial nav: left cluster, centred wordmark, right cluster (no dropdowns). */
export const editorialNavLeft = [
  { label: "Platform", href: "/platform" },
  { label: "About", href: "/about" },
] as const;

export const editorialNavRight = [
  {
    label: "Field Notes",
    href: "/case-studies",
    activePrefixes: ["/blog/", "/case-studies/"],
  },
] as const;

/** Legacy mega-menu links (footer + mobile drawer). */
export const navLinks: NavLink[] = [
  { label: "What we improve", href: "/solutions", megaMenu: "solutions" },
  { label: "How it works", href: "/platform" },
  { label: "Industries", href: "/industries", megaMenu: "industries" },
  {
    label: "Resources",
    href: "/case-studies",
    activePrefixes: ["/blog/"],
  },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
];

export const footerLinks = {
  explore: [
    { label: "Platform", href: "/platform" },
    { label: "Solutions hub", href: "/solutions" },
    { label: "Industries hub", href: "/industries" },
    { label: "Field Notes", href: "/case-studies" },
    { label: "About", href: "/about" },
    { label: "Contact", href: "/contact" },
  ],
  solutions: [
    { label: "Process", href: "/solutions/process" },
    { label: "Quality", href: "/solutions/quality" },
    { label: "Planning", href: "/solutions/planning" },
    { label: "Maintenance", href: "/solutions/maintenance" },
    { label: "How it works", href: "/platform" },
  ],
  industries: [
    { label: "Auto components", href: "/industries/automotive" },
    { label: "Steel", href: "/industries/steel" },
    { label: "Cement", href: "/industries/cement" },
    { label: "Pharma", href: "/industries/pharma" },
    { label: "Chemicals", href: "/industries/chemical" },
    { label: "All industries", href: "/industries" },
  ],
  resources: [{ label: "Notes from the plant floor", href: siteConfig.blogUrl }],
  company: [
    { label: "About", href: "/about" },
    { label: "Contact", href: "/contact" },
  ],
} as const;
