import Link from "next/link";

import { RevealHeading } from "@/components/v2/shared/RevealHeading";
import { ScrollRuleDraw } from "@/components/v2/shared/ScrollMotion";
import { BEFORE_YOU_BOOK } from "@/lib/content/engagement";
import { siteConfig } from "@/lib/content/site";
import { cn } from "@/lib/utils";

type BeforeYouBookProps = {
  className?: string;
  showCta?: boolean;
};

/** Serene editorial accordion answers to questions owners ask before booking a survey. */
export function BeforeYouBook({ className, showCta = true }: BeforeYouBookProps) {
  const { title, items } = BEFORE_YOU_BOOK;

  return (
    <section data-nav-theme="light" className={cn("bg-white py-24 md:py-32", className)}>
      <div className="mx-auto max-w-[1400px] px-5 sm:px-6 lg:px-10">
        <ScrollRuleDraw className="mb-14" />
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-4 lg:sticky lg:top-28 lg:self-start">
            <RevealHeading className="max-w-sm text-balance font-display text-[clamp(1.9rem,3.2vw,2.7rem)] font-medium leading-[1.08] tracking-[-0.028em] text-on-surface">
              {title}
            </RevealHeading>
            {showCta ? (
              <div className="mt-8">
                <Link
                  href={siteConfig.primaryCta.href}
                  className="v2-cta-pill v2-cta-wipe inline-flex h-12 items-center bg-primary px-7 font-display text-[0.9rem] font-medium text-white transition-all hover:brightness-[1.05]"
                >
                  {siteConfig.primaryCta.label}
                </Link>
              </div>
            ) : null}
          </div>

          <div className="divide-y divide-outline-variant border-y border-outline-variant lg:col-span-8">
            {items.map((item, idx) => (
              <details key={item.id} open={idx === 0} className="group py-6">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-6 font-display text-[1.16rem] font-medium leading-snug tracking-[-0.015em] text-on-surface [&::-webkit-details-marker]:hidden">
                  <span>{item.question}</span>
                  <span
                    className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-outline-variant text-base text-on-surface-variant transition-transform duration-300 group-open:rotate-45 group-open:border-primary group-open:text-primary"
                    aria-hidden
                  >
                    +
                  </span>
                </summary>
                <p className="mt-4 max-w-2xl pr-8 text-[0.95rem] leading-7 text-on-surface-variant">
                  {item.answer}
                </p>
              </details>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
