import Link from "next/link";

import { BUYER_GUIDE_LINKS } from "@/lib/content/buyer-pages";

/** Editorial cross-links to AI-search buyer pages — crawlers and readers, not top nav. */
export function BuyerGuidesStrip() {
  return (
    <section data-nav-theme="light" className="border-t border-outline-variant bg-[#F6F6F7] py-14 md:py-20">
      <div className="mx-auto max-w-[1400px] px-5 sm:px-6 lg:px-10">
        <p className="font-mono text-[0.78rem] font-semibold uppercase tracking-[0.12em] text-on-surface-variant">Guides for plant teams</p>
        <ul className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:gap-x-8 sm:gap-y-3">
          {BUYER_GUIDE_LINKS.map((link) => (
            <li key={link.href}>
              <Link
                href={link.href}
                className="border-b border-on-surface/25 pb-0.5 font-display text-[1.05rem] font-medium text-on-surface transition-colors hover:border-primary hover:text-primary"
              >
                {link.label}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}