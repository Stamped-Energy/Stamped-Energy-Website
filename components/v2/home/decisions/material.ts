import { lerp } from "@/lib/motion/scroll-curve";

import { brush, step, type Draw } from "./brush";

/** Sixty lots by hardness, one column for each step on the scale. */
const PILE = [1, 2, 4, 6, 8, 9, 9, 8, 6, 4, 2, 1] as const;
const TALL = Math.max(...PILE);
const SPAN = 30;
const HALF = 6.4;

/** A new material: the pile of lots moves out of the hardness band, then back in when the recipe is right. */
export const drawMaterial: Draw = (ctx, w, h, f, font) => {
  const wide = w >= 560;
  const { type, rule } = brush(ctx, font);
  const foot = wide ? 34 : 26;
  const head = wide ? 44 : 34;
  const floor = h - foot;
  const col = w / SPAN;
  const dot = Math.min(col * 0.44, (floor - head) / (TALL + 0.6) / 2.12);
  const mid = w / 2;

  ctx.fillStyle = "#F1F2F4";
  ctx.fillRect(mid - HALF * col, head - 10, HALF * 2 * col, floor - head + 10);
  rule(mid - HALF * col, head - 10, mid - HALF * col, floor, "#0B0E11", 1.5);
  rule(mid + HALF * col, head - 10, mid + HALF * col, floor, "#0B0E11", 1.5);
  rule(0, floor, w, floor, "rgba(11,14,17,0.3)");
  type(wide ? 15 : 12);
  ctx.textAlign = "center";
  ctx.fillStyle = "#0B0E11";
  ctx.fillText(wide ? "Hardness the drawing allows" : "Hardness allowed", mid, head - (wide ? 28 : 22));
  type(wide ? 14 : 11.5);
  ctx.fillStyle = "#475569";
  ctx.textAlign = "left";
  ctx.fillText("Softer", 0, h - 10);
  ctx.textAlign = "right";
  ctx.fillText("Harder", w, h - 10);
  ctx.textAlign = "left";

  const picked = step(f, 0.66, 0.8);
  PILE.forEach((lots, c) => {
    for (let i = 0; i < lots; i += 1) {
      // Lots higher in the pile follow a moment later, so the pile leans as it moves.
      const lag = i * 0.006 + c * 0.002;
      let shift = lerp(0, 7.6, step(f, 0.1 + lag, 0.26 + lag));
      shift = lerp(shift, -7.6, step(f, 0.3 + lag, 0.44 + lag));
      shift = lerp(shift, 0, step(f, 0.48 + lag, 0.62 + lag));
      const at = c - (PILE.length - 1) / 2 + shift;
      const [x, y] = [mid + at * col, floor - dot * 1.2 - i * dot * 2.12];
      const inside = Math.abs(at) < HALF - 0.3;
      ctx.beginPath();
      ctx.arc(x, y, dot * (inside ? 0.94 : 0.8), 0, Math.PI * 2);
      if (inside) {
        ctx.fillStyle = picked > (c + i * 0.4) / 16 ? "#F75440" : "#0B0E11";
        ctx.fill();
      } else {
        ctx.strokeStyle = "#475569";
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }
    }
  });
};
