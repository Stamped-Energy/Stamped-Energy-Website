"use client";

import { useRef } from "react";

import { useMotion } from "@/components/motion/MotionProvider";
import { gsap, useGSAP } from "@/lib/motion/gsap";

/**
 * The steelworks, standing on the footer's own orange.
 * Drawn by scripts/footer-print.mjs from a small model, so it stays sharp at any size. Phones get their own crop around the blast furnace.
 */
export function FooterSkyline() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const printRef = useRef<HTMLDivElement>(null);
  const { isReady, prefersReducedMotion } = useMotion();

  useGSAP(
    () => {
      if (!isReady || prefersReducedMotion || !printRef.current || !wrapRef.current) return;
      gsap.fromTo(
        printRef.current,
        { yPercent: 14 },
        {
          yPercent: 0,
          ease: "none",
          scrollTrigger: {
            trigger: wrapRef.current,
            start: "top bottom",
            end: "bottom bottom",
            scrub: 0.6,
          },
        },
      );
    },
    { scope: wrapRef, dependencies: [isReady, prefersReducedMotion] },
  );

  return (
    <div
      ref={wrapRef}
      className="pointer-events-none relative w-full overflow-hidden -mt-2 sm:-mt-[min(2vw,24px)]"
      aria-hidden
    >
      {/* The mask melts the top of the print into the page, so no edge can show in the sky. */}
      <div
        ref={printRef}
        className="will-change-transform [mask-image:linear-gradient(to_bottom,transparent,#000_9%)]"
      >
        <picture>
          <source media="(max-width: 639px)" srcSet="/brand/v2/footer-print-phone.svg" />
          <img
            src="/brand/v2/footer-print.svg"
            alt=""
            width={2880}
            height={1064}
            loading="lazy"
            decoding="async"
            className="block aspect-[1330/1130] w-full select-none object-cover object-bottom sm:aspect-[3180/1175] sm:max-h-[780px]"
          />
        </picture>
      </div>
    </div>
  );
}
