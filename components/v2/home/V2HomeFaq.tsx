import { RevealHeading } from "@/components/v2/shared/RevealHeading";
import { v2HomeContent } from "@/lib/content";

export function V2HomeFaq() {
  const { faq } = v2HomeContent;
  return (
    <section
      id="faq"
      data-nav-theme="light"
      className="scroll-mt-24 bg-white py-16 md:py-32"
    >
      <div className="mx-auto grid max-w-[1400px] gap-12 px-5 sm:px-6 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-16 lg:px-10">
        <RevealHeading className="h-fit max-w-[14ch] text-balance font-display text-[clamp(2.2rem,4.6vw,4.1rem)] font-medium leading-[1.01] tracking-[-0.038em] text-on-surface lg:sticky lg:top-32">
          {faq.title}
        </RevealHeading>
        {/* One answer is open at a time, and the other questions step back while it is read. */}
        <ul className="group/faq divide-y divide-outline-variant border-y border-outline-variant">
          {faq.items.map((item) => (
            <li key={item.id}>
              <details name="home-faq" className="group py-6">
                <summary className="cursor-pointer list-none font-display text-[1.1rem] font-medium text-on-surface transition-[color,opacity] duration-300 hover:text-primary group-has-[details[open]]/faq:opacity-60 group-open:!opacity-100 focus-visible:!opacity-100 hover:!opacity-100 marker:content-none">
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
