"use client";

import { useEffect, useRef, type RefObject } from "react";

import { useMotion } from "@/components/motion/MotionProvider";
import { ScrollTrigger, useGSAP } from "@/lib/motion/gsap";
import { clamp } from "@/lib/motion/scroll-curve";

/**
 * Scroll progress (0 to 1) through a tall section with a sticky stage.
 * `apply` runs on every scroll step; the returned ref can be read inside a canvas loop.
 * With reduced motion the scene is shown finished, at `restAt`. Scenes that tell several things in
 * turn pass `restSteps` instead: the scroll then moves between those still pictures.
 * With `keep` the scene only moves forward, so what has been put together stays when the reader scrolls back.
 */
export function useTrack(
  trackRef: RefObject<HTMLElement | null>,
  apply?: (p: number) => void,
  {
    restAt = 1,
    restSteps,
    scrub = 0.4,
    start = "top top",
    end = "bottom bottom",
    keep = false,
  }: { restAt?: number; restSteps?: readonly number[]; scrub?: number; start?: string; end?: string; keep?: boolean } = {},
) {
  const progress = useRef(0);
  const applyRef = useRef(apply);
  const furthest = useRef(0);
  const { isReady, prefersReducedMotion } = useMotion();

  useEffect(() => {
    applyRef.current = apply;
  });

  useGSAP(
    () => {
      if (!trackRef.current) return;
      const set = (raw: number) => {
        furthest.current = Math.max(furthest.current, clamp(raw));
        const p = keep ? furthest.current : clamp(raw);
        const still = restSteps ? restSteps[Math.min(restSteps.length - 1, Math.floor(p * restSteps.length))] : restAt;
        progress.current = prefersReducedMotion ? still : p;
        applyRef.current?.(progress.current);
      };
      const st = ScrollTrigger.create({
        trigger: trackRef.current,
        start,
        end,
        scrub,
        invalidateOnRefresh: true,
        onUpdate: (self) => set(self.progress),
        onRefresh: (self) => set(self.progress),
      });
      set(st.progress);
      return () => st.kill();
    },
    { scope: trackRef, dependencies: [isReady, prefersReducedMotion, restAt, restSteps, scrub, start, end, keep], revertOnUpdate: true },
  );

  return progress;
}
