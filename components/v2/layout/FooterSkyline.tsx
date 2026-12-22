"use client";

import { useRef } from "react";

import { useMotion } from "@/components/motion/MotionProvider";
import { gsap, useGSAP } from "@/lib/motion/gsap";

const ENGRAVING_SRC = "/brand/v2/footer-engraving-plant.webp";

export function FooterSkyline() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const imgRef = useRef<HTMLDivElement>(null);
  const { isReady, prefersReducedMotion } = useMotion();

  useGSAP(
    () => {
      if (!isReady || prefersReducedMotion || !imgRef.current || !wrapRef.current) {
        return;
      }
      gsap.fromTo(
        imgRef.current,
        { yPercent: 6, scale: 1.025 },
        {
          yPercent: 0,
          scale: 1,
          ease: "none",
          scrollTrigger: {
            trigger: wrapRef.current,
            start: "top bottom",
            end: "bottom bottom",
            scrub: 0.55,
          },
        },
      );
    },
    { scope: wrapRef, dependencies: [isReady, prefersReducedMotion] },
  );

  return (
    <div
      ref={wrapRef}
      className="pointer-events-none relative mt-8 w-full overflow-hidden bg-white sm:mt-10 lg:mt-12"
      aria-hidden
    >
      <div
        ref={imgRef}
        className="relative mx-auto w-full max-w-[1920px] will-change-transform"
      >
        {/* Pure #FFFFFF keyed engraving from Figma Page 2 reference */}
        <img
          src={ENGRAVING_SRC}
          alt=""
          width={2400}
          height={720}
          loading="lazy"
          decoding="async"
          className="block h-auto w-full select-none object-cover object-bottom"
        />
        <div className="pointer-events-none absolute inset-x-0 top-0 h-10 bg-gradient-to-b from-white to-transparent" />
      </div>
    </div>
  );
}
