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
  const { isReady, prefersReducedMotion } = useMotion();

  useGSAP(
    () => {
      if (!isReady || prefersReducedMotion || !arcRef.current) {
        return;
      }
      gsap.fromTo(
        arcRef.current,
        { rotate: 18 },
        {
          rotate: 0,
          ease: "expo.out",
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top 78%",
            end: "center 45%",
            scrub: 0.65,
          },
        },
      );
    },
    { scope: sectionRef, dependencies: [isReady, prefersReducedMotion] },
  );

  return (
    <section
      ref={sectionRef}
      data-nav-theme="dark"
      className="relative overflow-hidden bg-secondary py-28 text-white md:py-36 lg:py-44"
    >
      <div className="relative mx-auto grid max-w-[1400px] items-center gap-16 px-5 sm:px-6 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:gap-20 lg:px-10">
        <div>
          <p className="font-mono text-[0.65rem] font-semibold uppercase tracking-[0.2em] text-primary">
            06 / {verification.index}
          </p>
          <h2 className="mt-5 font-display text-[clamp(2.1rem,3.6vw,3.3rem)] font-normal leading-[1.06] tracking-[-0.03em]">
            {verification.title}
          </h2>
          <p className="mt-6 max-w-xl text-[1rem] leading-8 text-white/68">
            {verification.body}
          </p>

          <ul className="key-numbers mt-12 grid gap-x-10 gap-y-8 border-t border-white/[0.12] pt-10 sm:grid-cols-2">
            {verification.keyNumbers.map((item) => (
              <li key={item.id}>
                <p className="font-display text-[1.15rem] font-medium leading-snug text-white">
                  {item.title}
                </p>
                <p className="mt-1.5 text-[0.88rem] leading-6 text-white/56">
                  {item.detail}
                </p>
              </li>
            ))}
          </ul>
        </div>

        <div className="relative flex flex-col items-center gap-10">
          <div
            ref={arcRef}
            className="pointer-events-none relative aspect-square w-full max-w-[340px] select-none will-change-transform sm:max-w-[390px]"
            aria-hidden
          >
            <Image
              src={verification.beethovenSvg}
              alt=""
              fill
              className="object-contain"
              sizes="390px"
            />
          </div>
          <div className="w-full max-w-[520px]">
            <V2VerificationPanel sampleCheck={verification.sampleCheck} compact />
          </div>
        </div>
      </div>
    </section>
  );
}
