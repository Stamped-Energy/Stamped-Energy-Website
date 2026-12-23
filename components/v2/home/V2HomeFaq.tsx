import { RevealHeading } from "@/components/v2/shared/RevealHeading";
import { v2HomeContent } from "@/lib/content";

export function V2HomeFaq() {
  const { faq } = v2HomeContent;
  return (
    <section
      id="faq"
      data-nav-theme="light"
      className="scroll-mt-24 bg-white py-24 md:py-32"
    >
      <div className="mx-auto max-w-[920px] px-5 sm:px-6 lg:px-10">
        <RevealHeading className="text-balance font-display text-[clamp(2rem,3.4vw,3rem)] font-medium tracking-[-0.03em] text-on-surface">
          {faq.title}
        </RevealHeading>
        <ul className="mt-12 divide-y divide-outline-variant border-y border-outline-variant">
          {faq.items.map((item) => (
            <li key={item.id}>
              <details className="group py-6">
                <summary className="cursor-pointer list-none font-display text-[1.1rem] font-medium text-on-surface transition-colors hover:text-primary marker:content-none">
                  <span className="flex items-start justify-between gap-6">
                    <span>{item.question}</span>
                    <span
                      className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-black/[0.045] font-mono text-base text-on-surface transition-all duration-300 group-open:rotate-45 group-open:bg-primary group-open:text-white"
                      aria-hidden
                    >
                      +
                    </span>
                  </span>
                </summary>
                <p className="mt-3 max-w-2xl text-[0.95rem] leading-7 text-on-surface-variant">
                  {item.answer}
                </p>
              </details>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
