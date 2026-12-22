import Link from "next/link";

import { ScrollDriftCard } from "@/components/v2/shared/ScrollMotion";
import { industriesContent } from "@/lib/content";
import { IMPROVEMENT_AREA_LABELS } from "@/lib/content/industries";
import type { ImprovementAreaKey } from "@/lib/content/types";

const AREA_ORDER: ImprovementAreaKey[] = ["process", "quality", "planning", "maintenance"];

/** Industry x improvement-area grid: a clean editorial table on desktop, rounded cards on mobile. */
export function IndustriesHubMatrix() {
  const { matrix } = industriesContent.hub;

  return (
    <section id="by-area" data-nav-theme="light" className="scroll-mt-28 bg-[#F6F6F7] py-24 md:py-32">
      <div className="mx-auto max-w-[1400px] px-5 sm:px-6 lg:px-10">
        <div className="max-w-2xl">
          <h2 className="text-balance font-display text-[clamp(1.9rem,3.3vw,2.85rem)] font-medium leading-[1.08] tracking-[-0.028em] text-on-surface">
            {matrix.title}
          </h2>
          {matrix.description ? (
            <p className="mt-4 text-[0.98rem] leading-8 text-on-surface-variant">
              {matrix.description}
            </p>
          ) : null}
        </div>

        <ScrollDriftCard yFrom={20} yTo={0} className="mt-12 hidden overflow-hidden rounded-3xl border border-outline-variant bg-white shadow-[0_4px_24px_rgba(11,14,17,0.03)] lg:block">
          <table className="w-full table-fixed border-collapse text-left">
            <caption className="sr-only">{matrix.title}</caption>
            <thead>
              <tr className="border-b border-outline-variant bg-[#FAFAFB]">
                <th scope="col" className="w-[17%] px-6 py-5 font-mono text-[0.62rem] font-semibold uppercase tracking-[0.14em] text-on-surface-variant">
                  Industry
                </th>
                {AREA_ORDER.map((area) => (
                  <th key={area} scope="col" className="px-6 py-5">
                    <Link
                      href={IMPROVEMENT_AREA_LABELS[area].href}
                      className="font-mono text-[0.62rem] font-semibold uppercase tracking-[0.14em] text-primary hover:underline"
                    >
                      {IMPROVEMENT_AREA_LABELS[area].label}
                    </Link>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {matrix.rows.map((row) => (
                <tr key={row.id} className="border-b border-outline-variant/60 transition-colors last:border-b-0 hover:bg-[#FAFAFB]">
                  <th scope="row" className="px-6 py-6 align-top">
                    <Link
                      href={row.href}
                      className="font-display text-[1.08rem] font-medium tracking-[-0.015em] text-on-surface transition-colors hover:text-primary"
                    >
                      {row.name}
                    </Link>
                  </th>
                  {AREA_ORDER.map((area) => (
                    <td key={area} className="px-6 py-6 align-top text-[0.9rem] leading-6 text-on-surface-variant">
                      {row.cells[area]}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </ScrollDriftCard>

        <ul className="mt-10 grid gap-4 md:grid-cols-2 lg:hidden">
          {matrix.rows.map((row) => (
            <li key={row.id} className="rounded-2xl border border-outline-variant bg-white p-6">
              <Link href={row.href} className="font-display text-xl font-medium text-on-surface hover:text-primary">
                {row.name} →
              </Link>
              <dl className="mt-4 space-y-3">
                {AREA_ORDER.map((area) => (
                  <div key={area}>
                    <dt className="font-mono text-[0.58rem] font-semibold uppercase tracking-[0.14em] text-primary">
                      {IMPROVEMENT_AREA_LABELS[area].label}
                    </dt>
                    <dd className="mt-0.5 text-sm leading-6 text-on-surface-variant">{row.cells[area]}</dd>
                  </div>
                ))}
              </dl>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
