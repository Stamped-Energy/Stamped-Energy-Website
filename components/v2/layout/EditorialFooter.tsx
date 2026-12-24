import Link from "next/link";

import { StampedMarkSvg } from "@/components/v2/layout/EditorialNavbar";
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
    title: "Product",
    links: [
      { label: "Platform", href: "/platform" },
      { label: "Agents", href: "/solutions" },
      { label: "Industries", href: "/industries" },
    ],
  },
  {
    title: "Agents",
    links: [
      { label: "Process", href: "/solutions#process" },
      { label: "Quality", href: "/solutions#quality" },
      { label: "Planning", href: "/solutions#planning" },
      { label: "Maintenance", href: "/solutions#maintenance" },
    ],
  },
  {
    title: "Company",
    spanMobile: true,
    links: [
      { label: "About", href: "/about" },
      { label: "Field Notes", href: "/case-studies" },
      { label: "Book a site survey", href: "/contact" },
    ],
  },
];

/** White on orange: links answer with an underline, since the colour is already spent. */
const LINK =
  "underline decoration-transparent decoration-1 underline-offset-[5px] transition-colors duration-200 hover:decoration-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white";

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
      <p className="border-t border-white/45 pt-4 font-display text-[1.02rem] font-semibold tracking-[-0.01em]">
        {title}
      </p>
      <ul
        className={
          spanMobile
            ? "mt-4 grid grid-cols-2 gap-x-6 gap-y-2.5 sm:block sm:space-y-2.5"
            : "mt-4 space-y-2.5"
        }
      >
        {links.map((link) => (
          <li key={link.href}>
            <Link
              href={link.href}
              className={`whitespace-nowrap text-[1.02rem] font-medium leading-7 ${LINK}`}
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
      data-nav-theme="orange"
      className="relative -mt-px overflow-hidden bg-primary text-white shadow-[0_1px_0_var(--color-primary)]"
    >
      <div className="relative z-10 mx-auto max-w-[1400px] px-5 pt-16 sm:px-6 md:pt-20 lg:px-10">
        <div className="grid gap-12 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.35fr)] lg:gap-16">
          <div className="max-w-xs">
            <Link
              href="/"
              aria-label="Stamped home"
              className="inline-flex items-center gap-[10px] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white [&_path]:fill-white"
            >
              <StampedMarkSvg size={36} />
              <span className="font-display text-[1.85rem] font-semibold leading-none tracking-[-0.035em]">
                {siteConfig.name}
              </span>
            </Link>

            <p className="mt-5 font-display text-[1.25rem] font-medium leading-snug tracking-[-0.015em]">
              AI for plant operations.
            </p>

            <div className="mt-7 space-y-1 text-[1rem] font-medium leading-7">
              <p>© {new Date().getFullYear()} Stamped. All rights reserved.</p>
              <p className="flex flex-wrap items-center gap-2">
                <a
                  href={`mailto:${siteConfig.contactEmail}`}
                  className={LINK}
                >
                  {siteConfig.contactEmail}
                </a>
                {COMPANY_LINKEDIN_URL ? (
                  <>
                    <span aria-hidden>
                      /
                    </span>
                    <a
                      href={COMPANY_LINKEDIN_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={LINK}
                    >
                      LinkedIn
                    </a>
                  </>
                ) : null}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-x-6 gap-y-9 sm:grid-cols-3 sm:gap-x-8">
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

      {/* The plant stands on the same orange as the links, so the footer is one picture. */}
      <FooterSkyline />
    </footer>
  );
}
