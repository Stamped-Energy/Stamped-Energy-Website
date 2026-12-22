import Image from "next/image";
import Link from "next/link";

import { FooterSkyline } from "@/components/v2/layout/FooterSkyline";
import { siteConfig } from "@/lib/content";
import { COMPANY_LINKEDIN_URL } from "@/lib/seo/constants";

type FooterLink = { label: string; href: string };

const FOOTER_COLUMNS: readonly {
  title: string;
  links: readonly FooterLink[];
  spanMobile?: boolean;
}[] = [
  {
    title: "Solutions",
    links: [
      { label: "Process", href: "/solutions/process" },
      { label: "Quality", href: "/solutions/quality" },
      { label: "Planning", href: "/solutions/planning" },
      { label: "Maintenance", href: "/solutions/maintenance" },
      { label: "All solutions", href: "/solutions" },
    ],
  },
  {
    title: "Industries",
    links: [
      { label: "Auto components", href: "/industries/automotive" },
      { label: "Steel", href: "/industries/steel" },
      { label: "Cement", href: "/industries/cement" },
      { label: "Pharma", href: "/industries/pharma" },
      { label: "Chemicals", href: "/industries/chemical" },
      { label: "All industries", href: "/industries" },
    ],
  },
  {
    title: "Company",
    spanMobile: true,
    links: [
      { label: "Platform", href: "/platform" },
      { label: "Field Notes", href: "/case-studies" },
      { label: "About", href: "/about" },
      { label: "Contact", href: "/contact" },
      { label: "Book a site survey", href: "/contact#survey" },
    ],
  },
];

function FooterColumn({
  title,
  links,
  spanMobile,
}: {
  title: string;
  links: readonly FooterLink[];
  spanMobile?: boolean;
}) {
  return (
    <div className={spanMobile ? "relative z-10 col-span-2 sm:col-span-1" : "relative z-10"}>
      <p className="font-mono text-[0.62rem] font-semibold uppercase tracking-[0.18em] text-primary">
        {title}
      </p>
      <ul
        className={
          spanMobile
            ? "mt-5 grid grid-cols-2 gap-x-8 gap-y-2.5 sm:block sm:space-y-2.5"
            : "mt-5 space-y-2.5"
        }
      >
        {links.map((link) => (
          <li key={link.href}>
            <Link
              href={link.href}
              className="whitespace-nowrap text-[0.9rem] leading-6 text-on-surface/78 transition-colors duration-200 hover:text-primary"
            >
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
      data-nav-theme="light"
      className="relative overflow-hidden bg-white text-on-surface"
    >
      <div className="relative z-10 mx-auto max-w-[1400px] px-5 pt-20 sm:px-6 md:pt-24 lg:px-10 lg:pt-28">
        <div className="grid gap-14 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.35fr)] lg:gap-16">
          <div className="max-w-xs">
            <Link
              href="/"
              aria-label="Stamped home"
              className="inline-flex items-center gap-3"
            >
              <Image
                src="/LogoOrange.png"
                alt=""
                width={34}
                height={34}
                className="h-[34px] w-[34px] shrink-0"
              />
              <span className="font-display text-[1.6rem] font-semibold leading-none tracking-[-0.03em] text-on-surface">
                {siteConfig.name}
              </span>
            </Link>

            <p className="mt-5 font-mono text-[0.64rem] font-semibold uppercase tracking-[0.2em] text-on-surface-variant">
              AI for plant operations
            </p>

            <p className="mt-3 max-w-[26ch] font-display text-[1.12rem] font-normal leading-snug tracking-[-0.015em] text-balance text-on-surface">
              Find and test better ways to run your plant.
            </p>

            <div className="mt-7 space-y-1 text-[0.82rem] leading-6 text-on-surface-variant">
              <p>© {new Date().getFullYear()} Stamped. All rights reserved.</p>
              <p className="flex flex-wrap items-center gap-2">
                <a
                  href={`mailto:${siteConfig.contactEmail}`}
                  className="transition-colors hover:text-primary"
                >
                  {siteConfig.contactEmail}
                </a>
                {COMPANY_LINKEDIN_URL ? (
                  <>
                    <span className="text-outline-variant" aria-hidden>
                      /
                    </span>
                    <a
                      href={COMPANY_LINKEDIN_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="transition-colors hover:text-primary"
                    >
                      LinkedIn
                    </a>
                  </>
                ) : null}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-x-8 gap-y-10 sm:grid-cols-3 sm:gap-x-10">
            {FOOTER_COLUMNS.map((col) => (
              <FooterColumn
                key={col.title}
                title={col.title}
                links={col.links}
                spanMobile={col.spanMobile}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Engraved red-duotone steel plant illustration rising seamlessly from pure white */}
      <FooterSkyline />
    </footer>
  );
}
