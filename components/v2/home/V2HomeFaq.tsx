import { v2HomeContent } from "@/lib/content";

export function V2HomeFaq() {
  const { faq } = v2HomeContent;
  return (
    <section
      id="faq"
      data-nav-theme="light"
      className="scroll-mt-24 border-t border-outline-variant bg-white py-20 md:py-28"
    >
      <div className="mx-auto max-w-[920px] px-4 sm:px-6 lg:px-8">
        <p className="font-mono text-[0.7rem] uppercase tracking-[0.2em] text-on-surface-variant">{faq.eyebrow}</p>
        <h2 className="mt-4 font-display text-3xl font-medium tracking-[-0.03em] text-on-surface md:text-4xl">
          {faq.title}
        </h2>
        <ul className="mt-12 divide-y divide-outline-variant border-y border-outline-variant">
          {faq.items.map((item) => (
            <li key={item.id}>
              <details className="group py-5">
                <summary className="cursor-pointer list-none font-medium text-on-surface transition-colors hover:text-primary marker:content-none">
                  <span className="flex items-start justify-between gap-6">
                    <span>{item.question}</span>
                    <span
                      className="shrink-0 font-mono text-base text-primary transition-transform duration-300 group-open:rotate-45"
                      aria-hidden
                    >
                      +
                    </span>
                  </span>
                </summary>
                <p className="mt-3 max-w-2xl text-sm leading-7 text-on-surface-variant">{item.answer}</p>
              </details>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
