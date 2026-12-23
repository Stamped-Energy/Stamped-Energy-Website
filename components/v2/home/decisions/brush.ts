import { smootherstep } from "@/lib/motion/scroll-curve";

/** Draws one decision. `f` runs 0 to 1: the three cases show from about 0.14, 0.31 and 0.48, and the best is picked at 0.7. */
export type Draw = (ctx: CanvasRenderingContext2D, w: number, h: number, f: number, font: string) => void;

export const step = (p: number, from: number, to: number) => smootherstep((p - from) / (to - from));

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
});
