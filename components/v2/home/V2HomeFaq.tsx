import { v2HomeContent } from "@/lib/content";

export function V2HomeFaq() {
  const { faq } = v2HomeContent;
  return (
    <section id="faq" data-nav-theme="light" className="border-t border-outline-variant bg-white py-16 md:py-24">
      <div className="mx-auto max-w-[900px] px-4 sm:px-6 lg:px-8">
        <p className="font-mono text-[0.7rem] uppercase tracking-[0.2em] text-on-surface-variant">{faq.eyebrow}</p>
        <h2 className="mt-4 text-center font-display text-3xl font-medium tracking-[-0.03em]">{faq.title}</h2>
        <ul className="mt-12 divide-y divide-outline-variant border-y border-outline-variant">
          {faq.items.map((item) => (
            <li key={item.id}>
              <details className="group py-5">
                <summary className="cursor-pointer list-none font-medium text-on-surface marker:content-none">
                  <span className="flex items-start justify-between gap-4">
                    {item.question}
                    <span className="font-mono text-primary group-open:rotate-45 transition-transform" aria-hidden>
                      +
                    </span>
                  </span>
                </summary>
                <p className="mt-3 text-sm leading-7 text-on-surface-variant">{item.answer}</p>
              </details>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}