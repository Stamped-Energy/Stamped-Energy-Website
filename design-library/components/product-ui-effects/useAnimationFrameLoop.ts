"use client";
import { useOnChange } from "./useOnChange";

/** requestAnimationFrame loop with cleanup. Use for mascots and gauges, not layout thrashing. */
export function useAnimationFrameLoop(active: boolean, frame: (nowMs: number) => void): void {
  useOnChange(() => {
    if (!active) return;
    let raf = 0;
    const loop = (t: number) => {
      frame(t);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [active, frame]);
}