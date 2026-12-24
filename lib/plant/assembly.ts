/**
 * Puts the machines together the way an exploded drawing does: foundation, frame, working parts, drive and
 * pipework, then what the crew fits last. The parts hang in order above the bed on one centre line and close up in turn.
 * Pictures come from `web-sprites/render.mjs` with STAGES=1; the finished machine is the usual sprite.
 */
import { clamp, smootherstep } from "@/lib/motion/scroll-curve";
import { sprite, spriteBox, wash, type MachineId, type Plant } from "@/lib/plant/anatomy";
import { load, RANK } from "@/lib/plant/load";
import STAGES from "@/lib/plant/stages.json";

type Box = { ox: number; oy: number; w: number; h: number };
/** `parts` are the steps alone. `joined[i]` is everything up to step i + 1, drawn together. */
type Stages = { parts: Box[]; joined: Box[] };
const stagesOf = (id: MachineId) => (STAGES as Record<string, Stages>)[id];

/** The dark finish has its own pictures. The other two are built in the pale one. */
const picture = (id: MachineId, step: string, dark: boolean, rank: number = RANK.drawn) => load(`/brand/v2/plant/assembly/${id}-${step}${dark ? "-dark" : ""}.webp`, rank);
/** Asks for every step of these machines and the finished ones, first machine first. Returns true once they have all arrived. */
export function preloadAssembly(folder: Plant["folder"], ids: readonly MachineId[], dark = false, rank: number = RANK.drawn) {
  let ready = true;
  ids.forEach((id, n) => {
    const soon = rank + n / 100;
    const { parts, joined } = stagesOf(id);
    parts.forEach((_, i) => (ready = !!picture(id, `${i}`, dark, soon) && ready));
    joined.forEach((_, i) => (ready = !!picture(id, `to${i + 1}`, dark, soon) && ready));
    ready = !!sprite(folder, id, dark ? "dark" : "ink", soon) && ready;
  });
  return ready;
}

/** A calm build has three layers: the bed, the body, and what is fitted last. This is the last step of the body. */
const bodyOf = (n: number) => Math.ceil((n - 1) / 2);

/** Asks for the pictures of a build in three layers. Returns true once they have all arrived. */
export function preloadLayers(folder: Plant["folder"], ids: readonly MachineId[], dark = false, rank: number = RANK.drawn) {
  let ready = true;
  ids.forEach((id, i) => {
    const soon = rank + i / 100;
    const n = stagesOf(id).parts.length;
    for (let s = 0; s < n; s += 1) ready = !!picture(id, `${s}`, dark, soon) && ready;
    ready = !!picture(id, `to${bodyOf(n)}`, dark, soon) && ready;
    ready = !!sprite(folder, id, dark ? "dark" : "ink", soon) && ready;
  });
  return ready;
}

/** A machine built in three layers. Each settles a short way onto the one below, and nothing hangs in the air. */
export function drawLayers(ctx: CanvasRenderingContext2D, folder: Plant["folder"], id: MachineId, at: { x: number; y: number }, k: number, u: number, finish: "ink" | "dark", alpha: number) {
  const dark = finish === "dark";
  const { parts, joined } = stagesOf(id);
  const n = parts.length;
  const body = bodyOf(n);
  const place = (img: CanvasImageSource | null, box: Box, lift: number, shown: number) => {
    if (!img || shown <= 0) return;
    ctx.globalAlpha = alpha * shown;
    ctx.drawImage(img, at.x - box.ox * k, at.y - (box.oy + lift * RISE) * k, box.w * k, box.h * k);
  };
  const layers = [
    { from: 0, to: 0, start: 0, long: 0.3, lift: 0, done: [picture(id, "0", dark), parts[0]] as const },
    { from: 1, to: body, start: 0.24, long: 0.42, lift: 46, done: [picture(id, `to${body}`, dark), joined[body - 1]] as const },
    { from: body + 1, to: n - 1, start: 0.6, long: 0.4, lift: 46, done: [sprite(folder, id, finish), spriteBox(id)] as const },
  ];
  const time = layers.map((l) => clamp((u - l.start) / l.long));
  const settled = time.filter((t) => t >= 1).length;
  if (settled) place(layers[settled - 1].done[0], layers[settled - 1].done[1], 0, 1);
  for (let i = settled; i < layers.length; i += 1) {
    const { from, to, lift, done } = layers[i];
    const t = time[i];
    if (t <= 0) break;
    const high = lift * (1 - smootherstep(t));
    for (let s = from; s <= to; s += 1) place(picture(id, `${s}`, dark), parts[s], high, smootherstep(t / 0.5));
    // The joined picture takes over as it lands, so parts that pass behind each other are right.
    place(done[0], done[1], 0, clamp((t - 0.82) / 0.18));
  }
}

/** How far above its seat each step hangs, in floor units. */
const hang = (i: number) => (i ? 85 + i * 85 : 36);
/** When step `i` of `n` comes down, as a share of the machine's own time. */
const seat = (u: number, i: number, n: number) => {
  const long = 0.76 / (n - 1);
  const from = i ? 0.2 + (i - 1) * long : 0;
  return smootherstep((u - from) / (i ? long * 1.12 : 0.18));
};
/** Sprite pixels to one floor unit of height. */
const RISE = Math.cos(Math.PI / 6) * 1.6 * Math.sqrt(1.6);

/** A machine part way through being put together. `at` is where its origin falls on the canvas; `apart` spreads the steps. */
export function drawBuild(ctx: CanvasRenderingContext2D, folder: Plant["folder"], id: MachineId, at: { x: number; y: number }, k: number, u: number, finish: "ink" | "dark", alpha: number, apart = 1) {
  const dark = finish === "dark";
  const { parts, joined } = stagesOf(id);
  const n = parts.length;
  const down = parts.map((_, s) => seat(u, s, n));
  const place = (img: CanvasImageSource | null, box: Box, lift = 0, shown = 1) => {
    if (!img || shown <= 0) return;
    ctx.globalAlpha = alpha * shown;
    ctx.drawImage(img, at.x - box.ox * k, at.y - (box.oy + lift * RISE) * k, box.w * k, box.h * k);
  };
  const whole = sprite(folder, id, finish);
  /** Everything up to a step as one picture, so parts that pass behind each other are right. */
  const upTo = (s: number, shown: number) => {
    if (s === 0) place(picture(id, "0", dark), parts[0], 0, shown);
    else if (s === n - 1) place(whole, spriteBox(id), 0, shown);
    else place(picture(id, `to${s}`, dark), joined[s - 1], 0, shown);
  };
  const done = down.filter((t) => t >= 1).length;
  // On a bare bed the centre line stands in front. Once there is a frame, the line runs down behind it.
  if (done === 1) upTo(0, 1);

  // The centre line the parts come down on. It shortens as the machine closes up.
  let top = 0;
  parts.forEach((_, s) => {
    if (s >= done && s > 0) top = Math.max(top, hang(s) * apart * (1 - down[s]) * clamp((u - 0.03 * s) / 0.05));
  });
  if (top > 2) {
    ctx.globalAlpha = alpha * clamp(top / 60);
    ctx.strokeStyle = "#F75440";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(at.x, at.y);
    ctx.lineTo(at.x, at.y - top * RISE * k);
    ctx.stroke();
  }
  if (done > 1) upTo(done - 1, 1);

  for (let s = done; s < n; s += 1) {
    // Each part is solid almost at once, so nothing shows through it on the way down.
    const shown = clamp((u - 0.03 * s) / 0.05);
    if (shown <= 0) continue;
    const img = picture(id, `${s}`, dark);
    const lift = hang(s) * apart * (1 - down[s]) + 30 * (1 - smootherstep(shown));
    place(img, parts[s], lift, shown);
    // The one that is moving is warm.
    const warm = 0.3 * Math.sin(Math.PI * down[s]) * shown;
    if (img && warm > 0.01) place(wash(img, "#F75440"), parts[s], lift, warm);
    if (down[s] > 0.9) upTo(s, (down[s] - 0.9) / 0.1);
  }
}
