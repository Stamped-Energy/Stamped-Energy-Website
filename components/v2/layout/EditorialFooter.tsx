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
      <p className="font-mono text-[0.62rem] font-semibold uppercase tracking-[0.18em] text-white/50">{title}</p>
      <ul className="mt-4 space-y-2.5">
        {links.map((link) => (
          <li key={link.href}>
            <Link
              href={link.href}
              className="text-sm text-white/74 transition-colors hover:text-white"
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
      target={href.startsWith("http") ? "_blank" : undefined}
      rel={href.startsWith("http") ? "noopener noreferrer" : undefined}
      className="inline-flex h-9 w-9 items-center justify-center border border-white/[0.14] text-white/72 transition-colors hover:border-white/40 hover:text-white"
    >
      {children}
    </a>
  );
}

export function EditorialFooter() {
  return (
    <footer data-nav-theme="dark" className="relative overflow-hidden bg-secondary text-on-secondary">
      <div className="relative z-10 mx-auto max-w-[1400px] px-4 pt-16 sm:px-6 md:pt-20 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1.55fr)] lg:gap-14">
          <div className="max-w-sm">
            <Link href="/" aria-label="Stamped home" className="inline-flex items-center gap-2.5">
              <Image src="/LogoOrange.png" alt="" width={32} height={32} className="h-8 w-8" />
              <span className="font-display text-xl font-medium tracking-tight text-white">{siteConfig.name}</span>
            </Link>
            <p className="mt-5 text-sm leading-7 text-white/74">
              AI for plant operations. Making industrial plants smarter from the records they already keep.
            </p>
            <p className="mt-3 text-sm leading-7 text-white/52">
              Founded at IIT Roorkee by Vinayak Raizada and Utso Sarkar.
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-2">
              <SocialIcon href={`mailto:${siteConfig.contactEmail}`} label="Email Stamped">
                <svg width="15" height="15" viewBox="0 0 16 16" fill="none" aria-hidden>
                  <rect x="2" y="3.5" width="12" height="9" stroke="currentColor" strokeWidth="1.25" />
                  <path d="M2.5 4L8 8.5L13.5 4" stroke="currentColor" strokeWidth="1.25" />
                </svg>
              </SocialIcon>
              {COMPANY_LINKEDIN_URL ? (
                <SocialIcon href={COMPANY_LINKEDIN_URL} label="Stamped on LinkedIn">
                  <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden>
                    <path
                      d="M3.2 6.2V13M3.2 3.4V3.5M6.8 13V6.2M6.8 8.8C6.8 7.3 8 6.2 9.5 6.2C11 6.2 12.2 7.3 12.2 8.8V13"
                      stroke="currentColor"
                      strokeWidth="1.4"
                      strokeLinecap="square"
                    />
                  </svg>
                </SocialIcon>
              ) : null}
              <SocialIcon href={siteConfig.primaryCta.href} label="Book a site survey">
                <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden>
                  <path d="M4.5 11.5L11.5 4.5M11.5 4.5H6M11.5 4.5V10" stroke="currentColor" strokeWidth="1.35" strokeLinecap="square" />
                </svg>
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
        <div className="relative z-10 mt-12 flex flex-col gap-3 border-t border-white/10 pt-7 sm:flex-row sm:items-center sm:justify-between md:mt-14">
          <p className="text-sm text-white/48">© {new Date().getFullYear()} Stamped · AI for plant operations.</p>
          <a
            href={`mailto:${siteConfig.contactEmail}`}
            className="font-mono text-xs text-white/60 transition-colors hover:text-white"
          >
            {siteConfig.contactEmail}
          </a>
        </div>
      </div>
      <FooterSkyline />
    </footer>
  );
}
