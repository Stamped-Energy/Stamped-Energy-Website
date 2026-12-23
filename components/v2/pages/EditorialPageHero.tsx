"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef } from "react";

import { useMotion } from "@/components/motion/MotionProvider";
import { RevealHeading } from "@/components/v2/shared/RevealHeading";
import { gsap, useGSAP } from "@/lib/motion/gsap";
import { cn } from "@/lib/utils";

type EditorialPageHeroProps = {
  index: string;
  title: string;
  description: string;
  navTheme?: "light" | "dark";
  cta?: { label: string; href: string };
  secondaryCta?: { label: string; href: string };
  note?: string;
  imageSrc?: string;
  imageAlt?: string;
};

export function EditorialPageHero({
  title,
  description,
  navTheme = "dark",
  cta,
  secondaryCta,
  note,
  imageSrc,
  imageAlt = "",
}: EditorialPageHeroProps) {
  const isLight = navTheme === "light" && !imageSrc;
  const headerRef = useRef<HTMLElement>(null);
  const bgRef = useRef<HTMLDivElement>(null);
  const { isReady, prefersReducedMotion } = useMotion();

  useGSAP(
    () => {
      if (!isReady || prefersReducedMotion || !headerRef.current || !bgRef.current) return;
      gsap.fromTo(
        bgRef.current,
        { yPercent: 0, scale: 1.0 },
        {
          yPercent: 12,
          scale: 1.08,
          ease: "none",
          scrollTrigger: {
            trigger: headerRef.current,
            start: "top top",
            end: "bottom top",
            scrub: 0.45,
          },
        },
      );
    },
    { scope: headerRef, dependencies: [isReady, prefersReducedMotion] },
  );

  return (
    <header
      ref={headerRef}
      data-nav-theme={isLight ? "light" : "dark"}
      className={cn(
        "relative scroll-mt-28 overflow-hidden",
        isLight
          ? "border-b border-outline-variant bg-white text-on-surface"
          : "rounded-b-[28px] bg-secondary text-white md:rounded-b-[36px]",
      )}
    >
      {imageSrc ? (
        <div ref={bgRef} className="pointer-events-none absolute inset-0 will-change-transform" aria-hidden>
          <Image
            src={imageSrc}
            alt={imageAlt}
            fill
            priority
            sizes="100vw"
            className="v2-settle object-cover object-center opacity-[0.86]"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-secondary/88 via-secondary/36 to-secondary/30" />
          <div className="absolute inset-0 bg-gradient-to-r from-secondary/80 via-secondary/34 to-transparent" />
        </div>
      ) : null}

      <div className="relative mx-auto max-w-[1400px] px-5 pb-20 pt-36 sm:px-6 md:pb-24 md:pt-44 lg:px-10 lg:pb-28 lg:pt-48">
        <RevealHeading
          as="h1"
          immediate
          className={cn(
            "max-w-4xl font-display text-[clamp(2.5rem,5.6vw,5rem)] font-medium leading-[1.01] tracking-[-0.038em]",
            isLight ? "text-on-surface" : "text-white",
          )}
        >
          {title}
        </RevealHeading>
        <p
          style={{ ["--enter-delay" as string]: "0.45s" }}
          className={cn(
            "v2-enter mt-6 max-w-2xl text-[1.05rem] leading-8 md:text-[1.12rem]",
            isLight ? "text-on-surface-variant" : "text-white/80",
          )}
        >
          {description}
        </p>

        {(cta || secondaryCta) && (
          <div style={{ ["--enter-delay" as string]: "0.58s" }} className="v2-enter mt-9 flex flex-wrap items-center gap-3.5">
            {cta ? (
              <Link
                href={cta.href}
                className="v2-cta-pill v2-cta-wipe inline-flex h-12 items-center bg-primary px-7 font-display text-[0.9rem] font-medium text-on-primary transition-all hover:brightness-[1.05]"
              >
                {cta.label}
              </Link>
            ) : null}
            {secondaryCta ? (
              <Link
                href={secondaryCta.href}
                className={cn(
                  "inline-flex h-12 items-center rounded-full border px-7 font-display text-[0.9rem] font-medium transition-colors",
                  isLight
                    ? "border-outline-variant text-on-surface hover:border-on-surface hover:bg-surface-low"
                    : "border-white/24 bg-white/[0.08] text-white backdrop-blur-md hover:border-white/40 hover:bg-white/[0.15]",
                )}
              >
                {secondaryCta.label}
              </Link>
            ) : null}
          </div>
        )}

        {note ? (
          <p
            className={cn(
              "mt-6 max-w-xl text-sm leading-7",
              isLight ? "text-on-surface-variant" : "text-white/64",
            )}
          >
            {note}
          </p>
        ) : null}
      </div>
    </header>
  );
}
