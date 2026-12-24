"use client";

import { useEffect, useRef, type RefObject } from "react";

/**
 * Runs a canvas only while it is on screen, at the screen's own pixel density.
 * `draw` gets the size in CSS pixels and the seconds passed since the canvas first ran.
 * With reduced motion it draws once, and again only when the size or scroll position changes.
 */
export function usePlantCanvas(
  canvasRef: RefObject<HTMLCanvasElement | null>,
  draw: (ctx: CanvasRenderingContext2D, w: number, h: number, seconds: number) => void,
  /** While this is true the clock stands still, for a scene the visitor has paused. */
  paused?: RefObject<boolean>,
) {
  const drawRef = useRef(draw);
  useEffect(() => {
    drawRef.current = draw;
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let frame = 0;
    let seconds = 0;
    let last = 0;

    const paint = () => {
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      if (!w || !h) return;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const bw = Math.round(w * dpr);
      const bh = Math.round(h * dpr);
      if (canvas.width !== bw || canvas.height !== bh) {
        canvas.width = bw;
        canvas.height = bh;
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      drawRef.current(ctx, w, h, seconds);
    };
    const tick = (now: number) => {
      seconds += last && !paused?.current ? Math.min(0.05, (now - last) / 1000) : 0;
      last = now;
      paint();
      frame = requestAnimationFrame(tick);
    };

    // Wait for the next frame, so a still picture uses the scroll position the scene has just worked out.
    const repaint = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(paint);
    };

    const observer = new IntersectionObserver((entries) => {
      const entry = entries[entries.length - 1];
      cancelAnimationFrame(frame);
      last = 0;
      if (!entry.isIntersecting) return;
      if (still) repaint();
      else frame = requestAnimationFrame(tick);
    });
    observer.observe(canvas);
    const resize = new ResizeObserver(paint);
    resize.observe(canvas);
    if (still) {
      window.addEventListener("scroll", repaint, { passive: true });
      window.addEventListener("plant-sprite", repaint);
      // Lettering can arrive after the picture was painted.
      document.fonts.addEventListener("loadingdone", repaint);
    }

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      resize.disconnect();
      window.removeEventListener("scroll", repaint);
      window.removeEventListener("plant-sprite", repaint);
      document.fonts.removeEventListener("loadingdone", repaint);
    };
  }, [canvasRef, paused]);
}
