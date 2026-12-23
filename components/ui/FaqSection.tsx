import { RevealHeading } from "@/components/v2/shared/RevealHeading";
import type { IndustryFaqItem } from "@/lib/content/types";
import { cn } from "@/lib/utils";

type FaqSectionProps = {
  items: readonly IndustryFaqItem[];
  title?: string;
  className?: string;
};

export function FaqSection({ items, title = "Common questions", className = "bg-white" }: FaqSectionProps) {
  if (items.length === 0) {
    return null;
  }

  return (
    <section data-nav-theme="light" className={cn("py-24 md:py-32", className)}>
      <div className="mx-auto max-w-[920px] px-5 sm:px-6 lg:px-10">
        <RevealHeading className="text-balance font-display text-[clamp(1.9rem,3.4vw,2.9rem)] font-medium tracking-[-0.03em] text-on-surface">
          {title}
        </RevealHeading>

        <ul className="mt-12 divide-y divide-outline-variant border-y border-outline-variant">
          {items.map((item) => (
            <li key={item.id}>
              <details className="group py-6 [&_summary::-webkit-details-marker]:hidden">
                <summary className="flex cursor-pointer list-none items-start justify-between gap-6 font-display text-[1.08rem] font-medium text-on-surface outline-none transition-colors hover:text-primary focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2">
                  <span className="min-w-0 flex-1">{item.question}</span>
                  <span
                    aria-hidden="true"
                    className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-black/[0.045] font-mono text-base leading-none text-on-surface transition-all duration-300 group-open:rotate-45 group-open:bg-primary group-open:text-white"
                  >
                    +
                  </span>
                </summary>
                <p className="mt-3 max-w-2xl text-[0.95rem] leading-7 text-on-surface-variant">{item.answer}</p>
              </details>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
