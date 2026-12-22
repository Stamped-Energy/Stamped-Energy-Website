import Link from "next/link";

import { v2HomeContent } from "@/lib/content";

export function V2ClosingBand() {
  const { closing } = v2HomeContent;
  return (
  <>
      <section data-nav-theme="orange" className="bg-primary py-16 text-white md:py-20">
        <div className="mx-auto flex max-w-[1400px] flex-col gap-8 px-4 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <h2 className="font-display text-[clamp(1.75rem,3.5vw,2.75rem)] font-medium leading-[1.06] tracking-[-0.03em]">
              {closing.title}
            </h2>
            <p className="mt-4 text-sm leading-7 text-white/90 md:text-base">{closing.body}</p>
          </div>
          <Link
            href={closing.cta.href}
            className="v2-cta-rect inline-flex h-14 shrink-0 items-center justify-center bg-secondary px-8 text-sm font-semibold uppercase tracking-[0.1em] text-white transition-[filter] hover:brightness-110"
          >
            {closing.cta.label}
          </Link>
        </div>
      </section>
    </>
  );
}