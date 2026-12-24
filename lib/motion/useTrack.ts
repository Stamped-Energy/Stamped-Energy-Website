"use client";

import { useEffect, useRef, type RefObject } from "react";

import { useMotion } from "@/components/motion/MotionProvider";
import { ScrollTrigger, useGSAP } from "@/lib/motion/gsap";
import { clamp } from "@/lib/motion/scroll-curve";
import { softCut } from "@/lib/motion/soft-cut";

/**
 * Scroll progress (0 to 1) through a tall section with a sticky stage.
 * `apply` runs on every scroll step; the returned ref can be read inside a canvas loop.
 * With reduced motion the scene is shown finished, at `restAt`. Scenes that tell several things in
 * turn pass `restSteps` instead: the scroll then moves between those still pictures.
 * With `pace` the scene follows the scroll but never runs through in fewer than that many seconds, and it finishes
 * what the scroll has asked for even when the scroll has stopped.
 * With `run` the scroll only starts the scene, which then plays to its end over `pace` seconds.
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
    pace = 0,
    run = false,
  }: { restAt?: number; restSteps?: readonly number[]; scrub?: number; start?: string | (() => string); end?: string; keep?: boolean; pace?: number; run?: boolean } = {},
) {
  const progress = useRef(0);
  const applyRef = useRef(apply);
  const furthest = useRef(0);
  const goal = useRef(0);
  const { isReady, prefersReducedMotion } = useMotion();

  useEffect(() => {
    applyRef.current = apply;
  });

  useGSAP(
    () => {
      if (!trackRef.current) return;
      let frame = 0;
      let last = 0;
      const follow = (now: number) => {
        const most = Math.min(0.05, last ? (now - last) / 1000 : 0.016) / pace;
        last = now;
        const gap = goal.current - progress.current;
        progress.current += Math.abs(gap) <= most ? gap : Math.sign(gap) * most;
        applyRef.current?.(progress.current);
        frame = progress.current === goal.current ? 0 : requestAnimationFrame(follow);
        if (!frame) last = 0;
      };
      const set = (raw: number) => {
        furthest.current = Math.max(furthest.current, clamp(raw));
        const p = run ? (furthest.current > 0 ? 1 : 0) : keep ? furthest.current : clamp(raw);
        const still = restSteps ? restSteps[Math.min(restSteps.length - 1, Math.floor(p * restSteps.length))] : restAt;
        if (pace && !prefersReducedMotion) {
          goal.current = p;
          if (!frame && goal.current !== progress.current) frame = requestAnimationFrame(follow);
          return;
        }
        const cut = prefersReducedMotion && restSteps && settled && progress.current !== still;
        progress.current = prefersReducedMotion ? still : p;
        applyRef.current?.(progress.current);
        if (cut) softCut(trackRef.current);
      };
      let settled = false;
      if (prefersReducedMotion) trackRef.current.dataset.still = "";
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
      settled = true;
      return () => {
        cancelAnimationFrame(frame);
        st.kill();
      };
    },
    { scope: trackRef, dependencies: [isReady, prefersReducedMotion, restAt, restSteps, scrub, start, end, keep, pace, run], revertOnUpdate: true },
  );

  return progress;
}
