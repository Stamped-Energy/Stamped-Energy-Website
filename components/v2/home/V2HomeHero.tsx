"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef } from "react";

import { useMotion } from "@/components/motion/MotionProvider";
import { v2HomeContent } from "@/lib/content";
import { gsap, useGSAP } from "@/lib/motion/gsap";

const { hero } = v2HomeContent;

export function V2HomeHero() {
  const rootRef = useRef<HTMLElement>(null);
  const mediaRef = useRef<HTMLDivElement>(null);
  const { isReady, prefersReducedMotion } = useMotion();

  useGSAP(
    () => {
      if (!isReady || prefersReducedMotion || !mediaRef.current) {
        return;
      }
      gsap.to(mediaRef.current, {
        yPercent: 12,
        ease: "none",
        scrollTrigger: {
          trigger: rootRef.current,
          start: "top top",
          end: "bottom top",
          scrub: 0.35,
        },
      });
    },
    { scope: rootRef, dependencies: [isReady, prefersReducedMotion] },
  );

  return (
    <section
      ref={rootRef}
      data-nav-theme="transparent-dark"
      className="relative min-h-[100svh] overflow-hidden bg-secondary text-white"
    >
      <div ref={mediaRef} className="absolute inset-0 will-change-transform">
        <Image
          src={hero.poster}
          alt="Glowing steel billet on a reheat line in a dark plant hall"
          fill
          priority
          className="object-cover object-center"
          sizes="100vw"
        />
        <div
          className="absolute inset-0 bg-gradient-to-t from-secondary via-secondary/55 to-secondary/20"
          aria-hidden
        />
      </div>

      <div className="relative mx-auto flex min-h-[100svh] max-w-[1400px] flex-col justify-end px-4 pb-16 pt-28 sm:px-6 lg:px-8 lg:pb-20">
        <h1 className="hero-headline max-w-[16ch] font-display text-[clamp(2.25rem,5.5vw,4.75rem)] font-medium leading-[1.02] tracking-[-0.035em]">
          {hero.headline}
        </h1>
        <p className="value-proposition mt-6 max-w-xl text-base leading-relaxed text-white/85 md:text-lg">
          {hero.valueProposition}
        </p>
        <div className="mt-10 flex flex-wrap items-center gap-4">
          <Link
            href={hero.primaryCta.href}
            className="v2-cta-rect inline-flex h-12 items-center bg-primary px-6 text-sm font-semibold uppercase tracking-[0.1em] text-on-primary"
          >
            {hero.primaryCta.label}
          </Link>
          <Link
            href={hero.secondaryCta.href}
            className="text-sm font-medium uppercase tracking-[0.14em] text-white/85 underline-offset-4 hover:underline"
          >
            {hero.secondaryCta.label}
          </Link>
        </div>
        <p className="pointer-events-none absolute bottom-8 right-4 hidden font-mono text-[0.65rem] uppercase tracking-[0.22em] text-white/70 sm:right-6 lg:right-8 md:block">
          {hero.scrollLabel}
          <span className="ml-3 inline-block h-8 w-px bg-white/50 align-middle" aria-hidden />
        </p>
      </div>
    </section>
  );
}