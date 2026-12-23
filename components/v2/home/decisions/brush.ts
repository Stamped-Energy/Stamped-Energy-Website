import { smootherstep } from "@/lib/motion/scroll-curve";

/** Draws one decision. `f` runs 0 to 1: the three cases play from about 0.12, 0.34 and 0.56, and the best one is settled by 0.8. */
export type Draw = (ctx: CanvasRenderingContext2D, w: number, h: number, f: number, font: string) => void;

export const INK = "#0B0E11";
export const MUTED = "#475569";
export const HOT = "#F75440";
export const ink = (a: number) => `rgba(11,14,17,${a.toFixed(3)})`;
export const hot = (a: number) => `rgba(247,84,64,${a.toFixed(3)})`;

export const step = (p: number, from: number, to: number) => smootherstep((p - from) / (to - from));

/** A repeatable random number for each index, 0 to 1. */
export const chance = (i: number, salt = 0) => {
  const v = Math.sin(i * 127.1 + salt * 311.7 + 7.3) * 43758.5453;
  return v - Math.floor(v);
};

/** A wandering line with no visible repeat, -1 to 1: what a pen recorder leaves, where a sine wave looks drawn by a machine. */
export const wander = (x: number, salt = 0) => {
  const at = (v: number, s: number) => {
    const i = Math.floor(v);
    const t = v - i;
    return (chance(i, s) + (chance(i + 1, s) - chance(i, s)) * t * t * (3 - 2 * t)) * 2 - 1;
  };
  return at(x, salt) * 0.55 + at(x * 2.7, salt + 1) * 0.3 + at(x * 7.3, salt + 2) * 0.15;
};

export const brush = (ctx: CanvasRenderingContext2D, font: string) => ({
  type: (size: number, weight = 500) => {
    ctx.font = `${weight} ${size}px ${font}`;
  },
  rule: (x0: number, y0: number, x1: number, y1: number, colour: string, width = 1) => {
    ctx.strokeStyle = colour;
    ctx.lineWidth = width;
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.lineTo(x1, y1);
    ctx.stroke();
  },
  /** Words on a filled label, centred on a point and kept inside the picture. */
  chip: (text: string, x: number, y: number, size: number, fill: string, colour = "#FFFFFF", show = 1) => {
    if (show <= 0.01) return;
    ctx.save();
    ctx.globalAlpha *= show;
    ctx.font = `500 ${size}px ${font}`;
    const w = ctx.measureText(text).width + size * 1.5;
    const left = Math.max(0, Math.min(ctx.canvas.clientWidth - w, x - w / 2));
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.roundRect(left, y - size, w, size * 2, 2);
    ctx.fill();
    ctx.fillStyle = colour;
    ctx.textAlign = "left";
    ctx.fillText(text, left + size * 0.75, y + 1);
    ctx.restore();
  },
});
