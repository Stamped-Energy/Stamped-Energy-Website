/** Shared C2-continuous scroll interpolation helpers for architectural scroll stages. */

export function clamp(v: number, min = 0, max = 1): number {
  return v < min ? min : v > max ? max : v;
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

/** C2-continuous smootherstep (zero first & second derivatives at 0 and 1). */
export function smootherstep(t: number): number {
  const x = clamp(t);
  return x * x * x * (x * (x * 6 - 15) + 10);
}

/** Smooth bell window [fadeInStart, holdStart, holdEnd, fadeOutEnd]. */
export function sampleWindow(p: number, w: readonly [number, number, number, number]): number {
  const [a, b, c, d] = w;
  if (p <= a || p >= d) return 0;
  if (p < b) return smootherstep((p - a) / Math.max(0.0001, b - a));
  if (p > c) return smootherstep(1 - (p - c) / Math.max(0.0001, d - c));
  return 1;
}

/** Compute normalized [0..1] progress through a tall sticky scroll track. */
export function measureTrackProgress(track: HTMLElement | null): number {
  if (!track) return 0;
  const rect = track.getBoundingClientRect();
  const totalScrollable = Math.max(1, rect.height - window.innerHeight);
  return clamp(-rect.top / totalScrollable, 0, 1);
}

/** Compute normalized [0..1] progress as a normal section travels across the viewport. */
export function measureSectionProgress(
  el: HTMLElement | null,
  startRatio = 0.85,
  endRatio = 0.15,
): number {
  if (!el) return 0;
  const rect = el.getBoundingClientRect();
  const vh = window.innerHeight || 900;
  const startY = vh * startRatio;
  const endY = vh * endRatio - rect.height;
  const span = Math.max(1, startY - endY);
  return clamp((startY - rect.top) / span, 0, 1);
}
