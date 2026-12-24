"use client";

import { useRef } from "react";

import { useMotion } from "@/components/motion/MotionProvider";
import { gsap, useGSAP } from "@/lib/motion/gsap";

/**
 * The steelworks, printed in two colours: white on the footer's own orange.
 * Phones get their own crop around the blast furnace.
 */
const WIDE_SET = [1600, 2400, 3180].map((w) => `/brand/v2/footer-print-${w}.webp ${w}w`).join(", ");
const PHONE_SET = [800, 1330].map((w) => `/brand/v2/footer-print-phone-${w}.webp ${w}w`).join(", ");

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
      className="pointer-events-none relative w-full overflow-hidden sm:-mt-[min(4vw,44px)]"
      aria-hidden
    >
      {/* The mask melts the top of the print into the page, so no edge can show in the sky. */}
      <div
        ref={printRef}
        className="will-change-transform [mask-image:linear-gradient(to_bottom,transparent,#000_9%)]"
      >
        <picture>
          <source media="(max-width: 639px)" srcSet={PHONE_SET} sizes="100vw" />
          <img
            src="/brand/v2/footer-print-2400.webp"
            srcSet={WIDE_SET}
            sizes="100vw"
            alt=""
            width={3180}
            height={1175}
            loading="lazy"
            decoding="async"
            className="block aspect-[1330/1130] w-full select-none object-cover object-bottom sm:aspect-[3180/1175] sm:max-h-[780px]"
          />
        </picture>
      </div>
    </div>
  );
}
