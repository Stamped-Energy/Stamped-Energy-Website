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
  const copyRef = useRef<HTMLDivElement>(null);
  const { isReady, prefersReducedMotion } = useMotion();

  useGSAP(
    () => {
      if (!isReady || prefersReducedMotion) {
        return;
      }
      if (copyRef.current) {
        const items = copyRef.current.querySelectorAll("[data-hero-rise]");
        gsap.fromTo(
          items,
          { y: 18 },
          {
            y: 0,
            duration: 0.78,
            stagger: 0.08,
            ease: "expo.out",
            clearProps: "transform",
          },
        );
      }
      if (mediaRef.current && rootRef.current) {
        gsap.fromTo(
          mediaRef.current,
          { yPercent: 0, scale: 1.03 },
          {
            yPercent: 11,
            scale: 1.08,
            ease: "none",
            scrollTrigger: {
              trigger: rootRef.current,
              start: "top top",
              end: "bottom top",
              scrub: 0.35,
            },
          },
        );
      }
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
          className="absolute inset-0 bg-gradient-to-t from-secondary via-secondary/58 to-secondary/28"
          aria-hidden
        />
        <div
          className="absolute inset-0 bg-gradient-to-r from-secondary/72 via-secondary/24 to-transparent"
          aria-hidden
        />
      </div>

      <div
        ref={copyRef}
        className="relative mx-auto flex min-h-[100svh] max-w-[1400px] flex-col justify-end px-4 pb-16 pt-28 sm:px-6 lg:px-8 lg:pb-20"
      >
        <div className="overflow-hidden">
          <h1
            data-hero-rise
            className="hero-headline max-w-[19ch] text-balance font-display text-[clamp(2.3rem,5vw,4.5rem)] font-medium leading-[1.03] tracking-[-0.032em]"
          >
            {hero.headline}
          </h1>
        </div>
        <div className="overflow-hidden">
          <p
            data-hero-rise
            className="value-proposition mt-6 max-w-[52ch] text-base leading-relaxed text-white/85 md:text-lg"
          >
            {hero.valueProposition}
          </p>
        </div>
        <div data-hero-rise className="mt-9 flex flex-wrap items-center gap-6">
          <Link
            href={hero.primaryCta.href}
            className="v2-cta-rect v2-cta-wipe inline-flex h-12 items-center bg-primary px-6 font-mono text-[0.72rem] font-semibold uppercase tracking-[0.14em] text-on-primary transition-[filter] hover:brightness-[1.04]"
          >
            {hero.primaryCta.label}
          </Link>
          <Link
            href={hero.secondaryCta.href}
            className="group inline-flex items-center gap-2 font-mono text-[0.72rem] font-medium uppercase tracking-[0.16em] text-white/82 transition-colors hover:text-white"
          >
            <span className="border-b border-white/30 pb-0.5 transition-colors group-hover:border-primary">
              {hero.secondaryCta.label}
            </span>
            <span className="transition-transform group-hover:translate-x-0.5" aria-hidden>
              →
            </span>
          </Link>
        </div>
        <div
          className="pointer-events-none absolute bottom-8 right-4 hidden items-center gap-3 font-mono text-[0.62rem] uppercase tracking-[0.22em] text-white/65 sm:right-6 md:flex lg:right-8"
          aria-hidden
        >
          <span>{hero.scrollLabel}</span>
          <span className="relative h-9 w-px overflow-hidden bg-white/18">
            <span className="v2-scroll-line absolute inset-x-0 top-0 h-full bg-white/85" />
          </span>
        </div>
      </div>
    </section>
  );
}
