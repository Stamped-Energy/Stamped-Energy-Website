import { Easing, interpolate } from "remotion";
import { frame as f } from "./tokens";

/** brand.json motion.curve: cubic-bezier(0.22, 1, 0.36, 1). No bounce, no overshoot. */
export const expoOut = Easing.bezier(0.22, 1, 0.36, 1);

/** Exit / matte acceleration: mirror of expoOut (slow start, snaps at the end). */
export const expoIn = Easing.bezier(0.64, 0, 0.78, 0);

/** Camera / UI emphasis push (VIDEO.md: 1.0 → 1.05 max). */
export const easeInOut = Easing.bezier(0.45, 0, 0.2, 1);

/** Linear draw for bars, strokes, and ink (no easing on the stroke itself). */
export const drawLinear = Easing.linear;

export const sec = (s: number) => Math.round(s * f.fps);

/** 0→1 over [start, start + duration] with expo.out, clamped. */
export function progress(frame: number, start: number, duration: number, easing = expoOut) {
  return interpolate(frame, [start, start + duration], [0, 1], {
    easing,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
}

/** Entrance: fade up with scale 0.96→1.0 (brand scene_scale). */
export function fadeUp(frame: number, start: number, duration = sec(0.6), rise = 16) {
  const p = progress(frame, start, duration);
  return {
    opacity: p,
    transform: `translateY(${(1 - p) * rise}px) scale(${0.96 + 0.04 * p})`,
  };
}

/** Blank card settle (VIDEO.md: scale 0.96 → 1.0, expo.out, 0.45s). */
export function blankCardSettle(frame: number, start: number, duration = sec(0.45)) {
  const p = progress(frame, start, duration);
  return {
    opacity: Math.min(1, p * 1.2),
    transform: `scale(${0.96 + 0.04 * p})`,
  };
}

/** Exit fade over 0.35s. */
export function fadeOut(frame: number, start: number, duration = sec(0.35)) {
  return 1 - progress(frame, start, duration);
}

/** Camera push from `from` to `to` scale between two frames, eased in and out. */
export function pushIn(frame: number, start: number, end: number, from: number, to: number) {
  return interpolate(frame, [start, end], [from, to], {
    easing: easeInOut,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
}

/** Stagger helper: frame when item `index` should start (ms stagger). */
export function staggerStart(index: number, base: number, staggerMs: number) {
  return base + Math.round((index * staggerMs * f.fps) / 1000);
}

export { WORD_DURATION_S, WORD_STAGGER_S } from "./timing";