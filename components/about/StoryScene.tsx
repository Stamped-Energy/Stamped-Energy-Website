"use client";

import Image from "next/image";
import { useRef } from "react";

import { useMotion } from "@/components/motion/MotionProvider";
import { clamp, sampleWindow, smootherstep } from "@/lib/motion/scroll-curve";
import { useTrack } from "@/lib/motion/useTrack";

type Chapter = { line: string; body: string; imageSrc: string; imageAlt: string };

/** Reduced motion: one finished picture per chapter. */
const STILLS = [0.12, 0.5, 1] as const;

/** Three photographs, each wiped over the last as its part of the story is told. */
export function StoryScene({ title, chapters }: { title: string; chapters: readonly Chapter[] }) {
  const trackRef = useRef<HTMLElement>(null);
  const frameRefs = useRef<(HTMLDivElement | null)[]>([]);
  const copyRefs = useRef<(HTMLDivElement | null)[]>([]);
  const n = chapters.length;
  const { prefersReducedMotion } = useMotion();

  useTrack(
    trackRef,
    (p) => {
      const x = clamp(p) * n;
      chapters.forEach((_, i) => {
        const open = i ? smootherstep((x - i + 0.22) / 0.4) : 1;
        const frame = frameRefs.current[i];
        if (frame) {
          // Reduced motion fades to the next photograph in place of the wipe.
          frame.style.clipPath = prefersReducedMotion ? "none" : `inset(${((1 - open) * 100).toFixed(2)}% 0 0 0)`;
          frame.style.opacity = prefersReducedMotion ? String(Math.round(open)) : "1";
          frame.style.setProperty("--zoom", (1.12 - 0.12 * clamp((x - i + 0.3) / 1.3)).toFixed(4));
        }
        const copy = copyRefs.current[i];
        if (copy) {
          const on = sampleWindow(x - i, [i ? -0.06 : -2, i ? 0.08 : -1, i === n - 1 ? 9 : 0.64, i === n - 1 ? 10 : 0.77]);
          copy.style.opacity = on.toFixed(3);
          copy.style.transform = `translate3d(0, ${((1 - on) * 18).toFixed(1)}px, 0)`;
          copy.style.visibility = on < 0.01 ? "hidden" : "visible";
        }
      });
    },
    { restSteps: STILLS },
  );

  return (
    <section ref={trackRef} data-nav-theme="dark" className="relative min-h-[300svh] bg-secondary text-white md:min-h-[340svh] motion-reduce:min-h-[240svh]!">
      <h2 className="sr-only">{title}</h2>
      <div className="sticky top-0 h-[100lvh] min-h-[600px] overflow-hidden">
        {chapters.map((c, i) => (
          <div
            key={c.imageSrc}
            ref={(el) => {
              frameRefs.current[i] = el;
            }}
            style={{ clipPath: i ? "inset(100% 0 0 0)" : undefined, opacity: 1 }}
            className="absolute inset-0 overflow-hidden bg-secondary"
          >
            <Image src={c.imageSrc} alt={c.imageAlt} fill sizes="100vw" className="scale-[var(--zoom,1.12)] object-cover" />
            <div className="absolute inset-0 bg-[#0B0E11]/62" />
          </div>
        ))}
        <div className="relative mx-auto h-[100dvh] min-h-[600px] max-w-[1400px] px-5 sm:px-6 lg:px-10">
          {chapters.map((c, i) => (
            <div
              key={c.line}
              ref={(el) => {
                copyRefs.current[i] = el;
              }}
              style={{ opacity: i ? 0 : 1 }}
              className="absolute inset-x-5 bottom-9 sm:inset-x-6 md:bottom-20 lg:inset-x-10"
            >
              <p className="max-w-[15ch] text-balance font-display text-[clamp(2.7rem,7.4vw,7rem)] font-medium leading-[0.97] tracking-[-0.046em]">{c.line}</p>
              <p className="mt-6 max-w-[46ch] text-[1.08rem] leading-8 text-white/85 md:mt-8 md:text-[1.25rem] md:leading-9">{c.body}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
