"use client";

import Link from "next/link";
import { useRef } from "react";

import { useMotion } from "@/components/motion/MotionProvider";
import { StampedMarkSvg } from "@/components/v2/layout/EditorialNavbar";
import { RevealHeading } from "@/components/v2/shared/RevealHeading";
import { v2HomeContent } from "@/lib/content";
import { gsap, useGSAP } from "@/lib/motion/gsap";

type V2ClosingBandProps = {
  heading?: string;
  ctaLabel?: string;
  ctaHref?: string;
  body?: string;
};

/** Closing moment: signal orange opens from an inset frame to the full width of the page. */
export function V2ClosingBand({ heading, ctaLabel, ctaHref, body }: V2ClosingBandProps = {}) {
  const { closing } = v2HomeContent;
  const title = heading ?? closing.title;
  const label = ctaLabel ?? closing.cta.label;
  const href = ctaHref ?? closing.cta.href;
  const subcopy = body ?? closing.body;
  const wrapRef = useRef<HTMLElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const markRef = useRef<HTMLDivElement>(null);
  const { isReady, prefersReducedMotion } = useMotion();

  useGSAP(
    () => {
      if (!isReady || prefersReducedMotion || !wrapRef.current) return;
      gsap.fromTo(
        panelRef.current,
        { clipPath: "inset(7% 1.4% 0% 1.4% round 36px)" },
        {
          clipPath: "inset(0% 0% 0% 0% round 0px)",
          ease: "none",
          scrollTrigger: { trigger: wrapRef.current, start: "top 88%", end: "top 12%", scrub: 0.4 },
        },
      );
      gsap.fromTo(
        markRef.current,
        { rotate: -30 },
        {
          rotate: 60,
          ease: "none",
          scrollTrigger: { trigger: wrapRef.current, start: "top bottom", end: "bottom top", scrub: 0.5 },
        },
      );
    },
    { scope: wrapRef, dependencies: [isReady, prefersReducedMotion] },
  );

  return (
    <section ref={wrapRef} data-nav-theme="orange" className="bg-white">
      <div ref={panelRef} className="relative overflow-hidden bg-primary text-white will-change-[clip-path]">
        <div
          ref={markRef}
          className="pointer-events-none absolute -right-[34vw] bottom-[4vw] w-[80vw] opacity-[0.16] will-change-transform md:-right-[11vw] md:bottom-auto md:top-[calc(50%-20vw)] md:w-[40vw] [&_path]:fill-white [&_svg]:h-auto [&_svg]:w-full"
          aria-hidden
        >
          <StampedMarkSvg size={640} />
        </div>

        <div className="relative mx-auto flex min-h-[58svh] md:min-h-[74svh] max-w-[1400px] flex-col justify-between gap-16 px-5 pb-16 pt-20 sm:px-6 md:pb-24 md:pt-32 lg:px-10">
          <RevealHeading className="max-w-[18ch] text-balance font-display text-[clamp(2.9rem,8vw,7.25rem)] font-medium leading-[0.97] tracking-[-0.045em]">
            {title}
          </RevealHeading>
          <div className="flex flex-col items-start gap-8 md:flex-row md:items-end md:gap-14">
            <Link
              href={href}
              className="v2-cta-pill inline-flex h-14 shrink-0 items-center justify-center bg-secondary px-9 font-display text-[1rem] font-medium text-white transition-colors duration-200 hover:bg-white hover:text-on-surface"
            >
              {label}
            </Link>
            <p className="max-w-[40ch] font-display text-[1.1rem] font-medium leading-[1.45] tracking-[-0.01em] md:text-[1.25rem]">
              {subcopy}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
