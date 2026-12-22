import Link from "next/link";

import { v2HomeContent } from "@/lib/content";

export function V2ImprovementRows() {
  return (
    <section data-nav-theme="light" className="border-t border-outline-variant bg-white py-20 md:py-28">
      <div className="mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="font-mono text-[0.7rem] uppercase tracking-[0.2em] text-on-surface-variant">04 / IMPROVE</p>
            <h2 className="mt-4 max-w-2xl font-display text-3xl font-medium tracking-[-0.03em] text-on-surface md:text-4xl">
              Four improvement areas across the whole plant
            </h2>
          </div>
          <Link
            href="/solutions"
            className="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-primary hover:underline underline-offset-4"
          >
            All solutions →
          </Link>
        </div>
        <ul className="mt-12 divide-y divide-outline-variant border-y border-outline-variant">
          {v2HomeContent.improvementAreas.map((row) => (
            <li key={row.id}>
              <Link
                href={row.href}
                className="group grid gap-4 px-2 py-8 transition-colors hover:bg-surface-low md:grid-cols-[5.5rem_1fr_auto] md:items-center md:gap-8 md:px-4"
              >
                <span className="font-mono text-sm font-semibold text-on-surface-variant transition-colors group-hover:text-primary">
                  {row.code}
                </span>
                <div>
                  <h3 className="font-display text-2xl font-medium tracking-tight text-on-surface md:text-3xl">
                    {row.title}
                  </h3>
                  <p className="mt-2 max-w-xl text-sm leading-7 text-on-surface-variant">{row.copy}</p>
                </div>
                <span className="font-mono text-xs font-medium uppercase tracking-[0.16em] text-primary transition-transform group-hover:translate-x-1">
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
