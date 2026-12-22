import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";

import { FooterSkyline } from "@/components/v2/layout/FooterSkyline";
import { footerLinks, siteConfig } from "@/lib/content";
import { COMPANY_LINKEDIN_URL } from "@/lib/seo/constants";

function FooterColumn({
  title,
  links,
}: {
  title: string;
  links: readonly { label: string; href: string }[];
}) {
  return (
    <div className="relative z-10">
      <p className="font-mono text-[0.62rem] font-semibold uppercase tracking-[0.18em] text-white/55">{title}</p>
      <ul className="mt-4 space-y-2.5">
        {links.map((link) => (
          <li key={link.href}>
            <Link
              href={link.href}
              className="text-sm text-white/72 transition-colors hover:text-white"
            >
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

function SocialIcon({ children, href, label }: { children: ReactNode; href: string; label: string }) {
  return (
    <a
      href={href}
      aria-label={label}
      className="inline-flex h-9 w-9 items-center justify-center border border-white/15 text-white/75 transition-colors hover:border-white/35 hover:text-white"
    >
      {children}
    </a>
  );
}

export function EditorialFooter() {
  return (
    <footer data-nav-theme="dark" className="relative overflow-hidden bg-secondary text-on-secondary">
      <FooterSkyline />
      <div className="relative z-10 mx-auto max-w-[1400px] px-4 pb-10 pt-16 sm:px-6 md:pt-20 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1.55fr)] lg:gap-14">
          <div className="max-w-sm">
            <Link href="/" aria-label="Stamped home" className="inline-flex items-center gap-2.5">
              <Image src="/LogoOrange.png" alt="" width={36} height={36} className="h-9 w-9" />
              <span className="font-display text-xl font-medium tracking-tight text-white">{siteConfig.name}</span>
            </Link>
            <p className="mt-5 text-sm leading-7 text-white/72">
              AI for plant operations. Making industrial plants smarter from the records they already keep.
            </p>
            <p className="mt-3 text-sm leading-7 text-white/55">
              Founded at IIT Roorkee by Vinayak Raizada and Utso Sarkar.
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-2">
              <SocialIcon href={`mailto:${siteConfig.contactEmail}`} label="Email Stamped">
                <span className="font-mono text-xs">@</span>
              </SocialIcon>
              {COMPANY_LINKEDIN_URL ? (
                <SocialIcon href={COMPANY_LINKEDIN_URL} label="Stamped on LinkedIn">
                  <span className="font-mono text-[0.65rem] font-semibold">in</span>
                </SocialIcon>
              ) : null}
              <SocialIcon href={siteConfig.primaryCta.href} label="Book a site survey">
                <span className="font-mono text-sm">↗</span>
              </SocialIcon>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-4 sm:gap-6">
            <FooterColumn title="Company" links={footerLinks.explore} />
            <FooterColumn title="Solutions" links={footerLinks.solutions} />
            <FooterColumn title="Industries" links={footerLinks.industries} />
            <FooterColumn title="Resources" links={footerLinks.resources} />
          </div>
        </div>
        <div className="relative z-10 mt-12 flex flex-col gap-3 border-t border-white/10 pt-8 sm:flex-row sm:items-center sm:justify-between md:mt-16">
          <p className="text-sm text-white/45">© {new Date().getFullYear()} Stamped · AI for plant operations.</p>
          <a
            href={`mailto:${siteConfig.contactEmail}`}
            className="font-mono text-xs text-white/55 transition-colors hover:text-white/80"
          >
            {siteConfig.contactEmail}
          </a>
        </div>
        <div className="pointer-events-none relative z-0 mt-8 h-[min(36vh,280px)] sm:h-[min(40vh,320px)]" aria-hidden />
      </div>
    </footer>
  );
}