"use client";

import Image from "next/image";
import { useRef, type ReactNode } from "react";

import { LoopingFilm, type Film } from "@/components/v2/shared/LoopingFilm";
import { RevealHeading } from "@/components/v2/shared/RevealHeading";
import { lerp, smootherstep } from "@/lib/motion/scroll-curve";
import { useTrack } from "@/lib/motion/useTrack";

type EditorialPageHeroProps = {
  title: string;
  description: string;
  imageSrc?: string;
  imageAlt?: string;
  /** A short loop that starts on the picture. */
  film?: Film;
  /** Replaces the photograph with a drawn scene. */
  children?: ReactNode;
};

/**
 * Page opening: one large statement on white, then a picture that widens to the full screen as the
 * page moves. The statement is readable before any script runs.
 */
export function EditorialPageHero({ title, description, imageSrc, imageAlt = "", film, children }: EditorialPageHeroProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const imageRef = useRef<HTMLDivElement>(null);

  useTrack(
    frameRef,
    (p) => {
      const open = smootherstep(p / 0.62);
      if (frameRef.current) {
        const side = lerp(window.innerWidth >= 768 ? 2.8 : 5, 0, open);
        frameRef.current.style.clipPath = `inset(0% ${side.toFixed(2)}% round ${lerp(28, 0, open).toFixed(1)}px)`;
      }
      if (imageRef.current) imageRef.current.style.transform = `translate3d(0, ${lerp(-7, 7, p).toFixed(2)}%, 0) scale(1.16)`;
    },
    { restAt: 0.5, start: "top bottom", end: "bottom top" },
  );

  return (
    <header data-nav-theme="light" className="bg-white text-on-surface">
      <div className="mx-auto max-w-[1400px] px-5 pb-10 pt-28 sm:px-6 md:pb-16 md:pt-44 lg:px-10">
        <div className="grid gap-7 lg:grid-cols-[minmax(0,1fr)_minmax(0,21rem)] lg:items-end lg:gap-16">
          <RevealHeading
            as="h1"
            immediate
            className="max-w-[16ch] text-balance font-display text-[clamp(2.7rem,7vw,6.6rem)] font-medium leading-[0.97] tracking-[-0.048em]"
          >
            {title}
          </RevealHeading>
          <p style={{ ["--enter-delay" as string]: "0.45s" }} className="v2-enter max-w-[36ch] text-[1.05rem] leading-7 text-on-surface-variant lg:pb-3">
            {description}
          </p>
        </div>
      </div>
      {imageSrc ? (
        <div
          ref={frameRef}
          style={{ clipPath: "inset(0% 2.8% round 28px)" }}
          className="relative h-[52svh] min-h-[320px] overflow-hidden bg-secondary md:h-[78svh]"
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
