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
  const driftRef = useRef<HTMLDivElement>(null);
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
          { yPercent: 0, scale: 1.0 },
          {
            yPercent: 14,
            scale: 1.09,
            ease: "none",
            scrollTrigger: {
              trigger: rootRef.current,
              start: "top top",
              end: "bottom top",
              scrub: 0.4,
            },
          },
        );
      }
      if (driftRef.current && rootRef.current) {
        gsap.fromTo(
          driftRef.current,
          { y: 0 },
          {
            y: -52,
            ease: "none",
            scrollTrigger: {
              trigger: rootRef.current,
              start: "top top",
              end: "bottom top",
              scrub: 0.45,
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
      className="relative min-h-[100svh] overflow-hidden rounded-b-[28px] bg-secondary text-white md:rounded-b-[36px]"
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
          className="absolute inset-0 bg-gradient-to-t from-secondary/95 via-secondary/46 to-secondary/22"
          aria-hidden
        />
        <div
          className="absolute inset-0 bg-gradient-to-r from-secondary/72 via-secondary/20 to-transparent"
          aria-hidden
        />
      </div>

      <div
        ref={copyRef}
        className="relative mx-auto flex min-h-[100svh] max-w-[1400px] flex-col justify-end px-5 pb-16 pt-28 sm:px-6 lg:px-10 lg:pb-20"
      >
        <div ref={driftRef} className="will-change-transform">
          <div className="overflow-hidden">
            <h1
              data-hero-rise
              className="hero-headline max-w-[18ch] text-balance font-display text-[clamp(2.5rem,5.2vw,4.75rem)] font-medium leading-[1.02] tracking-[-0.034em]"
            >
              {hero.headline}
            </h1>
          </div>
          <div className="overflow-hidden">
            <p
              data-hero-rise
              className="value-proposition mt-6 max-w-[50ch] text-base leading-7 text-white/82 md:text-[1.12rem] md:leading-8"
            >
              {hero.valueProposition}
            </p>
          </div>
          <div data-hero-rise className="mt-9 flex flex-wrap items-center gap-3.5">
            <Link
              href={hero.primaryCta.href}
              className="v2-cta-pill v2-cta-wipe inline-flex h-12 items-center bg-primary px-7 font-display text-[0.9rem] font-medium text-on-primary transition-all hover:brightness-[1.05]"
            >
              {hero.primaryCta.label}
            </Link>
            <Link
              href={hero.secondaryCta.href}
              className="inline-flex h-12 items-center rounded-full border border-white/24 bg-white/[0.08] px-7 font-display text-[0.9rem] font-medium text-white backdrop-blur-md transition-colors hover:border-white/40 hover:bg-white/[0.15]"
            >
              {hero.secondaryCta.label}
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
