import { lerp } from "@/lib/motion/scroll-curve";

import { brush, step, type Draw } from "./brush";

const STAGES = ["Heater", "Press", "Furnace", "Checks"] as const;
/** How many of the lines of work each stage can pass, for the three cases. */
const ROOM = [
  [1, 0.46, 0.7, 1],
  [1, 1, 0.7, 1],
  [1, 1, 1, 1],
] as const;

/** An investment: work flows through four stages, and what a stage cannot pass stops at its wall. */
export const drawEquipment: Draw = (ctx, w, h, f, font) => {
  const wide = w >= 560;
  const { type, rule } = brush(ctx, font);
  const lines = wide ? 37 : 25;
  const [top, foot] = [wide ? 38 : 30, wide ? 8 : 6];
  const tall = h - top - foot;
  const mid = top + tall / 2;
  const gap = tall / (lines + 1);
  const wall = wide ? 15 : 9;
  const second = step(f, 0.31, 0.44);
  const third = step(f, 0.49, 0.64);
  const roomAt = (s: number) => lerp(lerp(ROOM[0][s], ROOM[1][s], second), ROOM[2][s], third);
  const wallX = (s: number) => w * (0.13 + s * 0.235);
  const enter = step(f, 0, 0.16);

  for (let i = 0; i < lines; i += 1) {
    const off = Math.abs(i - (lines - 1) / 2) / (lines / 2);
    const y = mid + (i - (lines - 1) / 2) * gap;
    const stopOf = (room: readonly number[]) => room.findIndex((r) => off > r);
    const reach = (n: number) => {
      const s = stopOf(ROOM[n]);
      return s < 0 ? w : wallX(s) - 3;
    };
    const first = reach(0);
    const later = off * 0.05;
    const x1 = lerp(lerp(first, reach(1), step(f, 0.35 + later, 0.46 + later)), reach(2), step(f, 0.53 + later, 0.66 + later)) * enter;
    // Work that could not pass on today's line is what the new machines gain.
    const gained = first < w;
    rule(0, y, Math.min(x1, first), y, "#0B0E11", wide ? 2 : 1.4);
    if (gained && x1 > first) rule(first, y, x1, y, "#F75440", wide ? 2.4 : 1.7);
    if (x1 < w - 2 && enter > 0.99) {
      ctx.fillStyle = x1 > first + 1 ? "#F75440" : "#0B0E11";
      ctx.fillRect(x1 - (wide ? 16 : 9), y - gap * 0.32, wide ? 16 : 9, gap * 0.64);
    }
  }

  STAGES.forEach((name, s) => {
    const x = wallX(s);
    const open = roomAt(s) * (tall / 2);
    const changing = s === 1 ? second : s === 2 ? third : 0;
    ctx.fillStyle = "#0B0E11";
    for (const [a, b] of [[top - 6, mid - open], [mid + open, h - foot + 6]] as const) {
      if (b - a > 7) {
        ctx.beginPath();
        ctx.roundRect(x, a, wall, b - a, 3);
        ctx.fill();
      }
    }
    // A stage with room for everything shows only its frame.
    ctx.strokeStyle = changing > 0.5 ? "#F75440" : "#0B0E11";
    ctx.lineWidth = 1.5;
    ctx.strokeRect(x, top - 6, wall, tall + 12);
    type(wide ? 15 : 12);
    ctx.fillStyle = "#0B0E11";
    ctx.textAlign = "center";
    ctx.fillText(name, x + wall / 2, top - (wide ? 24 : 18));
    ctx.textAlign = "left";
  });
};
