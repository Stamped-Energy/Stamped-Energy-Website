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
            start: "top 70%",
            end: "center center",
            scrub: 0.6,
          },
        },
      );
    },
    { scope: sectionRef, dependencies: [isReady, prefersReducedMotion] },
  );

  return (
    <section ref={sectionRef} data-nav-theme="dark" className="relative overflow-hidden bg-secondary py-20 text-white md:py-28">
      <div
        ref={arcRef}
        className="pointer-events-none absolute -right-[18%] top-1/2 hidden h-[min(90vw,720px)] w-[min(90vw,720px)] -translate-y-1/2 lg:block"
        aria-hidden
      >
        <Image
          src={verification.beethovenSvg}
          alt=""
          fill
          className="object-contain object-right"
          sizes="50vw"
        />
      </div>
      <div className="relative mx-auto grid max-w-[1400px] gap-12 px-4 sm:px-6 lg:grid-cols-2 lg:gap-16 lg:px-8">
        <div>
          <p className="font-mono text-[0.7rem] font-semibold uppercase tracking-[0.2em] text-primary">
            {verification.index}
          </p>
          <h2 className="mt-4 font-display text-[clamp(1.75rem,3vw,2.75rem)] font-medium leading-[1.06] tracking-[-0.03em]">
            {verification.title}
          </h2>
          <p className="mt-4 text-sm leading-7 text-white/75 md:text-base">{verification.body}</p>
          <ul className="key-numbers mt-10 space-y-6 border-t border-white/10 pt-8">
            {verification.keyNumbers.map((item) => (
              <li key={item.id}>
                <p className="font-display text-lg font-medium">{item.title}</p>
                <p className="mt-1 text-sm text-white/65">{item.detail}</p>
              </li>
            ))}
          </ul>
        </div>
        <V2VerificationPanel sampleCheck={verification.sampleCheck} compact />
      </div>
    </section>
  );
}