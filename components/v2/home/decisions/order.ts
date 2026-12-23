import { clamp, lerp } from "@/lib/motion/scroll-curve";

import { brush, chance, HOT, INK, ink, MUTED, step, type Draw } from "./brush";

/**
 * An order: the week as a string-line chart. Every line is one order. It runs level while a stage works on it
 * and slopes down while it waits or moves, so a crowded week and a clear path are both visible at a glance.
 */
const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Mon", "Tue"] as const;
const STAGES = ["Heat", "Press", "Furnace", "Quench", "Check", "Dispatch"] as const;
const WORK = [0.16, 0.2, 0.36, 0.1, 0.16, 0.08] as const;
const MOVE = [0.07, 0.12, 0.09, 0.14, 0.12] as const;
const COUNT = 30;
const PROMISE = 5;

type Path = { t: number; s: number }[];
const pathFor = (start: number, i: number, slack = 1): Path => {
  const out: Path = [];
  let t = start;
  STAGES.forEach((_, s) => {
    out.push({ t, s });
    t += WORK[s] * (0.86 + chance(i, s) * 0.3);
    out.push({ t, s });
    t += (MOVE[s] ?? 0) * slack * (0.6 + chance(i, s + 9) * 0.9);
  });
  return out;
};
const ORDERS = Array.from({ length: COUNT }, (_, i) => ({ start: -1.05 + i * 0.262 + (chance(i, 3) - 0.5) * 0.07, i }));
/** The new order in each case: after everything else, at night, and slipped between two die changes. */
const TRIES = [pathFor(5.55, 90, 1.2), pathFor(3.5, 91, 0.8), pathFor(3.06, 92, 0.9)] as const;
/** Orders that make way in the last case, and by how much. */
const GIVE: Record<number, number> = { 15: -0.1, 16: 0.17, 17: 0.12 };

export const drawOrder: Draw = (ctx, w, h, f, font) => {
  const wide = w >= 720;
  const { type, rule, chip } = brush(ctx, font);
  const left = wide ? 96 : 0;
  const top = wide ? 40 : 34;
  const foot = wide ? 14 : 8;
  const days = wide ? 8 : 5.6;
  const from = wide ? 0 : 2.2;
  const X = (t: number) => left + ((t - from) / days) * (w - left);
  const Y = (s: number) => top + (s / (STAGES.length - 1)) * (h - top - foot);
  const size = wide ? 15 : 11.5;
  const night = step(f, 0.33, 0.42) * (1 - step(f, 0.54, 0.6));
  const shown = step(f, -0.06, 0.12);
  const make = step(f, 0.55, 0.66);

  ctx.save();
  ctx.beginPath();
  ctx.rect(left, 0, w - left, h);
  ctx.clip();
  DAYS.forEach((d, i) => {
    // The night shift is the last part of each day.
    ctx.fillStyle = i >= 3 && i <= 4 && night > 0 ? `rgba(247,84,64,${(0.045 + 0.1 * night).toFixed(3)})` : ink(0.028);
    ctx.fillRect(X(i + 0.7), top - 10, X(i + 1) - X(i + 0.7), h - top - foot + 20);
    rule(X(i), top - 10, X(i), h - foot + 10, ink(0.14));
    type(size);
    ctx.fillStyle = MUTED;
    ctx.fillText(d, X(i) + 8, top - (wide ? 28 : 24));
  });
  ctx.restore();
  STAGES.forEach((_, s) => rule(left, Y(s), w, Y(s), ink(0.1)));

  const trace = (path: Path, until = 1, shift = 0) => {
    const last = clamp(until) * (path.length - 1);
    ctx.beginPath();
    path.forEach((q, n) => {
      if (n > Math.ceil(last)) return;
      const back = n > last ? path[n - 1] : q;
      const k = n > last ? last - (n - 1) : 1;
      const [x, y] = [X(lerp(back.t, q.t, k) + shift), Y(lerp(back.s, q.s, k))];
      if (n) ctx.lineTo(x, y);
      else ctx.moveTo(x, y);
    });
  };

  ctx.save();
  ctx.beginPath();
  ctx.rect(left, 0, w - left, h);
  ctx.clip();
  ctx.lineJoin = "round";
  ctx.lineCap = "round";
  for (const { start, i } of ORDERS) {
    const gives = GIVE[i] ?? 0;
    const late = step(shown, (i / COUNT) * 0.6, (i / COUNT) * 0.6 + 0.4);
    trace(pathFor(start, i), late, gives * make);
    ctx.strokeStyle = ink(gives ? lerp(0.5, 0.95, make) : 0.5);
    ctx.lineWidth = gives ? lerp(1.3, 2, make) : 1.3;
    ctx.stroke();
  }
  // The day it is promised for.
  ctx.setLineDash([5, 6]);
  rule(X(PROMISE), top - 10, X(PROMISE), h - foot + 10, INK, 1.6);
  ctx.setLineDash([]);

  const windows = [[0.12, 0.27, 0.33, 0.37], [0.36, 0.5, 0.55, 0.59], [0.6, 0.78, 2, 3]] as const;
  TRIES.forEach((path, n) => {
    const [a, b, c, d] = windows[n];
    const grow = step(f, a, b);
    if (grow <= 0) return;
    const best = n === 2;
    const show = 1 - step(f, c, d);
    // An earlier attempt stays as a faint trace.
    trace(path, grow);
    ctx.strokeStyle = best ? HOT : `rgba(247,84,64,${lerp(0.22, 1, show).toFixed(3)})`;
    ctx.lineWidth = (wide ? 4 : 3) * (best ? 1.25 : lerp(0.5, 1, show));
    ctx.stroke();
  });
  ctx.restore();

  if (wide)
    STAGES.forEach((name, s) => {
      type(size);
      ctx.fillStyle = INK;
      ctx.fillText(name, 0, Y(s));
    });
  chip("Promised", X(PROMISE), top - (wide ? 28 : 24), wide ? 13 : 10.5, INK);
  const ends = ["Ready on Monday", "Friday, on a night shift", "Friday, in normal shifts"];
  TRIES.forEach((path, n) => {
    const [, b, c, d] = windows[n];
    const end = path[path.length - 1];
    chip(ends[n], X(end.t) + (n ? (wide ? 110 : 50) : -10), Y(5) - (wide ? 30 : 22), wide ? 14 : 11, HOT, "#FFFFFF", step(f, b - 0.04, b) * (1 - step(f, c, d)));
  });
};
