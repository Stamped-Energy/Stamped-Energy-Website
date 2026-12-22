import Link from "next/link";

import { ScrollDriftCard, ScrollRuleDraw } from "@/components/v2/shared/ScrollMotion";
import { BEFORE_YOU_BOOK } from "@/lib/content/engagement";
import { siteConfig } from "@/lib/content/site";
import { cn } from "@/lib/utils";

type BeforeYouBookProps = {
  className?: string;
  showCta?: boolean;
};

/** Short, honest answers to the questions owners ask before booking a survey. */
export function BeforeYouBook({ className, showCta = true }: BeforeYouBookProps) {
  const { title, items } = BEFORE_YOU_BOOK;

  return (
    <section data-nav-theme="light" className={cn("bg-white py-24 md:py-32", className)}>
      <div className="mx-auto max-w-[1400px] px-5 sm:px-6 lg:px-10">
        <ScrollRuleDraw className="mb-14" />
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-14">
          <div className="lg:col-span-4">
            <h2 className="max-w-sm text-balance font-display text-[clamp(1.9rem,3.2vw,2.7rem)] font-medium leading-[1.08] tracking-[-0.028em] text-on-surface">
              {title}
            </h2>
            {showCta ? (
              <div className="mt-8 hidden lg:block">
                <Link
                  href={siteConfig.primaryCta.href}
                  className="v2-cta-pill v2-cta-wipe inline-flex h-12 items-center bg-primary px-7 font-display text-[0.9rem] font-medium text-white transition-all hover:brightness-[1.05]"
                >
                  {siteConfig.primaryCta.label}
                </Link>
              </div>
            ) : null}
          </div>
          <dl className="grid gap-4 sm:grid-cols-2 lg:col-span-8">
            {items.map((item, idx) => (
              <ScrollDriftCard
                key={item.id}
                yFrom={14 + (idx % 2) * 8}
                yTo={0}
                className="rounded-2xl bg-[#F6F6F7] p-6 md:p-7"
              >
                <dt className="font-display text-[1.08rem] font-medium tracking-[-0.015em] text-on-surface">
                  {item.question}
                </dt>
                <dd className="mt-2.5 text-[0.92rem] leading-7 text-on-surface-variant">{item.answer}</dd>
              </ScrollDriftCard>
            ))}
          </dl>
          {showCta ? (
            <div className="lg:hidden">
              <Link
                href={siteConfig.primaryCta.href}
                className="v2-cta-pill v2-cta-wipe inline-flex h-12 w-full items-center justify-center bg-primary px-7 font-display text-[0.9rem] font-medium text-white sm:w-auto"
              >
                {siteConfig.primaryCta.label}
              </Link>
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}
