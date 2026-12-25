import { clamp, lerp } from "@/lib/motion/scroll-curve";

import { brush, HOT, INK, ink, MUTED, step, type Draw } from "./brush";

/**
 * An investment: five stages on one floor line. Every square is a tray, stacked where it waits, and the block under
 * each stage is as wide as the work that stage can take. A second press only moves the stack to the furnace.
 * A longer furnace lets it through to dispatch.
 */
const STAGES = ["Heater", "Press", "Furnace", "Checks", "Dispatched"] as const;
/** Trays at each stage in the three cases. Forty-eight every time. */
const CASES = [
  [2, 30, 5, 2, 9],
  [2, 4, 29, 3, 10],
  [2, 4, 5, 3, 34],
] as const;
const TOTAL = 48;
const [PRESS, FURNACE, DONE] = [1, 2, 4];
/** Where tray `i` sits in a case. Trays never overtake: the first one out of the door is always the first in line. */
const seat = (n: number, i: number) => {
  let left = i;
  for (let s = STAGES.length - 1; s >= 0; s -= 1) {
    if (left < CASES[n][s]) return { s, slot: left };
    left -= CASES[n][s];
  }
  return { s: 0, slot: 0 };
};
const SEATS = CASES.map((_, n) => Array.from({ length: TOTAL }, (_, i) => seat(n, i)));

export const drawEquipment: Draw = (ctx, w, h, f, font) => {
  const wide = w >= 720;
  const { type, rule } = brush(ctx, font);
  const size = wide ? 17 : 11.5;
  const column = w / STAGES.length;
  const room = column * (wide ? 0.86 : 0.84);
  const block = wide ? 26 : 16;
  const floor = h - block - size * 2.6;
  const head = wide ? 46 : 28;
  // As many trays side by side as make the largest squares.
  const tray = (n: number) => Math.min(room / n, (floor - head) / Math.ceil(34 / n));
  const across = [2, 3, 4, 5, 6].reduce((best, n) => (tray(n) > tray(best) ? n : best));
  const cw = tray(across);
  const ch = cw;
  const x0 = (s: number) => s * column;
  const place = ({ s, slot }: { s: number; slot: number }) => ({ x: x0(s) + (slot % across) * cw, y: floor - 6 - (Math.floor(slot / across) + 1) * ch });

  const second = step(f, 0.3, 0.38);
  const third = step(f, 0.55, 0.63);
  const shown = clamp(f / 0.1);

  rule(0, floor, w, floor, INK, wide ? 2 : 1.6);

  // What each stage can take.
  const y = floor + 8;
  STAGES.forEach((name, s) => {
    const half = room * 0.46;
    if (s !== DONE) {
      ctx.fillStyle = INK;
      ctx.fillRect(x0(s), y, half, block);
    }
    const added = s === PRESS ? second : s === FURNACE ? third : 0;
    if (s === PRESS || s === FURNACE) {
      // The space an investment would fill.
      ctx.strokeStyle = ink(0.3);
      ctx.lineWidth = 1.2;
      const gap = s === PRESS ? room * 0.04 : 0;
      ctx.strokeRect(x0(s) + half + gap + 0.6, y + 0.6, room * 0.5 - 1.2, block - 1.2);
      ctx.fillStyle = HOT;
      ctx.fillRect(x0(s) + half + gap, y, room * 0.5 * added, block);
    }
    type(size);
    ctx.fillStyle = INK;
    ctx.fillText(name, x0(s), h - size * 0.7);
  });

  if (w >= 1000) {
    type(15);
    ctx.fillStyle = MUTED;
    ctx.fillText("Each square is one tray.", x0(DONE), y + block / 2);
  }

  // The trays. Each one moves level, from its stack to the next, then settles.
  const counts = STAGES.map(() => 0);
  const worst = f < 0.42 ? PRESS : f < 0.66 ? FURNACE : -1;
  for (let i = 0; i < TOTAL; i += 1) {
    const turn = i / TOTAL;
    const k1 = step(f, 0.36 + turn * 0.08, 0.44 + turn * 0.08);
    const k2 = step(f, 0.6 + turn * 0.1, 0.68 + turn * 0.1);
    const n = k2 > 0 ? 1 : 0;
    const k = k2 > 0 ? k2 : k1;
    const [a, b] = [place(SEATS[n][i]), place(SEATS[n + 1][i])];
    counts[k > 0.5 ? SEATS[n + 1][i].s : SEATS[n][i].s] += 1;
    const x = lerp(a.x, b.x, clamp(k / 0.7));
    const yy = lerp(a.y, b.y, clamp((k - 0.7) / 0.3));
    const freed = k2 > 0.5 && SEATS[2][i].s === DONE && SEATS[1][i].s !== DONE;
    ctx.globalAlpha = clamp(shown * 2 - turn);
    ctx.fillStyle = freed ? HOT : INK;
    const pad = Math.min(cw, ch) * 0.12;
    ctx.fillRect(x + pad * 0.2, yy + pad, cw - pad * 1.6, ch - pad * 1.6);
  }
  ctx.globalAlpha = 1;

  // How many stand there, on top of each stack, once the stack is still.
  const still = 1 - step(f, 0.34, 0.38) * (1 - step(f, 0.5, 0.54)) - step(f, 0.58, 0.62) * (1 - step(f, 0.76, 0.8));
  counts.forEach((count, s) => {
    const top = floor - 6 - Math.ceil(count / across) * ch - (wide ? 24 : 15);
    type(s === worst || s === DONE ? (wide ? 34 : 20) : wide ? 22 : 15);
    ctx.fillStyle = s === DONE && f > 0.66 ? HOT : s === worst || s === DONE ? INK : MUTED;
    ctx.globalAlpha = shown * still;
    ctx.fillText(String(count), x0(s), Math.max(wide ? 18 : 11, top));
  });
  ctx.globalAlpha = 1;
};
