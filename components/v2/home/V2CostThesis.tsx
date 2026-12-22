import Link from "next/link";

import { v2HomeContent } from "@/lib/content";

const { thesis } = v2HomeContent;

export function V2CostThesis() {
  return (
    <section data-nav-theme="light" className="bg-white py-20 md:py-28 lg:py-32">
      <div className="mx-auto grid max-w-[1400px] gap-12 px-4 sm:px-6 lg:grid-cols-2 lg:gap-20 lg:px-8">
        <div>
          <p className="font-mono text-[0.7rem] font-medium uppercase tracking-[0.2em] text-on-surface-variant">
            {thesis.index}
          </p>
          <h2 className="mt-6 font-display text-[clamp(1.75rem,3.2vw,2.75rem)] font-medium leading-[1.08] tracking-[-0.03em] text-on-surface">
            {thesis.title}
          </h2>
        </div>
        <div className="flex flex-col justify-end">
          <p className="text-base leading-8 text-on-surface-variant md:text-lg">{thesis.body}</p>
          <Link
            href={thesis.link.href}
            className="mt-8 inline-flex font-mono text-xs font-semibold uppercase tracking-[0.16em] text-primary"
          >
            {thesis.link.label} →
          </Link>
        </div>
      </div>
    </section>
  );
}