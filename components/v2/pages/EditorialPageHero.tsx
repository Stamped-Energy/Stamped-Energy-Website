"use client";

import Image from "next/image";
import { useRef, type ReactNode } from "react";

import { LoopingFilm, type Film } from "@/components/v2/shared/LoopingFilm";
import { RevealHeading } from "@/components/v2/shared/RevealHeading";
import { clamp, lerp, smootherstep } from "@/lib/motion/scroll-curve";
import { useTrack } from "@/lib/motion/useTrack";

type EditorialPageHeroProps = {
  title: string;
  description: string;
  /** Quiet breadcrumb line above the H1 (crawlable internal link). */
  breadcrumb?: ReactNode;
  imageSrc?: string;
  imageAlt?: string;
  /** A short loop that starts on the picture. */
  film?: Film;
  /** Replaces the photograph with a drawn scene. */
  children?: ReactNode;
  /** Align the lead with the top of the H1 block on large screens. */
  leadAlign?: "end" | "start";
  /** Keep the longer industry headlines to three lines on phones, with the same page margins. */
  compactPhoneTitle?: boolean;
  desktopBreakAfter?: number[];
};

/**
 * Page opening: one large statement on white, then a picture that widens to the full screen as the
 * page moves. The statement is readable before any script runs.
 */
export function EditorialPageHero({ title, description, breadcrumb, imageSrc, imageAlt = "", film, children, leadAlign = "end", compactPhoneTitle = false, desktopBreakAfter }: EditorialPageHeroProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const imageRef = useRef<HTMLDivElement>(null);

  useTrack(
    frameRef,
    (p) => {
      // On a phone it is full width from the start. Elsewhere it is fully open by the time its lower edge comes on screen, so no strip of white shows between it and what follows.
      const el = frameRef.current;
      const [screen, tall] = [window.innerHeight, el?.offsetHeight ?? 1];
      const from = clamp((screen - (el ? el.getBoundingClientRect().top + window.scrollY : screen)) / (screen + tall));
      const open = window.innerWidth < 768 ? 1 : smootherstep((p - from) / Math.max(0.1, tall / (screen + tall) - from));
      if (frameRef.current) {
        const side = lerp(2.8, 0, open);
        frameRef.current.style.clipPath = `inset(0% ${side.toFixed(2)}% round ${lerp(28, 0, open).toFixed(1)}px)`;
      }
      if (imageRef.current) imageRef.current.style.transform = `translate3d(0, ${lerp(-7, 7, p).toFixed(2)}%, 0) scale(1.16)`;
    },
    { restAt: 0.5, start: "top bottom", end: "bottom top" },
  );

  return (
    <header data-nav-theme="light" className="bg-white text-on-surface">
      <div className="mx-auto max-w-[1400px] px-5 pb-10 pt-28 sm:px-6 md:pb-16 md:pt-44 lg:px-10">
        {breadcrumb}
        <div className={`grid gap-7 lg:grid-cols-[minmax(0,1fr)_minmax(0,21rem)] lg:gap-16 ${leadAlign === "start" ? "lg:items-start" : "lg:items-end"}`}>
          <RevealHeading
            as="h1"
            immediate
            desktopBreakAfter={desktopBreakAfter}
            className={"max-w-[16ch] text-balance font-display text-[clamp(2.7rem,7vw,6.6rem)] font-medium leading-[0.97] tracking-[-0.048em]" + (compactPhoneTitle ? " max-sm:max-w-none max-sm:text-[clamp(1.9rem,9.2vw,2.6rem)]" : "")}
          >
            {title}
          </RevealHeading>
          <p
            style={{ ["--enter-delay" as string]: "0.45s" }}
            className={`v2-enter max-w-[36ch] text-[1.05rem] leading-7 text-on-surface-variant ${leadAlign === "start" ? "lg:pt-[0.35em]" : "lg:pb-3"}`}
          >
            {description}
          </p>
        </div>
      </div>
      {imageSrc ? (
        <div
          ref={frameRef}
          className="relative -mb-px h-[52svh] md:[clip-path:inset(0%_2.8%_round_28px)] min-h-[320px] overflow-hidden bg-secondary md:h-[78svh]"
        >
          <div ref={imageRef} className="absolute inset-0 will-change-transform" style={{ transform: "scale(1.16)" }}>
            <Image src={imageSrc} alt={imageAlt} fill priority sizes="(max-width: 767px) 230vw, 116vw" className="object-cover" />
            {film ? <LoopingFilm film={film} /> : null}
          </div>
        </div>
      ) : null}
      {children}
    </header>
  );
}
