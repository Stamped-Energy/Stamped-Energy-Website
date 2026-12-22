"use client";

import Image from "next/image";
import { useRef } from "react";

import { useMotion } from "@/components/motion/MotionProvider";
import { V2VerificationPanel } from "@/components/v2/home/V2VerificationPanel";
import { v2HomeContent } from "@/lib/content";
import { gsap, useGSAP } from "@/lib/motion/gsap";

const { verification } = v2HomeContent;

export function V2VerificationBand() {
  const sectionRef = useRef<HTMLElement>(null);
  const arcRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const { isReady, prefersReducedMotion } = useMotion();

  useGSAP(
    () => {
      if (!isReady || prefersReducedMotion || !sectionRef.current) {
        return;
      }
      if (arcRef.current) {
        gsap.fromTo(
          arcRef.current,
          { rotate: 42, scale: 0.94 },
          {
            rotate: -12,
            scale: 1.04,
            ease: "none",
            scrollTrigger: {
              trigger: sectionRef.current,
              start: "top bottom",
              end: "bottom top",
              scrub: 0.65,
            },
          },
        );
      }
      if (panelRef.current) {
        gsap.fromTo(
          panelRef.current,
          { y: 36 },
          {
            y: -12,
            ease: "none",
            scrollTrigger: {
              trigger: sectionRef.current,
              start: "top 85%",
              end: "bottom 20%",
              scrub: 0.55,
            },
          },
        );
      }
    },
    { scope: sectionRef, dependencies: [isReady, prefersReducedMotion] },
  );

  return (
    <section
      ref={sectionRef}
      data-nav-theme="dark"
      className="relative mx-2 overflow-hidden rounded-[28px] bg-secondary py-20 text-white sm:mx-3 md:mx-4 md:rounded-[36px] md:py-28 lg:py-36"
    >
      <div className="relative mx-auto grid max-w-[1400px] items-center gap-14 px-5 sm:px-6 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:gap-20 lg:px-10">
        <div>
          <h2 className="text-balance font-display text-[clamp(2.1rem,3.6vw,3.3rem)] font-medium leading-[1.06] tracking-[-0.032em]">
            {verification.title}
          </h2>
          <p className="mt-6 max-w-xl text-[1.02rem] leading-8 text-white/70">
            {verification.body}
          </p>

          <ul className="key-numbers mt-12 grid gap-x-10 gap-y-8 border-t border-white/[0.12] pt-10 sm:grid-cols-2">
            {verification.keyNumbers.map((item) => (
              <li key={item.id}>
                <p className="font-display text-[1.16rem] font-medium leading-snug text-white">
                  {item.title}
                </p>
                <p className="mt-1.5 text-[0.9rem] leading-6 text-white/58">
                  {item.detail}
                </p>
              </li>
            ))}
          </ul>
        </div>

        <div className="relative flex flex-col items-center gap-8">
          <div
            ref={arcRef}
            className="pointer-events-none relative aspect-square w-full max-w-[300px] select-none opacity-92 will-change-transform sm:max-w-[350px]"
            aria-hidden
          >
            <Image
              src={verification.beethovenSvg}
              alt=""
              fill
              className="object-contain"
              sizes="350px"
            />
          </div>
          <div ref={panelRef} className="w-full max-w-[520px] will-change-transform">
            <V2VerificationPanel sampleCheck={verification.sampleCheck} compact />
          </div>
        </div>
      </div>
    </section>
  );
}
