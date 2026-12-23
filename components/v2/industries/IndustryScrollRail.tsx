"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef } from "react";

import { useMotion } from "@/components/motion/MotionProvider";
import { getVerticalPage, type VerticalSlug } from "@/lib/content";
import { IMPROVEMENT_AREA_LABELS } from "@/lib/content/industries";
import { getSegmentImageFocus } from "@/lib/industries/imageFocus";
import { measureSectionProgress } from "@/lib/motion/scroll-curve";

/** Crisp architectural dot-grid rail linking the four improvement areas & scrubbed process strip. */
export function IndustryScrollRail({ slug }: { slug: VerticalSlug }) {
  const page = getVerticalPage(slug);
  const sectionRef = useRef<HTMLElement>(null);
  const lineRef = useRef<SVGLineElement>(null);
  const stripRef = useRef<HTMLDivElement>(null);
  const { prefersReducedMotion } = useMotion();

  useEffect(() => {
    if (!page || prefersReducedMotion) return;
    let rafId = 0;

    const update = () => {
      const p = measureSectionProgress(sectionRef.current, 0.92, 0.08);
      if (lineRef.current) {
        const dash = 100 - p * 100;
        lineRef.current.style.strokeDashoffset = dash.toFixed(2);
      }
      if (stripRef.current) {
        const tx = (0.5 - p) * 28;
        stripRef.current.style.transform = `translate3d(${tx.toFixed(1)}px, 0, 0)`;
      }
    };

    const onScroll = () => {
      if (rafId) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [page, prefersReducedMotion]);

  if (!page) return null;

  const areas = page.improvementAreas?.items ?? [];
  const plantItems = page.plantBand.items.slice(0, 4);

  return (
    <section
      ref={sectionRef}
      data-nav-theme="light"
      aria-label="Plant line progression"
      className="iso-floor-canvas overflow-hidden border-y border-[#0B0E11]/[0.06] py-16 md:py-20"
    >
      <div className="mx-auto max-w-[1400px] px-5 sm:px-6 lg:px-10">
        {/* Continuous scrubbed conduit across the 4 plant areas */}
        <div className="relative">
          <svg
            viewBox="0 0 1000 12"
            preserveAspectRatio="none"
            className="pointer-events-none absolute left-0 right-0 top-[15px] hidden h-3 w-full md:block"
            aria-hidden
          >
            <line x1="0" y1="6" x2="1000" y2="6" stroke="#0B0E11" strokeOpacity="0.12" strokeWidth="1.5" />
            <line
              ref={lineRef}
              x1="0"
              y1="6"
              x2="1000"
              y2="6"
              pathLength="100"
              strokeDasharray="100"
              strokeDashoffset="100"
              stroke="#F75440"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
          </svg>

          <ol className="relative z-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {areas.map((item, idx) => {
              const meta = IMPROVEMENT_AREA_LABELS[item.area];
              return (
                <li key={item.area}>
                  <Link
                    href={meta.href}
                    className="group block rounded-2xl border border-[#0B0E11]/[0.08] bg-white/94 p-5 shadow-[0_10px_28px_-14px_rgba(11,14,17,0.1)] backdrop-blur-sm transition-colors hover:border-[#F75440]/50"
                  >
                    <div className="flex items-center justify-between">
                      <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-[#FFF2F0] font-mono text-[0.62rem] font-semibold text-[#F75440]">
                        0{idx + 1}
                      </span>
                      <span className="font-mono text-[0.6rem] font-semibold uppercase tracking-[0.14em] text-[#0B0E11]/48 transition-colors group-hover:text-[#F75440]">
                        {meta.label}
                      </span>
                    </div>
                    <p className="mt-4 font-display text-[1.08rem] font-medium leading-snug tracking-[-0.015em] text-[#0B0E11]">
                      {item.title}
                    </p>
                  </Link>
                </li>
              );
            })}
          </ol>
        </div>

        {/* Parallax plant process strip linking directly to #in-this-plant anchors */}
        {plantItems.length > 0 ? (
          <div className="mt-10 overflow-hidden">
            <div ref={stripRef} className="grid grid-cols-2 gap-4 will-change-transform md:grid-cols-4 md:gap-5">
              {plantItems.map((item) => (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  className="group block overflow-hidden rounded-2xl border border-[#0B0E11]/[0.07] bg-white p-2 shadow-[0_8px_24px_-14px_rgba(11,14,17,0.08)]"
                >
                  <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xl bg-[#F6F6F7]">
                    <Image
                      src={item.imageSrc}
                      alt={item.imageAlt}
                      fill
                      sizes="(max-width: 768px) 46vw, 22vw"
                      className={`${getSegmentImageFocus(item.id)} transition-transform duration-700 ease-[cubic-bezier(0.19,1,0.22,1)] group-hover:scale-[1.04]`}
                    />
                  </div>
                  <div className="flex items-center justify-between gap-2 px-2 pb-1.5 pt-3">
                    <span className="truncate font-display text-[0.92rem] font-medium text-[#0B0E11] group-hover:text-[#F75440]">
                      {item.title}
                    </span>
                    <span className="shrink-0 font-mono text-[0.65rem] text-[#0B0E11]/40 group-hover:text-[#F75440]" aria-hidden>
                      ↓
                    </span>
                  </div>
                </a>
              ))}
            </div>
          </div>
        ) : null}
      </div>
    </section>
  );
}
