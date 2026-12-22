import Link from "next/link";

import { v2HomeContent } from "@/lib/content";

export function V2ClosingBand() {
  const { closing } = v2HomeContent;
  return (
    <section data-nav-theme="orange" className="bg-primary py-20 text-white md:py-24">
      <div className="mx-auto flex max-w-[1400px] flex-col gap-10 px-5 sm:px-6 lg:flex-row lg:items-end lg:justify-between lg:px-10">
        <div className="max-w-2xl">
          <p className="font-mono text-[0.64rem] font-semibold uppercase tracking-[0.2em] text-white/80">
            Next step
          </p>
          <h2 className="mt-4 font-display text-[clamp(2rem,3.8vw,3.1rem)] font-medium leading-[1.06] tracking-[-0.03em] text-balance">
            {closing.title}
          </h2>
          <p className="mt-4 max-w-xl text-sm leading-7 text-white/92 md:text-base">{closing.body}</p>
        </div>
        <Link
          href={closing.cta.href}
          className="v2-cta-rect v2-cta-wipe inline-flex h-14 shrink-0 items-center justify-center bg-secondary px-8 font-mono text-[0.7rem] font-semibold uppercase tracking-[0.15em] text-white transition-[filter] hover:brightness-110"
        >
          {closing.cta.label}
        </Link>
      </div>
    </section>
  );
}
