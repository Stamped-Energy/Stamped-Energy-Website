/**
 * Machines that move: the press closes on its work, the tower's fan and the kiln turn. Each has a strip of pictures of the
 * part of it that changes (`web-sprites/render.mjs` with FRAMES=1), which is set into the still sprite.
 */
import { clamp } from "@/lib/motion/scroll-curve";
import type { Finish, MachineId, Plant } from "@/lib/plant/anatomy";
import LIVE from "@/lib/plant/live.json";

/** The part that changes, in the sprite's own pixels, and which finishes have a strip. */
type Region = { x: number; y: number; w: number; h: number; frames: number; finishes: string[] };
const regionOf = (id: MachineId) => (LIVE as Record<string, Region>)[id] as Region | undefined;
/** Frames a second for the ones that turn all the time. The press moves with its work instead. */
const SPEED: Partial<Record<MachineId, number>> = { "cooling-tower": 13, "rotary-kiln": 5 };

const strips = new Map<string, HTMLImageElement>();

/**
 * Draws a finished machine into the box `x, y, w, h`. `effort` is how hard it is at work, 0 to 1. Until its strip has
 * arrived, and for machines that have none, that is the still sprite. The moving part is set in along whole screen pixels,
 * so no seam shows, and nothing is repainted off screen.
 */
export function drawWorking(ctx: CanvasRenderingContext2D, folder: Plant["folder"], id: MachineId, finish: Finish, still: HTMLImageElement, [x, y, w, h]: readonly [number, number, number, number], seconds: number, effort: number) {
  const r = regionOf(id);
  const strip = r?.finishes.includes(finish) ? stripOf(folder, id, finish) : null;
  const speed = SPEED[id];
  const frame = !r ? 0 : speed ? Math.floor(seconds * speed) % r.frames : Math.round(clamp(effort) * (r.frames - 1));
  if (!r || !strip || frame === 0) {
    ctx.drawImage(still, x, y, w, h);
    return;
  }
  const [kx, ky] = [w / still.naturalWidth, h / still.naturalHeight];
  const dpr = ctx.getTransform().a || 1;
  const snap = (v: number) => Math.round(v * dpr) / dpr;
  // One picture pixel inside the region, where both pictures are the same.
  const [l, t] = [snap(x + (r.x + 1.5) * kx), snap(y + (r.y + 1.5) * ky)];
  const [cw, ch] = [snap(x + (r.x + r.w - 1.5) * kx) - l, snap(y + (r.y + r.h - 1.5) * ky) - t];
  ctx.save();
  ctx.beginPath();
  ctx.rect(x - 2, y - 2, w + 4, h + 4);
  ctx.rect(l, t, cw, ch);
  ctx.clip("evenodd");
  ctx.drawImage(still, x, y, w, h);
  ctx.restore();
  ctx.save();
  ctx.beginPath();
  ctx.rect(l, t, cw, ch);
  ctx.clip();
  ctx.drawImage(strip, 0, frame * r.h, r.w, r.h, x + r.x * kx, y + r.y * ky, r.w * kx, r.h * ky);
  ctx.restore();
}

function stripOf(folder: Plant["folder"], id: MachineId, finish: Finish) {
  const key = `${id}-run-${finish}`;
  let strip = strips.get(key);
  if (!strip) {
    strip = new Image();
    strip.decoding = "async";
    strip.src = `/brand/v2/plant/${folder}/${key}.webp`;
    strips.set(key, strip);
  }
  return strip.complete && strip.naturalWidth ? strip : null;
}
