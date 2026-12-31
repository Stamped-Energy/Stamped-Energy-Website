import type { ReactNode } from "react";

import { RevealHeading } from "@/components/v2/shared/RevealHeading";
import type { IndustryFaqItem } from "@/lib/content/types";
import { cn } from "@/lib/utils";

type FaqSectionProps = {
  items: readonly IndustryFaqItem[];
  title?: string;
  id?: string;
  className?: string;
  footer?: ReactNode;
};

/** Questions and answers. One answer is open at a time, and the other questions step back while it is read. */
export function FaqSection({ items, title = "Common questions", id, className = "bg-white", footer }: FaqSectionProps) {
  if (items.length === 0) {
    return null;
  }

  return (
    <section id={id} data-nav-theme="light" className={cn("scroll-mt-24 py-16 md:py-32", className)}>
      <div className="mx-auto grid max-w-[1400px] gap-12 px-5 sm:px-6 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-16 lg:px-10">
        <RevealHeading className="h-fit max-w-[14ch] text-balance font-display text-[clamp(2.2rem,4.6vw,4.1rem)] font-medium leading-[1.01] tracking-[-0.038em] text-on-surface lg:sticky lg:top-32">
          {title}
        </RevealHeading>
        <div>
          <ul className="group/faq divide-y divide-outline-variant border-y border-outline-variant">
            {items.map((item) => (
              <li key={item.id}>
                <details name="faq" className="group">
                  <summary className="cursor-pointer list-none py-6 font-display text-[1.1rem] font-medium text-on-surface transition-[color,opacity] duration-300 marker:content-none hover:text-primary hover:!opacity-100 focus-visible:!opacity-100 group-open:!opacity-100 group-has-[details[open]]/faq:opacity-60 [&::-webkit-details-marker]:hidden">
                    <span className="flex items-start justify-between gap-6">
                      <h3 className="min-w-0 flex-1">{item.question}</h3>
                      <span
                        className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-black/[0.045] font-mono text-base leading-none text-on-surface transition-all duration-300 group-open:rotate-45 group-open:bg-primary group-open:text-white motion-reduce:transition-none"
                        aria-hidden
                      >
                        +
                      </span>
                    </span>
                  </summary>
                  <p className="-mt-3 max-w-2xl pb-6 text-[1rem] leading-7 text-on-surface-variant">{item.answer}</p>
                </details>
              </li>
            ))}
          </ul>
          {footer}
        </div>
      </div>
    </section>
  );
}
