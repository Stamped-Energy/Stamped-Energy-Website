"use client";

import Image from "next/image";
import { useRef } from "react";

import { useMotion } from "@/components/motion/MotionProvider";
import { gsap, useGSAP } from "@/lib/motion/gsap";

const SKYLINE_SRC = "/brand/v2/footer-plant-skyline.jpg";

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
        { yPercent: 7 },
        {
          yPercent: 0,
          ease: "none",
          scrollTrigger: {
            trigger: wrapRef.current,
            start: "top bottom",
            end: "bottom bottom",
            scrub: 0.45,
          },
        },
      );
    },
    { scope: wrapRef, dependencies: [isReady, prefersReducedMotion] },
  );

  return (
    <div
      ref={wrapRef}
      className="pointer-events-none relative mt-8 w-full overflow-hidden bg-secondary sm:mt-10"
      aria-hidden
    >
      <div
        ref={imgRef}
        className="relative mx-auto aspect-[1280/395] w-full max-w-[1680px] will-change-transform"
      >
        <Image
          src={SKYLINE_SRC}
          alt=""
          fill
          sizes="100vw"
          className="object-contain object-bottom opacity-[0.88]"
        />
        <div className="pointer-events-none absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-secondary to-transparent" />
      </div>
    </div>
  );
}
