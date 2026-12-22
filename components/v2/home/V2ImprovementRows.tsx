import Link from "next/link";

import { v2HomeContent } from "@/lib/content";

export function V2ImprovementRows() {
  return (
    <section data-nav-theme="light" className="bg-white py-28 md:py-36 lg:py-40">
      <div className="mx-auto max-w-[1400px] px-5 sm:px-6 lg:px-10">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="font-mono text-[0.65rem] font-semibold uppercase tracking-[0.2em] text-primary">
              05 / IMPROVE
            </p>
            <h2 className="mt-4 max-w-2xl font-display text-[clamp(2rem,3.6vw,3.15rem)] font-normal leading-[1.06] tracking-[-0.03em] text-on-surface">
              Four linked functions across the whole plant
            </h2>
          </div>
          <Link
            href="/solutions"
            className="font-mono text-[0.66rem] font-semibold uppercase tracking-[0.18em] text-primary transition-opacity hover:opacity-75"
          >
            All solutions →
          </Link>
        </div>

        <ul className="mt-16 divide-y divide-outline-variant border-y border-outline-variant">
          {v2HomeContent.improvementAreas.map((row) => (
            <li key={row.id}>
              <Link
                href={row.href}
                className="group grid gap-4 px-2 py-9 transition-colors duration-200 hover:bg-surface-low/80 md:grid-cols-[5.5rem_18rem_1fr_auto] md:items-center md:gap-8 md:px-4 md:py-11"
              >
                <span className="font-mono text-xs font-semibold tracking-[0.12em] text-on-surface-variant transition-colors group-hover:text-primary">
                  {row.code}
                </span>
                <h3 className="font-display text-[1.85rem] font-normal tracking-[-0.025em] text-on-surface md:text-[2.25rem]">
                  {row.title}
                </h3>
                <p className="max-w-lg text-[0.95rem] leading-7 text-on-surface-variant">
                  {row.copy}
                </p>
                <span className="font-mono text-[0.64rem] font-semibold uppercase tracking-[0.18em] text-primary transition-transform duration-200 group-hover:translate-x-1">
                  Open →
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
