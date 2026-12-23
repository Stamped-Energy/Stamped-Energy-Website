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
const TRIES = [pathFor(5.2, 90, 1.05), pathFor(3.5, 91, 0.8), pathFor(3.06, 92, 0.9)] as const;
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
  /** Only the level runs, where a stage is at work on the order. */
  const runs = (path: Path, until: number, shift = 0) => {
    const last = clamp(until) * (path.length - 1);
    ctx.beginPath();
    for (let n = 0; n + 1 < path.length && n < last; n += 2) {
      const [p, q] = [path[n], path[n + 1]];
      ctx.moveTo(X(p.t + shift), Y(p.s));
      ctx.lineTo(X(lerp(p.t, q.t, clamp(last - n)) + shift), Y(p.s));
    }
  };
  // The rest of the week steps back while the new order is tried.
  const quiet = lerp(1, 0.62, step(f, 0.1, 0.2));
  for (const { start, i } of ORDERS) {
    const gives = GIVE[i] ?? 0;
    const late = step(shown, (i / COUNT) * 0.6, (i / COUNT) * 0.6 + 0.4);
    const path = pathFor(start, i);
    if (gives && make > 0.02) {
      // Where an order stood before it made way.
      ctx.setLineDash([2, 5]);
      trace(path, 1);
      ctx.strokeStyle = ink(0.42 * make);
      ctx.lineWidth = 1.2;
      ctx.stroke();
      ctx.setLineDash([]);
    }
    const strong = gives ? make : 0;
    trace(path, late, gives * make);
    ctx.strokeStyle = ink(lerp(0.42 * quiet, 0.95, strong));
    ctx.lineWidth = lerp(1, 1.6, strong);
    ctx.stroke();
    runs(path, late, gives * make);
    ctx.strokeStyle = ink(lerp(0.72 * quiet, 1, strong));
    ctx.lineWidth = lerp(2.4, 3.6, strong);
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
    // An earlier attempt stays as a faint trace. The new line has a white edge, so it reads over the week.
    const heavy = best ? 1 : lerp(0.55, 0.9, show);
    const colour = best ? HOT : `rgb(${[247, 84, 64].map((v) => Math.round(lerp(255, v, lerp(0.34, 1, show)))).join(",")})`;
    const passes = [[false, "#FFFFFF", wide ? 7 : 5.5], [true, "#FFFFFF", wide ? 13 : 9.5], [false, colour, (wide ? 2.6 : 2) * heavy], [true, colour, (wide ? 8 : 5.5) * heavy]] as const;
    for (const [level, tint, width] of passes) {
      if (tint === "#FFFFFF" && show < 0.5 && !best) continue;
      if (level) runs(path, grow);
      else trace(path, grow);
      ctx.strokeStyle = tint;
      ctx.lineWidth = width;
      ctx.stroke();
    }
    // How late it lands, measured along the last line.
    const end = path[path.length - 1];
    const gap = step(f, b - 0.03, b + 0.02) * show;
    if (end.t > PROMISE && gap > 0) {
      const y = Y(5) - 9;
      const [x0, x1] = [X(PROMISE), X(lerp(PROMISE, end.t, gap))];
      rule(x0, y, x1, y, HOT, 1.5);
      rule(x1, y - 5, x1, y + 5, HOT, 1.5);
    }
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
    chip(ends[n], X(end.t) + (n ? (wide ? 110 : 50) : -10), Y(5) - (wide ? 34 : 26), wide ? 14 : 11, HOT, "#FFFFFF", step(f, b - 0.04, b) * (1 - step(f, c, d)));
  });
};
