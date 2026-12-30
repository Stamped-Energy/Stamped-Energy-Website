"use client";

import { useRef, type CSSProperties, type ReactNode } from "react";

import { useTrack } from "@/lib/motion/useTrack";

import "./industry-scroll.css";

type IndustryScrollSceneProps = {
  children: ReactNode;
  className?: string;
  /** ScrollTrigger start/end for the scrubbed progress. */
  start?: string;
  end?: string;
};

/**
 * Scroll-driven progress for an industry figure. Writes --sp (0 to 1) on the wrapper as the reader
 * scrolls, using the same GSAP ScrollTrigger scrub helper as the homepage scenes.
 *
 * The server renders --sp: 1, so without JS, and with reduced motion (useTrack rests at restAt 1),
 * every figure shows its finished state. Nothing here changes layout: children only clip or draw.
 */
export function IndustryScrollScene({
  children,
  className,
  start = "top 92%",
  end = "bottom 62%",
}: IndustryScrollSceneProps) {
  const ref = useRef<HTMLDivElement>(null);

  useTrack(
    ref,
    (p) => {
      ref.current?.style.setProperty("--sp", p.toFixed(4));
    },
    { restAt: 1, start, end, scrub: 0.45 },
  );

  return (
    <div ref={ref} className={className} style={{ ["--sp" as string]: 1 } as CSSProperties}>
      {children}
    </div>
  );
}
