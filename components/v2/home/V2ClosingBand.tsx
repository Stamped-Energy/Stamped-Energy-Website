"use client";

import Link from "next/link";
import { useRef } from "react";

import { useMotion } from "@/components/motion/MotionProvider";
import { StampedMarkSvg } from "@/components/v2/layout/EditorialNavbar";
import { v2HomeContent } from "@/lib/content";
import { gsap, useGSAP } from "@/lib/motion/gsap";

export function V2ClosingBand() {
  const { closing } = v2HomeContent;
  const wrapRef = useRef<HTMLElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const markRef = useRef<HTMLDivElement>(null);
  const { isReady, prefersReducedMotion } = useMotion();

  useGSAP(
    () => {
      if (!isReady || prefersReducedMotion || !wrapRef.current) return;
      if (cardRef.current) {
        gsap.fromTo(
          cardRef.current,
          { scale: 0.95, y: 26 },
          {
            scale: 1,
            y: 0,
            ease: "none",
            scrollTrigger: {
              trigger: wrapRef.current,
              start: "top 92%",
              end: "top 40%",
              scrub: 0.45,
            },
          },
        );
      }
      if (markRef.current) {
        gsap.fromTo(
          markRef.current,
          { rotate: -24 },
          {
            rotate: 68,
            ease: "none",
            scrollTrigger: {
              trigger: markRef.current,
              start: "top bottom",
              end: "bottom top",
              scrub: 0.5,
            },
          },
        );
      }
    },
    { scope: wrapRef, dependencies: [isReady, prefersReducedMotion] },
  );

  return (
    <section ref={wrapRef} data-nav-theme="light" className="bg-white pb-8 pt-10 md:pt-16">
      <div className="mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-10">
        <div
          ref={cardRef}
          className="flex flex-col gap-10 rounded-[28px] bg-primary px-7 py-14 text-white will-change-transform sm:px-10 md:rounded-[36px] md:px-14 md:py-20 lg:flex-row lg:items-end lg:justify-between lg:px-16"
        >
          <div className="max-w-2xl">
            <h2 className="font-display text-[clamp(2rem,3.8vw,3.15rem)] font-medium leading-[1.06] tracking-[-0.032em] text-balance">
              {closing.title}
            </h2>
            <p className="mt-4 max-w-xl text-[0.98rem] leading-7 text-white/92 md:text-[1.04rem]">
              {closing.body}
            </p>
          </div>
          <Link
            href={closing.cta.href}
            className="v2-cta-pill inline-flex h-13 shrink-0 items-center justify-center bg-secondary px-8 py-3.5 font-display text-[0.92rem] font-medium text-white transition-all duration-200 hover:bg-white hover:text-on-surface"
          >
            {closing.cta.label}
          </Link>
        </div>

        {/* Quiet Forgis-inspired closing brand-mark moment */}
        <div className="flex flex-col items-center justify-center pt-20 pb-4 md:pt-28">
          <div ref={markRef} className="will-change-transform" aria-hidden>
            <StampedMarkSvg size={88} />
          </div>
        </div>
      </div>
    </section>
  );
}
