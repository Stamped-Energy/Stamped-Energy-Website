"use client";

import { Fragment, useRef } from "react";

import { clamp } from "@/lib/motion/scroll-curve";
import { useTrack } from "@/lib/motion/useTrack";

/** Large text that darkens word by word at reading pace. Fully dark without script. */
export function ScrollWords({ paragraphs, className }: { paragraphs: readonly string[]; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);

  useTrack(
    ref,
    (p) => {
      const words = ref.current?.querySelectorAll<HTMLElement>("[data-word]");
      words?.forEach((word, i) => {
        word.style.opacity = (0.16 + 0.84 * clamp((p * (words.length + 8) - i) / 8)).toFixed(3);
      });
    },
    { start: "top 78%", end: "bottom 55%", scrub: 0.3 },
  );

  return (
    <div ref={ref} className={className}>
      {paragraphs.map((text, n) => (
        <p key={text} className={n ? "mt-[0.9em]" : undefined}>
          {text.split(" ").map((word, i) => (
            <Fragment key={`${word}-${i}`}>
              {i ? " " : null}
              <span data-word>{word}</span>
            </Fragment>
          ))}
        </p>
      ))}
    </div>
  );
}
