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
      gsap.to(imgRef.current, {
        yPercent: 6,
        ease: "none",
        scrollTrigger: {
          trigger: wrapRef.current,
          start: "top bottom",
          end: "bottom bottom",
          scrub: 0.5,
        },
      });
    },
    { scope: wrapRef, dependencies: [isReady, prefersReducedMotion] },
  );

  return (
    <div
      ref={wrapRef}
      className="pointer-events-none absolute inset-x-0 bottom-0 h-[min(52vh,420px)] overflow-hidden"
      aria-hidden
    >
      <div
        className="absolute inset-0 bg-gradient-to-b from-secondary via-secondary/40 to-transparent"
        style={{ zIndex: 1 }}
      />
      <div ref={imgRef} className="absolute inset-x-0 bottom-0 h-[115%] will-change-transform" style={{ zIndex: 0 }}>
        <Image
          src={SKYLINE_SRC}
          alt=""
          fill
          sizes="100vw"
          className="object-cover object-bottom grayscale contrast-[1.12] brightness-[0.55]"
        />
      </div>
      <div
        className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-secondary to-transparent"
        style={{ zIndex: 2 }}
      />
    </div>
  );
}