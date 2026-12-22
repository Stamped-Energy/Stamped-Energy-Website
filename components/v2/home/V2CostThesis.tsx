import Link from "next/link";

import { v2HomeContent } from "@/lib/content";

const { thesis } = v2HomeContent;

export function V2CostThesis() {
  return (
    <section data-nav-theme="light" className="bg-white py-20 md:py-28 lg:py-32">
      <div className="mx-auto grid max-w-[1400px] gap-12 px-4 sm:px-6 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:gap-20 lg:px-8">
        <div>
          <p className="font-mono text-[0.7rem] font-medium uppercase tracking-[0.2em] text-on-surface-variant">
            {thesis.index}
          </p>
          <h2 className="mt-6 font-display text-[clamp(1.85rem,3.3vw,2.9rem)] font-medium leading-[1.07] tracking-[-0.03em] text-on-surface">
            {thesis.title}
          </h2>
        </div>
        <div className="flex flex-col justify-end border-t border-outline-variant pt-8 lg:border-t-0 lg:pt-0">
          <p className="text-base leading-8 text-on-surface-variant md:text-lg">{thesis.body}</p>
          <Link
            href={thesis.link.href}
            className="group mt-8 inline-flex w-fit items-center gap-2 font-mono text-xs font-semibold uppercase tracking-[0.16em] text-primary"
          >
            <span className="border-b border-primary/40 pb-0.5 transition-colors group-hover:border-primary">
              {thesis.link.label}
            </span>
            <span className="transition-transform group-hover:translate-x-1" aria-hidden>
              →
            </span>
          </Link>
        </div>
      </div>
    </section>
  );
}
