import { clamp, lerp } from "@/lib/motion/scroll-curve";

import { brush, HOT, INK, ink, MUTED, step, type Draw } from "./brush";

/**
 * A process setting: every square is one run of the furnace, tried on the model at its own heat and pace.
 * Filled squares gave sound parts. Open squares did not. The trial moves straight up, fails, then moves straight across
 * until it reaches the first setting that is quicker and still sound.
 */
const TODAY = { heat: 0.32, pace: 0.28 } as const;
const FASTER = 0.72;
/** More pace needs more heat, and too much heat spoils the part whatever the pace. */
const tooSoft = (heat: number, pace: number) => pace > 0.1 + 1.12 * heat;
const tooHot = (heat: number) => heat > 0.79;

export const drawSettings: Draw = (ctx, w, h, f, font) => {
  const wide = w >= 720;
  const { type, rule, chip } = brush(ctx, font);
  const left = wide ? 70 : 48;
  const foot = wide ? 34 : 26;
  const H = h - foot;
  // As many rows as keep the squares evenly spaced on any screen.
  const cols = w >= 1000 ? 30 : wide ? 20 : 14;
  const cw = (w - left) / cols;
  const rows = Math.max(8, Math.min(18, Math.round(H / cw)));
  const ch = H / rows;
  const X = (c: number) => left + (c + 0.5) * cw;
  const Y = (r: number) => H - (r + 0.5) * ch;
  const heat = (c: number) => (c + 0.5) / cols;
  const pace = (r: number) => (r + 0.5) / rows;
  const [c0, r0, r1] = [Math.floor(TODAY.heat * cols), Math.floor(TODAY.pace * rows), Math.floor(FASTER * rows)];
  let c1 = c0;
  while (tooSoft(heat(c1), pace(r1))) c1 += 1;
  const limit = { c0: Math.round(cols * 0.2), c1: Math.round(cols * 0.72), r0: 1, r1: rows - 2 };

  const up = step(f, 0.3, 0.46);
  const across = step(f, 0.55, 0.75);
  const [atC, atR] = [lerp(c0, c1, across), lerp(r0, r1, up)];
  const seen = step(f, 0.02, 0.1);
  const size = wide ? 14 : 11;
  const mark = Math.min(cw, ch) * (wide ? 0.62 : 0.66);

  // Runs are filled in outwards from today's setting.
  const reach = lerp(-1, cols + rows, clamp((f + 0.04) / 0.24));
  for (let c = 0; c < cols; c += 1)
    for (let r = 0; r < rows; r += 1) {
      const show = clamp(reach - Math.abs(c - c0) - Math.abs(r - r0));
      if (show <= 0) continue;
      // The word "Today" stands in the place of these.
      if (r === r0 - 1 && Math.abs(X(c) - X(c0)) < size * 2.2 + mark / 2) continue;
      const inside = c >= limit.c0 && c <= limit.c1 && r >= limit.r0 && r <= limit.r1;
      const sound = !tooSoft(heat(c), pace(r)) && !tooHot(heat(c));
      const tried = (c === c0 && r >= r0 && r <= atR + 0.4) || (across > 0 && r === r1 && c >= c0 && c <= atC + 0.4);
      ctx.globalAlpha = show * (inside || tried ? 1 : 0.24);
      const s = tried ? mark * 1.16 : mark;
      const [x, y] = [X(c) - s / 2, Y(r) - s / 2];
      ctx.fillStyle = tried ? HOT : INK;
      ctx.strokeStyle = tried ? HOT : ink(0.42);
      ctx.lineWidth = tried ? 2 : 1.2;
      if (sound) ctx.fillRect(x, y, s, s);
      else ctx.strokeRect(x + 0.6, y + 0.6, s - 1.2, s - 1.2);
    }
  ctx.globalAlpha = 1;

  // The limits: one plain rectangle. A trial never leaves it.
  ctx.globalAlpha = seen;
  ctx.strokeStyle = INK;
  ctx.lineWidth = wide ? 2 : 1.6;
  const [lx, ly] = [left + limit.c0 * cw, H - (limit.r1 + 1) * ch];
  const [lw, lh] = [(limit.c1 - limit.c0 + 1) * cw, (limit.r1 - limit.r0 + 1) * ch];
  ctx.strokeRect(lx, ly, lw, lh);

  // Straight readings off both sides.
  rule(left, 0, left, H, ink(0.4));
  rule(left, H, w, H, ink(0.4));
  ctx.fillStyle = HOT;
  ctx.fillRect(left - 2, Y(atR), 4, Y(r0) - Y(atR));
  ctx.fillRect(X(c0), H - 2, X(atC) - X(c0), 4);
  const m = mark * 0.98;
  ctx.strokeStyle = HOT;
  ctx.lineWidth = wide ? 2.6 : 2;
  ctx.strokeRect(X(atC) - m, Y(atR) - m, m * 2, m * 2);
  ctx.globalAlpha = 1;

  type(wide ? 15 : 11.5);
  ctx.fillStyle = MUTED;
  ctx.fillText("Faster", 0, wide ? 10 : 8);
  ctx.fillText("Slower", 0, H - (wide ? 10 : 8));
  ctx.fillText("Cooler furnace", left, h - 8);
  if (wide) {
    ctx.textAlign = "center";
    ctx.fillText("Each square is one run on the model. Filled ones came out sound.", (left + w) / 2, h - 8);
  }
  ctx.textAlign = "right";
  ctx.fillText("Hotter furnace", w, h - 8);
  ctx.textAlign = "left";

  const gap = m + size * 1.5;
  chip("Limits your team set", lx + lw * (wide ? 0.82 : 0.66), ly + lh, size, INK, "#FFFFFF", seen);
  type(size);
  ctx.fillStyle = INK;
  ctx.textAlign = "center";
  ctx.globalAlpha = seen;
  ctx.fillText("Today", X(c0), Y(r0 - 1));
  ctx.globalAlpha = 1;
  ctx.textAlign = "left";
  chip("Too soft", X(c0), Y(r1) - gap, size, INK, "#FFFFFF", step(f, 0.44, 0.49) * (1 - step(f, 0.55, 0.6)));
  chip("Faster and sound", X(c1), Y(r1) - gap, size, HOT, "#FFFFFF", step(f, 0.74, 0.8));
};
