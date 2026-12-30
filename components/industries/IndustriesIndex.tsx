"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef } from "react";

import { clamp, smootherstep } from "@/lib/motion/scroll-curve";
import { useTrack } from "@/lib/motion/useTrack";
import { industryRows } from "@/lib/content/industry-rows";

/** A plain list. Each row opens its photograph as it reaches the middle of the screen. */
export function IndustriesIndex() {
  const listRef = useRef<HTMLUListElement>(null);
  const rowRefs = useRef<(HTMLLIElement | null)[]>([]);

  useTrack(
    listRef,
    () => {
      // Reduced motion keeps every photograph open and still.
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const vh = window.innerHeight;
      rowRefs.current.forEach((row) => {
        if (!row) return;
        const r = row.getBoundingClientRect();
        const seen = smootherstep(clamp((vh * 0.92 - r.top) / (vh * 0.42)));
        row.style.setProperty("--open", seen.toFixed(3));
        row.style.setProperty("--slide", clamp((vh - r.top) / (vh + r.height)).toFixed(3));
      });
    },
    { start: "top bottom", end: "bottom top", scrub: 0.3 },
  );

  return (
    <section data-nav-theme="light" className="bg-white py-20 md:py-32">
      <ul ref={listRef} className="mx-auto max-w-[1400px] px-5 sm:px-6 lg:px-10">
        {industryRows.map((row, i) => (
          <li
            key={row.id}
            ref={(el) => {
              rowRefs.current[i] = el;
            }}
            style={{ ["--open" as string]: 1, ["--slide" as string]: 0.5 }}
            className="border-t border-on-surface/80 py-8 md:py-10"
          >
            <Link
              href={row.href}
              className="group grid items-center gap-6 md:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] md:gap-14"
            >
              <div>
                <h2 className="font-display text-[clamp(2.3rem,5.4vw,5rem)] font-medium leading-[0.98] tracking-[-0.045em] text-on-surface transition-colors group-hover:text-primary">
                  {row.name}
                </h2>
                <p className="mt-4 max-w-[40ch] text-[1.05rem] leading-7 text-on-surface-variant md:text-[1.12rem]">{row.line}</p>
                <p className="mt-6 font-display text-[1rem] font-medium text-on-surface underline decoration-on-surface/25 underline-offset-4 transition-colors group-hover:text-primary group-hover:decoration-primary">
                  {row.exploreLabel}
                </p>
              </div>
              <div className="relative aspect-[16/9] overflow-hidden [clip-path:inset(0_0_0_calc((1-var(--open))*100%)_round_16px)]">
                <Image
                  src={row.imageSrc}
                  alt={row.imageAlt}
                  fill
                  sizes="(max-width: 768px) 100vw, 50vw"
                  className="object-cover [transform:translateY(calc((var(--slide)-0.5)*12%))_scale(1.14)]"
                />
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
