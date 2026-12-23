"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";

import { useMotion } from "@/components/motion/MotionProvider";
import { measureSectionProgress } from "@/lib/motion/scroll-curve";

/** Subtle scroll-scrubbed receding dot-grid datum strip anchoring the field notes archive. */
export function CaseStudiesArchitecturalBand() {
  const sectionRef = useRef<HTMLElement>(null);
  const lineRef = useRef<SVGLineElement>(null);
  const bgRef = useRef<HTMLDivElement>(null);
  const { prefersReducedMotion } = useMotion();

  useEffect(() => {
    if (prefersReducedMotion) return;
    let rafId = 0;

    const update = () => {
      const p = measureSectionProgress(sectionRef.current, 0.95, 0.05);
      if (lineRef.current) {
        lineRef.current.style.strokeDashoffset = (100 - p * 100).toFixed(2);
      }
      if (bgRef.current) {
        const tx = (0.5 - p) * 24;
        bgRef.current.style.transform = `translate3d(${tx.toFixed(1)}px, 0, 0)`;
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
  }, [prefersReducedMotion]);

  return (
    <section
      ref={sectionRef}
      data-nav-theme="light"
      aria-label="Field notes overview"
      className="iso-floor-canvas relative overflow-hidden border-y border-[#0B0E11]/[0.06] py-14 md:py-16"
    >
      <div
        ref={bgRef}
        className="iso-floor-dots-plane pointer-events-none absolute -inset-[12%] will-change-transform"
        aria-hidden
      />

      <div className="relative mx-auto max-w-[1400px] px-5 sm:px-6 lg:px-10">
        <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div className="flex items-start gap-4">
            <span className="mt-2 relative flex h-2.5 w-2.5 shrink-0">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary opacity-60" />
              <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-primary" />
            </span>
            <div>
              <p className="font-display text-[1.25rem] font-medium leading-snug tracking-[-0.02em] text-[#0B0E11] md:text-[1.4rem]">
                Notes written from real shifts, plant walks and baseline studies.
              </p>
              <p className="mt-1 text-[0.9rem] text-[#0B0E11]/62">
                No fabricated metrics or client names. Practical write-ups for plant heads and process engineers.
              </p>
            </div>
          </div>

          <div className="flex shrink-0 flex-wrap gap-2.5">
            <Link
              href="/platform"
              className="v2-cta-pill inline-flex h-10 items-center border border-[#0B0E11]/12 bg-white px-5 font-display text-[0.84rem] font-medium text-[#0B0E11] transition-colors hover:border-[#0B0E11]"
            >
              See the platform
            </Link>
            <Link
              href="/industries"
              className="v2-cta-pill inline-flex h-10 items-center border border-[#0B0E11]/12 bg-white px-5 font-display text-[0.84rem] font-medium text-[#0B0E11] transition-colors hover:border-primary hover:text-primary"
            >
              Industries →
            </Link>
          </div>
        </div>

        <svg
          viewBox="0 0 1000 8"
          preserveAspectRatio="none"
          className="mt-9 h-2 w-full"
          aria-hidden
        >
          <line x1="0" y1="4" x2="1000" y2="4" stroke="#0B0E11" strokeOpacity="0.1" strokeWidth="1.5" />
          <line
            ref={lineRef}
            x1="0"
            y1="4"
            x2="1000"
            y2="4"
            pathLength="100"
            strokeDasharray="100"
            strokeDashoffset="100"
            stroke="#F75440"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
        </svg>
      </div>
    </section>
  );
}
