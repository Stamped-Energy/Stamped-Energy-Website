"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";

import { industryRows } from "@/lib/content/industry-rows";

/** A plain list. Each row opens its photograph once, as it comes into view. */
export function IndustriesIndex() {
  const rowRefs = useRef<(HTMLLIElement | null)[]>([]);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => {
        if (!e.isIntersecting) return;
        (e.target as HTMLElement).dataset.open = "";
        io.unobserve(e.target);
      }),
      { rootMargin: "0px 0px -22% 0px" },
    );
    // Only the rows still below the screen are closed, so nothing on show ever blinks.
    rowRefs.current.forEach((row) => {
      if (!row || row.getBoundingClientRect().top < window.innerHeight) return;
      delete row.dataset.open;
      io.observe(row);
    });
    return () => io.disconnect();
  }, []);

  return (
    <section data-nav-theme="light" className="bg-white py-20 md:py-32">
      <ul className="mx-auto max-w-[1400px] px-5 sm:px-6 lg:px-10">
        {industryRows.map((row, i) => (
          <li
            key={row.id}
            id={row.id}
            ref={(el) => {
              rowRefs.current[i] = el;
            }}
            data-open=""
            className="group grid scroll-mt-24 items-center gap-6 border-t border-on-surface/80 py-8 md:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] md:gap-14 md:py-10"
          >
            <div>
              <h2 className="font-display text-[clamp(2.3rem,5.4vw,5rem)] font-medium leading-[0.98] tracking-[-0.045em] text-on-surface">{row.name}</h2>
              <p className="mt-4 max-w-[40ch] text-[1.05rem] leading-7 text-on-surface-variant md:text-[1.12rem]">{row.line}</p>
            </div>
            <div className="relative aspect-[16/9] overflow-hidden transition-[clip-path] duration-1000 ease-[cubic-bezier(0.19,1,0.22,1)] [clip-path:inset(0_0_0_100%_round_16px)] group-data-[open]:[clip-path:inset(0_0_0_0%_round_16px)]">
              <Image
                src={row.imageSrc}
                alt={row.imageAlt}
                fill
                sizes="(max-width: 768px) 100vw, 50vw"
                className="scale-[1.14] object-cover transition-transform duration-[1400ms] ease-[cubic-bezier(0.19,1,0.22,1)] group-data-[open]:scale-100"
              />
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
