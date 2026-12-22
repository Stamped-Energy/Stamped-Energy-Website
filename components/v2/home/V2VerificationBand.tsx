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
      className="relative overflow-hidden bg-secondary py-20 text-white md:py-28 lg:py-32"
    >
      <div className="relative mx-auto grid max-w-[1400px] items-center gap-12 px-4 sm:px-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] lg:gap-16 lg:px-8">
        <div>
          <p className="font-mono text-[0.7rem] font-semibold uppercase tracking-[0.2em] text-primary">
            {verification.index}
          </p>
          <h2 className="mt-4 font-display text-[clamp(1.85rem,3.1vw,2.85rem)] font-medium leading-[1.06] tracking-[-0.03em]">
            {verification.title}
          </h2>
          <p className="mt-5 max-w-xl text-sm leading-7 text-white/74 md:text-base">{verification.body}</p>
          <ul className="key-numbers mt-10 grid gap-6 border-t border-white/[0.12] pt-8 sm:grid-cols-2">
            {verification.keyNumbers.map((item) => (
              <li key={item.id} className="border-t border-white/[0.06] pt-4 sm:border-t-0 sm:pt-0">
                <p className="font-display text-lg font-medium leading-snug text-white">{item.title}</p>
                <p className="mt-1.5 text-sm leading-6 text-white/62">{item.detail}</p>
              </li>
            ))}
          </ul>
        </div>

        <div className="relative flex flex-col items-center gap-6">
          <div
            ref={arcRef}
            className="pointer-events-none relative aspect-square w-full max-w-[340px] select-none will-change-transform sm:max-w-[380px]"
            aria-hidden
          >
            <Image
              src={verification.beethovenSvg}
              alt=""
              fill
              className="object-contain"
              sizes="380px"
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
