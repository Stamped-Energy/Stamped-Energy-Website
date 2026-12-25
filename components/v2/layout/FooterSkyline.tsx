"use client";

import { useRef } from "react";

import { useMotion } from "@/components/motion/MotionProvider";
import { gsap, useGSAP } from "@/lib/motion/gsap";

/**
 * The steelworks print, in white ink on the footer's own orange. The file holds only the ink, white on black;
 * screen blending lets the orange through wherever there is none, so no edge or box can show.
 * Phones get their own crop around the blast furnace.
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
      className="pointer-events-none relative w-full mix-blend-screen overflow-hidden -mt-2 sm:-mt-[min(2vw,24px)]"
      aria-hidden
    >
      {/* The mask melts the top of the print into the page, so no edge can show in the sky. */}
      <div
        ref={printRef}
        className="will-change-transform [mask-image:linear-gradient(to_bottom,transparent,#000_9%)]"
      >
        <picture>
          <source media="(max-width: 639px)" srcSet="/brand/v2/footer-print-phone.webp" />
          <img
            loading="lazy"
            src="/brand/v2/footer-print.webp"
            srcSet="/brand/v2/footer-print-1600.webp 1600w, /brand/v2/footer-print.webp 3180w"
            sizes="100vw"
            alt=""
            width={3180}
            height={1175}
            fetchPriority="low"
            decoding="async"
            className="block aspect-[1330/1130] w-full select-none object-cover object-bottom sm:aspect-[3180/1175] sm:max-h-[780px]"
          />
        </picture>
      </div>
    </div>
  );
}
