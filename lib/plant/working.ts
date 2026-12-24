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
const pictures = new Map<string, { canvas: HTMLCanvasElement; frame: number }>();

/** `effort` is how hard a machine is at work, 0 to 1. Until the strip has arrived the still sprite is used. */
export function workingPicture(folder: Plant["folder"], id: MachineId, finish: Finish, still: HTMLImageElement, seconds: number, effort: number): CanvasImageSource {
  const r = regionOf(id);
  if (!r?.finishes.includes(finish)) return still;
  const key = `${id}-run-${finish}`;
  let strip = strips.get(key);
  if (!strip) {
    strip = new Image();
    strip.decoding = "async";
    strip.src = `/brand/v2/plant/${folder}/${key}.webp`;
    strips.set(key, strip);
  }
  if (!strip.complete || !strip.naturalWidth) return still;
  const speed = SPEED[id];
  const frame = speed ? Math.floor(seconds * speed) % r.frames : Math.round(clamp(effort) * (r.frames - 1));
  if (!speed && frame === 0) return still;
  let made = pictures.get(key);
  if (!made) {
    const canvas = document.createElement("canvas");
    canvas.width = still.naturalWidth;
    canvas.height = still.naturalHeight;
    canvas.getContext("2d")!.drawImage(still, 0, 0);
    made = { canvas, frame: -1 };
    pictures.set(key, made);
  }
  if (made.frame !== frame) {
    const g = made.canvas.getContext("2d")!;
    g.clearRect(r.x, r.y, r.w, r.h);
    g.drawImage(strip, 0, frame * r.h, r.w, r.h, r.x, r.y, r.w, r.h);
    made.frame = frame;
  }
  return made.canvas;
}
