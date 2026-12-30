import Link from "next/link";

import { StampedMarkSvg } from "@/components/v2/layout/EditorialNavbar";
import { FooterSkyline } from "@/components/v2/layout/FooterSkyline";
import { siteConfig } from "@/lib/content";
import { COMPANY_LINKEDIN_URL } from "@/lib/seo/constants";

type FooterLink = { label: string; href: string };

const EXPLORE: readonly FooterLink[] = [
  { label: "Platform", href: "/platform" },
  { label: "Agents", href: "/solutions" },
  { label: "Industries", href: "/industries" },
  { label: "Field Notes", href: "/case-studies" },
  { label: "About", href: "/about" },
];

const GUIDES: readonly FooterLink[] = [
  { label: "Scrap and downtime", href: "/solutions/scrap-and-downtime" },
  { label: "Energy optimization", href: "/solutions/energy-optimization" },
  { label: "Predictive maintenance", href: "/solutions/predictive-maintenance" },
  { label: "AI vs MES and SCADA", href: "/compare/industrial-ai-vs-mes-scada-dashboards" },
];

const AGENTS: readonly FooterLink[] = [
  { label: "Process", href: "/solutions#process" },
  { label: "Quality", href: "/solutions#quality" },
  { label: "Planning", href: "/solutions#planning" },
  { label: "Maintenance", href: "/solutions#maintenance" },
];

/** White on orange: links answer with an underline, since the colour is already spent. */
const LINK =
  "underline decoration-transparent decoration-1 underline-offset-[6px] transition-colors duration-200 hover:decoration-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white";
const BIG = `inline-block whitespace-nowrap py-1 font-display text-[1.25rem] font-medium leading-[1.4] tracking-[-0.02em] md:text-[1.4rem] ${LINK}`;
const TITLE = "text-[1rem] leading-6";

function LinkList({ title, titleHref, links }: { title: string; titleHref?: string; links: readonly FooterLink[] }) {
  return (
    <div>
      <p className={TITLE}>{titleHref ? <Link href={titleHref} className={LINK}>{title}</Link> : title}</p>
      <ul className="mt-3 md:mt-4">
        {links.map((link) => (
          <li key={link.href}>
            <Link href={link.href} className={BIG}>
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function EditorialFooter() {
  return (
    <footer
      data-nav-theme="orange"
      className="relative -mt-px overflow-hidden bg-primary text-white shadow-[0_1px_0_var(--color-primary)]"
    >
      <div className="relative z-10 mx-auto max-w-[1400px] px-5 sm:px-6 lg:px-10">
        <div className="grid gap-12 border-t border-white/50 pb-12 pt-10 md:pb-16 md:pt-14 lg:grid-cols-12 lg:gap-x-8">
          <div className="lg:col-span-4">
            <Link
              href="/"
              aria-label="Stamped home"
              className="inline-flex items-center gap-3 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white md:gap-4 [&_path]:fill-white [&_svg]:size-11 md:[&_svg]:size-14"
            >
              <StampedMarkSvg size={56} />
              <span className="font-display text-[2.4rem] font-semibold leading-none tracking-[-0.045em] md:text-[3.2rem]">
                {siteConfig.name}
              </span>
            </Link>
            <p className="mt-4 font-display text-[1.25rem] font-medium leading-snug tracking-[-0.02em] md:mt-6 md:text-[1.4rem]">
              AI for plant operations.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-2 lg:col-span-8 lg:grid-cols-[0.75fr_0.8fr_1.35fr_1.1fr] lg:gap-x-6">
            <LinkList title="Explore" links={EXPLORE} />
            <LinkList title="Agents" titleHref="/solutions" links={AGENTS} />
            <LinkList title="Guides" links={GUIDES} />
            <div className="col-span-2 sm:col-span-1">
              <p className={TITLE}>Contact</p>
              <ul className="mt-3 md:mt-4">
                <li>
                  <a href={`mailto:${siteConfig.contactEmail}`} className={BIG}>
                    {siteConfig.contactEmail}
                  </a>
                </li>
                {COMPANY_LINKEDIN_URL ? (
                  <li>
                    <a href={COMPANY_LINKEDIN_URL} target="_blank" rel="noopener noreferrer" className={BIG}>
                      LinkedIn
                    </a>
                  </li>
                ) : null}
              </ul>
            </div>
          </div>
        </div>
        <div className="flex items-center justify-between gap-6 border-t border-white/50 pt-4 text-[1rem] leading-6 md:pt-5">
          <p>© {new Date().getFullYear()} Stamped<span className="hidden sm:inline">. All rights reserved.</span></p>
          <a href="#top" className={`shrink-0 ${LINK}`}>
            Back to top
          </a>
        </div>
      </div>

      {/* The plant stands on the same orange as the links, so the footer is one picture. */}
      <FooterSkyline />
    </footer>
  );
}
