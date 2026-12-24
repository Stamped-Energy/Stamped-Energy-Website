"use client";

import { useCallback, useRef, useState, type RefObject } from "react";

import type { Player } from "@/lib/motion/usePlayer";
import { clamp } from "@/lib/motion/scroll-curve";
import { useTrack } from "@/lib/motion/useTrack";

/**
 * Chapters of a scene the reader scrolls through. It answers like `usePlayer`, so the same names and
 * lines work for both: `--f0`, `--f1`… say how far each chapter is, and picking one scrolls to it.
 */
export function useChapters(
  ref: RefObject<HTMLElement | null>,
  { stills, marks, apply }: { stills: readonly number[]; marks?: readonly number[]; apply?: (p: number) => void },
): Player {
  const [active, setActive] = useState(0);
  const shown = useRef(0);
  const n = stills.length;

  const progress = useTrack(
    ref,
    (p) => {
      const from = (i: number) => (i >= n ? 1 : marks ? marks[i] : i / n);
      let i = 0;
      while (i < n - 1 && p >= from(i + 1)) i += 1;
      for (let k = 0; k < n; k += 1) {
        ref.current?.style.setProperty(`--f${k}`, k === i ? clamp((p - from(i)) / (from(i + 1) - from(i))).toFixed(4) : "0");
      }
      if (i !== shown.current) {
        shown.current = i;
        setActive(i);
      }
      apply?.(p);
    },
    { restSteps: stills },
  );

  const pick = useCallback(
    (i: number) => {
      const el = ref.current;
      if (!el) return;
      const top = el.getBoundingClientRect().top + window.scrollY;
      const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      // Reduced motion shows even steps, so it goes to the middle of the step.
      const at = calm ? (i + 0.5) / n : stills[i];
      window.scrollTo({ top: top + at * (el.offsetHeight - window.innerHeight), behavior: calm ? "instant" : "smooth" });
    },
    [ref, stills, n],
  );

  return { progress, active, pick };
}
