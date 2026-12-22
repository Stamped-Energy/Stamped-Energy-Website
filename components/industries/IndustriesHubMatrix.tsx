"use client";

import Link from "next/link";
import { useState } from "react";

import { industriesContent } from "@/lib/content";
import { IMPROVEMENT_AREA_LABELS } from "@/lib/content/industries";
import type { ImprovementAreaKey } from "@/lib/content/types";
import { cn } from "@/lib/utils";

const AREA_ORDER: ImprovementAreaKey[] = ["process", "quality", "planning", "maintenance"];

/** Interactive single-area editorial matrix: replaces the dense 5x4 spreadsheet wall while keeping all cells in DOM. */
export function IndustriesHubMatrix() {
  const { matrix } = industriesContent.hub;
  const [selectedArea, setSelectedArea] = useState<ImprovementAreaKey>("process");

  return (
    <section id="by-area" data-nav-theme="light" className="scroll-mt-28 bg-[#F6F6F7] py-24 md:py-32">
      <div className="mx-auto max-w-[1400px] px-5 sm:px-6 lg:px-10">
        <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <h2 className="text-balance font-display text-[clamp(1.9rem,3.3vw,2.85rem)] font-medium leading-[1.08] tracking-[-0.028em] text-on-surface">
              {matrix.title}
            </h2>
            {matrix.description ? (
              <p className="mt-3 text-[0.96rem] leading-7 text-on-surface-variant">
                {matrix.description}
              </p>
            ) : null}
          </div>

          {/* Sleek segmented area tabs */}
          <div
            role="tablist"
            aria-label="Improvement areas"
            className="inline-flex flex-wrap gap-1.5 self-start rounded-full border border-outline-variant bg-white p-1.5"
          >
            {AREA_ORDER.map((area) => {
              const active = selectedArea === area;
              return (
                <button
                  key={area}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setSelectedArea(area)}
                  className={cn(
                    "rounded-full px-4 py-2 font-mono text-[0.62rem] font-semibold uppercase tracking-[0.12em] transition-colors",
                    active
                      ? "bg-secondary text-white"
                      : "text-on-surface-variant hover:text-on-surface",
                  )}
                >
                  {IMPROVEMENT_AREA_LABELS[area].label}
                </button>
              );
            })}
          </div>
        </div>

        {/* All panels kept in DOM for SEO; only active area displays visually */}
        <div className="mt-12">
          {AREA_ORDER.map((area) => {
            const active = selectedArea === area;
            return (
              <div
                key={area}
                role="tabpanel"
                aria-hidden={!active}
                className={cn(!active && "hidden")}
              >
                <ul className="divide-y divide-outline-variant border-y border-outline-variant">
                  {matrix.rows.map((row, idx) => (
                    <li key={row.id}>
                      <Link
                        href={row.href}
                        className="group grid gap-3 py-7 transition-colors md:grid-cols-[4rem_15rem_1fr_auto] md:items-center md:gap-8"
                      >
                        <span className="font-mono text-[0.64rem] font-semibold tracking-[0.14em] text-primary">
                          0{idx + 1}
                        </span>
                        <span className="font-display text-[1.35rem] font-medium tracking-[-0.02em] text-on-surface transition-colors group-hover:text-primary">
                          {row.name}
                        </span>
                        <span className="max-w-2xl text-[0.95rem] leading-7 text-on-surface-variant">
                          {row.cells[area]}
                        </span>
                        <span
                          className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-outline-variant bg-white text-on-surface transition-all group-hover:translate-x-0.5 group-hover:border-primary group-hover:bg-primary group-hover:text-white"
                          aria-hidden
                        >
                          →
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>

                <div className="mt-6 flex justify-end">
                  <Link
                    href={IMPROVEMENT_AREA_LABELS[area].href}
                    className="font-mono text-[0.64rem] font-semibold uppercase tracking-[0.14em] text-primary hover:underline"
                  >
                    Explore {IMPROVEMENT_AREA_LABELS[area].label.toLowerCase()} →
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
