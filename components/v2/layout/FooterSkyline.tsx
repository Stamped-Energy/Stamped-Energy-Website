"use client";

import { useRef } from "react";

import { useMotion } from "@/components/motion/MotionProvider";
import { gsap, useGSAP } from "@/lib/motion/gsap";

/** Cut by scripts/engrave-footer.cjs. */
const ENGRAVING_SRC = "/brand/v2/footer-plant-lines-3200.webp";
const ENGRAVING_SET = `/brand/v2/footer-plant-lines-1600.webp 1600w, ${ENGRAVING_SRC} 3200w`;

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
        { yPercent: 10, scale: 1.05 },
        {
          yPercent: 0,
          scale: 1,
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
      className="pointer-events-none relative mt-8 w-full overflow-hidden bg-white sm:mt-10 lg:mt-12"
      aria-hidden
    >
      <div
        ref={imgRef}
        className="relative mx-auto w-full max-w-[2400px] will-change-transform"
      >
        <img
          src={ENGRAVING_SRC}
          srcSet={ENGRAVING_SET}
          sizes="(max-width: 640px) 160vw, 100vw"
          alt=""
          width={3200}
          height={960}
          loading="lazy"
          decoding="async"
          className="block h-[48vw] w-full select-none object-cover object-[52%_100%] sm:h-auto"
        />
      </div>
    </div>
  );
}
