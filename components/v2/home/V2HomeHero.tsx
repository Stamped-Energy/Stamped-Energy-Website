"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef } from "react";

import { useMotion } from "@/components/motion/MotionProvider";
import { RevealHeading } from "@/components/v2/shared/RevealHeading";
import { v2HomeContent } from "@/lib/content";
import { gsap, useGSAP } from "@/lib/motion/gsap";

const { hero } = v2HomeContent;

export function V2HomeHero() {
  const trackRef = useRef<HTMLElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const mediaRef = useRef<HTMLDivElement>(null);
  const copyRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const { isReady, prefersReducedMotion } = useMotion();

  // Pause video immediately when reduced motion is active.
  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    if (prefersReducedMotion) {
      v.pause();
      return;
    }
    // The still picture stays until the film has a frame to show, so a slow machine never sees a black opening.
    const show = () => {
      v.style.opacity = "1";
    };
    if ("requestVideoFrameCallback" in v) v.requestVideoFrameCallback(show);
    else (v as HTMLVideoElement).addEventListener("timeupdate", show, { once: true });
    // The film plays only while it can be seen.
    const seen = new IntersectionObserver((entries) => {
      if (entries[entries.length - 1].isIntersecting) v.play().catch(() => undefined);
      else v.pause();
    });
    seen.observe(v);
    return () => seen.disconnect();
  }, [prefersReducedMotion]);

  // Continuous Forgis-style hero contraction into a rounded dark frame on scroll.
  useGSAP(
    () => {
      if (!isReady || prefersReducedMotion || !trackRef.current || !frameRef.current) {
        return;
      }

      const mm = gsap.matchMedia();

      mm.add("(min-width: 768px)", () => {
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: trackRef.current,
            start: "top top",
            end: "bottom top",
            scrub: 0.45,
          },
        });

        tl.fromTo(
          frameRef.current,
          { scale: 1, borderRadius: "0px" },
          { scale: 0.92, borderRadius: "36px", ease: "none" },
          0,
        );

        if (mediaRef.current) {
          tl.fromTo(
            mediaRef.current,
            { scale: 1.0, yPercent: 0 },
            { scale: 1.12, yPercent: 8, ease: "none" },
            0,
          );
        }

        if (copyRef.current) {
          tl.fromTo(
            copyRef.current,
            { y: 0, opacity: 1 },
            { y: -34, opacity: 0.65, ease: "none" },
            0,
          );
        }
      });

      mm.add("(max-width: 767px)", () => {
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: trackRef.current,
            start: "top top",
            end: "bottom top",
            scrub: 0.35,
          },
        });

        tl.fromTo(
          frameRef.current,
          { scale: 1, borderRadius: "0px" },
          { scale: 0.95, borderRadius: "24px", ease: "none" },
          0,
        );

        if (mediaRef.current) {
          tl.fromTo(
            mediaRef.current,
            { scale: 1.0, yPercent: 0 },
            { scale: 1.08, yPercent: 5, ease: "none" },
            0,
          );
        }
      });

      return () => mm.revert();
    },
    { scope: trackRef, dependencies: [isReady, prefersReducedMotion] },
  );

  return (
    <section
      ref={trackRef}
      data-nav-theme="transparent-dark"
      className="relative bg-white"
    >
      <div
        ref={frameRef}
        className="relative min-h-[100svh] w-full origin-top overflow-hidden bg-secondary text-white will-change-transform"
      >
        {/* Background film cut from six licensed clips (atmospheric only, never a customer plant) */}
        <div ref={mediaRef} className="absolute inset-0 will-change-transform">
          <div className="v2-settle absolute inset-0">
          <Image
            src={hero.poster}
            alt="Molten steel pouring in a steel works"
            fill
            priority
            fetchPriority="high"
            className="object-cover object-center"
            sizes="100vw"
          />
          {!prefersReducedMotion && "video" in hero && hero.video ? (
            <video
              ref={videoRef}
              autoPlay
              muted
              loop
              playsInline
              preload="metadata"
              aria-hidden="true"
              className="absolute inset-0 h-full w-full object-cover object-center opacity-0 transition-opacity duration-500"
            >
              <source src={hero.videoSmall} type="video/webm" media="(max-width: 767px)" />
              <source src={hero.video} type="video/webm" />
            </video>
          ) : null}
          </div>
          {/* Grounded tonal scrims for clean display-type legibility */}
          <div
            className="absolute inset-0 bg-gradient-to-t from-secondary/92 via-secondary/30 to-secondary/22"
            aria-hidden
          />
          <div
            className="absolute inset-0 bg-gradient-to-r from-secondary/62 via-secondary/16 to-transparent"
            aria-hidden
          />
        </div>

        {/* Minimal foreground hero composition */}
        <div
          ref={copyRef}
          className="relative mx-auto flex min-h-[100svh] max-w-[1400px] flex-col justify-end px-5 pb-14 pt-28 will-change-transform sm:px-6 md:pb-20 lg:px-10 lg:pb-24"
        >
          <RevealHeading
            as="h1"
            immediate
            className="hero-headline max-w-[22ch] text-balance font-display text-[clamp(2.7rem,6vw,5rem)] font-medium leading-[0.99] tracking-[-0.04em]"
          >
            {hero.headline}
          </RevealHeading>
          <p style={{ ["--enter-delay" as string]: "0.55s" }} className="v2-enter value-proposition mt-5 max-w-[46ch] text-[0.98rem] leading-7 text-white/84 md:mt-6 md:text-[1.12rem] md:leading-8">
            {hero.valueProposition}
          </p>
          <div
            style={{ ["--enter-delay" as string]: "0.68s" }}
            className="v2-enter mt-8 flex flex-wrap items-center gap-3.5 md:mt-9"
          >
            <Link
              href={hero.primaryCta.href}
              className="v2-cta-pill v2-cta-wipe inline-flex h-12 items-center bg-primary px-7 font-display text-[0.9rem] font-medium text-on-primary transition-all hover:brightness-[1.05]"
            >
              {hero.primaryCta.label}
            </Link>
            <Link
              href={hero.secondaryCta.href}
              className="inline-flex h-12 items-center rounded-full border border-white/26 bg-white/[0.08] px-7 font-display text-[0.9rem] font-medium text-white backdrop-blur-md transition-colors hover:border-white/44 hover:bg-white/[0.16]"
            >
              {hero.secondaryCta.label}
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
