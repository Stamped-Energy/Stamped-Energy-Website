"use client";

import { useCallback, useEffect, useRef, useState, type RefObject } from "react";

import { clamp } from "@/lib/motion/scroll-curve";

type PlayerOptions = {
  /** How long each chapter plays, in seconds. */
  seconds: readonly number[];
  /** The finished picture of each chapter, as a share of the scene. A chosen chapter plays up to here and stays. */
  stills: readonly number[];
  /** Where each chapter starts, as a share of the scene. Even shares when left out. */
  marks?: readonly number[];
  /** Start over after the last chapter. Otherwise the scene ends on its finished picture. */
  loop?: boolean;
  /** Holds the start until the scene's pictures are in, for at most four seconds. */
  ready?: () => boolean;
  /** Runs on every frame that moves, with the progress and the chapter on show. */
  apply?: (p: number, chapter: number) => void;
};

/** Seconds a scene takes to fade out, and again to fade in, when it jumps. */
const FADE = 0.24;
/** How much of the screen, or of the scene, has to be in view before it plays. */
const SEEN = 0.34;

/** Turns time into progress through the marks without a visible change of pace between chapters. */
function curve(times: readonly number[], marks: readonly number[]) {
  const pace = marks.slice(1).map((m, i) => (m - marks[i]) / (times[i + 1] - times[i]));
  const slope = marks.map((_, i) => {
    const [a, b] = [pace[i - 1], pace[i]];
    return a === undefined ? b : b === undefined ? a : (2 * a * b) / (a + b);
  });
  return (t: number) => {
    let i = 0;
    while (i < pace.length - 1 && t >= times[i + 1]) i += 1;
    const long = times[i + 1] - times[i];
    const u = clamp((t - times[i]) / long);
    const [uu, uuu] = [u * u, u * u * u];
    return clamp(
      (2 * uuu - 3 * uu + 1) * marks[i] + (uuu - 2 * uu + u) * long * slope[i] + (3 * uu - 2 * uuu) * marks[i + 1] + (uuu - uu) * long * slope[i + 1],
    );
  };
}

/**
 * Plays a scene on its own clock while it is on screen, so nobody has to scroll to see it move.
 * `progress` runs from 0 to 1 and can be read inside a canvas loop, like the one from `useTrack`.
 * The scene's element gets `--veil` (0 while it jumps) and `--f0`, `--f1`… (how far each chapter is).
 * A visitor can pick a chapter, which plays and then stays, or pause everything. Reduced motion shows
 * finished pictures and still lets them pick.
 */
export function usePlayer(ref: RefObject<HTMLElement | null>, options: PlayerOptions) {
  const progress = useRef(0);
  const paused = useRef(false);
  const latest = useRef(options);
  const pickRef = useRef<(i: number) => void>(() => undefined);
  const toggleRef = useRef<() => void>(() => undefined);
  const [active, setActive] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [ended, setEnded] = useState(false);

  useEffect(() => {
    latest.current = options;
  });

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const { seconds, stills, loop = true } = latest.current;
    const n = seconds.length;
    const marks = [...(latest.current.marks ?? seconds.map((_, i) => i / n)), 1];
    const times = seconds.reduce<number[]>((sum, s) => [...sum, sum[sum.length - 1] + s], [0]);
    const at = curve(times, marks);
    const total = times[n];

    let t = 0;
    let chapter = 0;
    let running = true;
    let stay = -1;
    let veil = 1;
    let goal = -1;
    let waited = 0;
    let started = false;
    let last = 0;
    let frame = 0;

    const show = (p: number, i: number) => {
      progress.current = p;
      if (i !== chapter) {
        chapter = i;
        setActive(i);
      }
      latest.current.apply?.(p, i);
    };
    const fills = (value: number) => {
      for (let i = 0; i < n; i += 1) el.style.setProperty(`--f${i}`, i === chapter ? value.toFixed(4) : "0");
    };

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const still = (i: number) => {
        show(stills[i], i);
        fills(1);
        // The still canvases repaint when they hear this.
        window.dispatchEvent(new Event("plant-sprite"));
      };
      still(loop ? 0 : n - 1);
      pickRef.current = still;
      return;
    }

    const run = (on: boolean) => {
      running = on;
      paused.current = false;
      setPlaying(on);
    };
    const paint = () => {
      const p = at(t);
      let i = 0;
      while (i < n - 1 && p >= marks[i + 1]) i += 1;
      show(p, i);
      const end = stay === i ? stills[i] : marks[i + 1];
      fills(clamp((p - marks[i]) / (end - marks[i])));
    };
    const jump = (to: number) => {
      goal = to;
    };
    const tick = (now: number) => {
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 0;
      last = now;
      frame = requestAnimationFrame(tick);
      if (!started) {
        waited += dt;
        if (latest.current.ready && !latest.current.ready() && waited < 4) return;
        started = true;
      }
      if (goal >= 0) {
        veil = Math.max(0, veil - dt / FADE);
        el.style.setProperty("--veil", veil.toFixed(3));
        if (veil === 0) {
          t = goal;
          goal = -1;
          paint();
        }
        return;
      }
      if (veil < 1) {
        veil = Math.min(1, veil + dt / FADE);
        el.style.setProperty("--veil", veil.toFixed(3));
      }
      if (!running) return;
      t = Math.min(total, t + dt);
      paint();
      if (stay >= 0 && progress.current >= stills[stay]) run(false);
      else if (t >= total) {
        if (loop) jump(0);
        else {
          run(false);
          setEnded(true);
        }
      }
    };

    pickRef.current = (i) => {
      stay = i;
      setEnded(false);
      run(true);
      jump(times[i]);
      setActive(i);
      chapter = i;
      fills(0);
    };
    toggleRef.current = () => {
      if (running) {
        run(false);
        paused.current = true;
        return;
      }
      stay = -1;
      run(true);
      if (t >= total) {
        setEnded(false);
        jump(0);
      }
    };

    const watch = new IntersectionObserver(
      (entries) => {
        const e = entries[entries.length - 1];
        const seen = e.intersectionRect.height / Math.min(e.rootBounds?.height ?? window.innerHeight, e.boundingClientRect.height);
        cancelAnimationFrame(frame);
        last = 0;
        if (e.isIntersecting && seen >= SEEN) frame = requestAnimationFrame(tick);
      },
      { threshold: [0, 0.1, 0.2, 0.3, 0.35, 0.4, 0.5, 0.7, 1] },
    );
    paint();
    watch.observe(el);
    return () => {
      cancelAnimationFrame(frame);
      watch.disconnect();
    };
  }, [ref]);

  const pick = useCallback((i: number) => pickRef.current(i), []);
  const toggle = useCallback(() => toggleRef.current(), []);
  return { progress, paused, active, playing, ended, pick, toggle };
}

export type Player = ReturnType<typeof usePlayer>;
