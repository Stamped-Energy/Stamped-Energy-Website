/**
 * Draws a plant from the anatomy machine figures in `design library, machines/anatomy`.
 * Every sprite was rendered from its build script with one camera (45 degrees, 30 degrees up) and one
 * scale, so machines can stand on the same floor. Sizes below are in sprite pixels at that scale.
 */
import { clamp, smootherstep } from "@/lib/motion/scroll-curve";
import { drawBuild, drawLayers, preloadAssembly, preloadLayers } from "@/lib/plant/assembly";
import { drawCarts, drawGround, drawReach, drawShadow, isBehind, serving, type Loop } from "@/lib/plant/ground";
import { load, RANK } from "@/lib/plant/load";
import { smallOf } from "@/lib/plant/small";
import { drawWorking } from "@/lib/plant/working";

export type MachineId =
  | "billet-in"
  | "induction-heater"
  | "forging-press"
  | "bogie-furnace"
  | "quench-tank"
  | "cmm"
  | "dispatch"
  | "rotary-kiln"
  | "steam-boiler"
  | "cooling-tower"
  | "heat-exchanger"
  | "pump-skid"
  | "injection-moulding"
  | "conveyor"
  | "air-compressor"
  | "cnc-lathe";

export type Finish = "ink" | "dark" | "hot";

/** Sprite size, the pixel under the machine's floor origin, and the lit sensor relative to that origin. */
const SPRITES: Record<MachineId, { w: number; h: number; ox: number; oy: number; sx: number; sy: number }> = {
  "billet-in": { w: 772, h: 474, ox: 350, oy: 232, sx: 73, sy: 36 },
  "induction-heater": { w: 1166, h: 712, ox: 401, oy: 380, sx: 300, sy: -60 },
  "forging-press": { w: 1135, h: 1109, ox: 501, oy: 854, sx: -95, sy: -845 },
  "bogie-furnace": { w: 1044, h: 742, ox: 469, oy: 459, sx: -49, sy: -286 },
  "quench-tank": { w: 978, h: 770, ox: 440, oy: 459, sx: -20, sy: -120 },
  cmm: { w: 993, h: 766, ox: 523, oy: 518, sx: 24, sy: -333 },
  dispatch: { w: 918, h: 648, ox: 420, oy: 408, sx: -311, sy: -330 },
  "rotary-kiln": { w: 1107, h: 936, ox: 271, oy: 480, sx: 461, sy: -183 },
  "steam-boiler": { w: 933, h: 733, ox: 503, oy: 448, sx: -269, sy: -363 },
  "cooling-tower": { w: 505, h: 601, ox: 238, oy: 469, sx: -41, sy: -460 },
  "heat-exchanger": { w: 858, h: 679, ox: 451, oy: 408, sx: 9, sy: -144 },
  "pump-skid": { w: 778, h: 521, ox: 340, oy: 286, sx: -12, sy: -208 },
  "injection-moulding": { w: 1078, h: 824, ox: 540, oy: 575, sx: 55, sy: -281 },
  conveyor: { w: 629, h: 450, ox: 314, oy: 294, sx: 111, sy: -109 },
  "air-compressor": { w: 853, h: 668, ox: 250, oy: 284, sx: 416, sy: 21 },
  "cnc-lathe": { w: 967, h: 764, ox: 477, oy: 531, sx: -216, sy: -406 },
};

export type Placed = { id: MachineId; x: number; y: number; size?: number };
export type Plant = {
  folder: "home" | "platform" | "agents";
  /** The ground the machines take up, in floor units: x from, y from, x to, y to. It fades out past this. */
  floor: readonly [number, number, number, number];
  machines: readonly Placed[];
  /** Depth of the open aisle. Machines behind it are drawn first, then what is in it, then the front row. */
  aisle?: number;
  /** The carts that carry work along the aisle. */
  loop?: Loop;
};

/** A forge line that turns back on itself: billets in at the top, finished parts out at the left. */
export const FORGE: Plant = {
  folder: "home",
  floor: [-190, -220, 2090, 810],
  machines: [
    { id: "billet-in", x: 330, y: 0 },
    { id: "induction-heater", x: 800, y: 40 },
    { id: "forging-press", x: 1500, y: 0 },
    { id: "bogie-furnace", x: 1690, y: 620 },
    { id: "quench-tank", x: 1120, y: 610 },
    { id: "cmm", x: 630, y: 610 },
    { id: "dispatch", x: 120, y: 620 },
  ],
  // Wide enough that the front row does not hide what passes behind it.
  aisle: 380,
  loop: {
    back: 226,
    front: 314,
    from: 90,
    to: 1840,
    carts: 3,
    stops: [
      { at: "billet-in", x: 370, row: "back", load: 1, heat: 0, formed: 0 },
      { at: "induction-heater", x: 960, row: "back", load: 1, heat: 1, formed: 0 },
      { at: "forging-press", x: 1500, row: "back", load: 1, heat: 0.7, formed: 1 },
      { at: "bogie-furnace", x: 1720, row: "front", load: 1, heat: 1, formed: 1 },
      { at: "quench-tank", x: 1170, row: "front", load: 1, heat: 0, formed: 1 },
      { at: "cmm", x: 610, row: "front", load: 1, heat: 0, formed: 1 },
      { at: "dispatch", x: 140, row: "front", load: 0, heat: 0, formed: 1 },
    ],
  },
};

/**
 * A heat and utilities plant. The boiler and the kiln stand behind the pipe rack; the pump, the heat
 * exchanger and the cooling tower stand in front of it as one water circuit.
 */
export const PROCESS: Plant = {
  folder: "platform",
  floor: [-330, -240, 1330, 640],
  machines: [
    { id: "steam-boiler", x: -40, y: -20 },
    { id: "rotary-kiln", x: 420, y: -40, size: 1.12 },
    { id: "pump-skid", x: 60, y: 430 },
    { id: "heat-exchanger", x: 580, y: 420 },
    { id: "cooling-tower", x: 1070, y: 440, size: 1.35 },
  ],
  // Heat and water move in the pipes, so nothing drives on this floor.
  aisle: 215,
};

/** A parts shop: moulding and turning behind, transfer and compressed air in front. */
export const WORKSHOP: Plant = {
  folder: "agents",
  floor: [-90, -170, 1330, 560],
  machines: [
    { id: "injection-moulding", x: 270, y: -20 },
    { id: "cnc-lathe", x: 950, y: 0 },
    { id: "conveyor", x: 240, y: 390, size: 1.35 },
    { id: "air-compressor", x: 720, y: 350, size: 1.1 },
  ],
  aisle: 215,
  loop: {
    back: 150,
    front: 214,
    from: 60,
    to: 1130,
    carts: 2,
    stops: [
      { at: "injection-moulding", x: 330, row: "back", load: 1, heat: 0, formed: 0 },
      { at: "cnc-lathe", x: 930, row: "back", load: 1, heat: 0, formed: 1 },
      { at: "conveyor", x: 240, row: "front", load: 0, heat: 0, formed: 1 },
    ],
  },
};

const UNIT = 1.6 * Math.sqrt(1.6);
const GX = Math.SQRT1_2 * UNIT;
const GY = Math.SQRT1_2 * 0.5 * UNIT;
const GZ = Math.cos(Math.PI / 6) * UNIT;

/**
 * Move a view only with the scroll. A slow drift on a clock makes every thin line land on new pixels each frame, and the
 * edges of the machines blink.
 */
/** Floor point `focus` sits at the canvas point `cx, cy`; `scale` is CSS pixels per sprite pixel. */
export type AnatomyView = { scale: number; cx: number; cy: number; focus: readonly [number, number, number] };

export function project([x, y, z]: readonly [number, number, number], v: AnatomyView) {
  const [fx, fy, fz] = v.focus;
  return {
    x: v.cx + (x - fx - (y - fy)) * GX * v.scale,
    y: v.cy + ((x - fx + (y - fy)) * GY - (z - fz) * GZ) * v.scale,
  };
}

/** The lit sensor on a machine, in canvas pixels. */
export function sensorOf(plant: Plant, id: MachineId, v: AnatomyView, lift = 0) {
  const m = plant.machines.find((q) => q.id === id)!;
  const s = SPRITES[id];
  const o = project([m.x, m.y, lift], v);
  const k = v.scale * (m.size ?? 1);
  return { x: o.x + s.sx * k, y: o.y + s.sy * k };
}

/** The largest scale at which the whole floor, with headroom for tall machines, fits the box. */
export function fitScale(plant: Plant, w: number, h: number, headroom = 330) {
  const [x0, y0, x1, y1] = plant.floor;
  return Math.min(w / ((x1 - x0 + (y1 - y0)) * GX), h / ((x1 - x0 + (y1 - y0)) * GY + headroom));
}
export function centreOf(plant: Plant): readonly [number, number, number] {
  const [x0, y0, x1, y1] = plant.floor;
  return [(x0 + x1) / 2, (y0 + y1) / 2, 0];
}

/** `rank` says how soon it is wanted; see lib/plant/load.ts. */
export function sprite(folder: Plant["folder"], id: MachineId, finish: Finish, rank: number = RANK.drawn): HTMLImageElement | null {
  return load(`/brand/v2/plant/${folder}/${id}-${finish}.webp`, rank);
}
/** The machine's outline filled with the floor colour. Laid over a machine it quietens it without letting the ones behind show through. */
const washes = new Map<string, HTMLCanvasElement>();
export function wash(img: HTMLImageElement | HTMLCanvasElement, colour: string, name = "src" in img ? img.src : ""): HTMLCanvasElement {
  const key = `${name}|${colour}`;
  const [w, h] = "src" in img ? [img.naturalWidth / 2, img.naturalHeight / 2] : [img.width, img.height];
  let c = washes.get(key);
  if (!c) {
    c = document.createElement("canvas");
    c.width = Math.round(w);
    c.height = Math.round(h);
    const g = c.getContext("2d")!;
    g.drawImage(img, 0, 0, c.width, c.height);
    g.globalCompositeOperation = "source-in";
    g.fillStyle = colour;
    g.fillRect(0, 0, c.width, c.height);
    washes.set(key, c);
  }
  return c;
}
/** Ask for every sprite early, so nothing pops in while the scene plays. The glow comes after the machines. */
export function preloadPlant(plant: Plant, finishes: readonly Finish[]) {
  for (const m of plant.machines) for (const f of finishes) sprite(plant.folder, m.id, f, f === "hot" ? RANK.extra : RANK.machine);
}

const since = new Map<string, number>();
/**
 * 0 until every machine of the plant can be drawn, sharp or small, then up to 1 in half a second. Carts, tags and lines
 * wait for it, so nothing points at an empty floor.
 */
export function arrived(plant: Plant, finish: "ink" | "dark") {
  const key = `${plant.folder}-${finish}`;
  let from = since.get(key);
  if (from === undefined) {
    if (!plant.machines.every((m) => smallOf(plant.folder, m.id, finish) || sprite(plant.folder, m.id, finish))) return 0;
    from = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? -Infinity : performance.now();
    since.set(key, from);
  }
  return smootherstep((performance.now() - from) / 500);
}

/** One machine on its own, centred on a point. Returns where its sensor sits. */
export function drawMachine(
  ctx: CanvasRenderingContext2D,
  folder: Plant["folder"],
  id: MachineId,
  o: { finish: "ink" | "dark"; cx: number; cy: number; scale: number; build?: number; hot?: number; seconds?: number; apart?: number },
) {
  const s = SPRITES[id];
  const at = { x: o.cx + (s.ox - s.w / 2) * o.scale, y: o.cy + (s.oy - s.h / 2) * o.scale };
  ctx.save();
  ctx.imageSmoothingQuality = "medium";
  standing(ctx, folder, id, at, o.scale, { finish: o.finish, build: clamp(o.build ?? 1), hot: o.hot ?? 0, alpha: 1, quiet: 0, seconds: o.seconds ?? 0, effort: 0, apart: o.apart });
  ctx.restore();
  return { x: at.x + s.sx * o.scale, y: at.y + s.sy * o.scale };
}
/** Size and origin of a finished sprite. */
export const spriteBox = (id: MachineId) => SPRITES[id];
export const sizeOf = (id: MachineId) => ({ w: SPRITES[id].w, h: SPRITES[id].h });

export type PlantDraw = {
  finish: "ink" | "dark";
  /** Height of the whole plant above its place, in floor units. */
  lift?: number;
  alpha?: number;
  floor?: number;
  /** The plant's own clock: carts, working machines. */
  seconds?: number;
  /** 0 nothing there, 1 finished. In between, the machine is being put together. */
  build?: (id: MachineId, i: number) => number;
  /** How far apart the parts of a machine hang while it is put together. 1 is the full spread. */
  apart?: number;
  /** Builds each machine in three calm layers instead of part by part. */
  layers?: boolean;
  hot?: (id: MachineId, i: number) => number;
  strength?: (id: MachineId, i: number) => number;
  /** How visible the carts are. */
  carts?: number;
  /** How far a change at one machine has reached along the aisle. */
  reach?: { from: MachineId; to: MachineId; reach: number; alpha: number };
  /** Something else that stands in the aisle. */
  inAisle?: () => void;
};

/** What a machine is quietened to: the colour of the ground behind it. */
const QUIET = { ink: "#F1F3F6", dark: "#11171D" } as const;

type Standing = { finish: "ink" | "dark"; build: number; hot: number; alpha: number; quiet: number; seconds: number; effort: number; apart?: number; layers?: boolean; onBlack?: boolean };
/** Machines whose turn to be built came before their parts had arrived. */
const unbuilt = new Set<string>();
/** A machine with its shadow, at the point where its origin falls on the canvas. */
function standing(ctx: CanvasRenderingContext2D, folder: Plant["folder"], id: MachineId, at: { x: number; y: number }, k: number, o: Standing) {
  const key = `${folder}-${id}-${o.finish}`;
  if (o.build <= 0) {
    unbuilt.delete(key);
    return;
  }
  const s = SPRITES[id];
  const shade = () => drawShadow(ctx, id, at, k, o.finish === "dark" || !!o.onBlack, o.alpha * (1 - o.quiet * 0.7) * clamp(o.build * 2.2));
  const parts = o.build < 1 && !unbuilt.has(key) && (o.layers ? preloadLayers : preloadAssembly)(folder, [id], o.finish === "dark");
  if (parts) {
    shade();
    if (o.layers) drawLayers(ctx, folder, id, at, k, o.build, o.finish, o.alpha);
    else drawBuild(ctx, folder, id, at, k, o.build, o.finish, o.alpha, o.apart);
    return;
  }
  const box = [at.x - s.ox * k, at.y - s.oy * k, s.w * k, s.h * k] as const;
  const sharp = sprite(folder, id, o.finish);
  const base = sharp ?? smallOf(folder, id, o.finish);
  if (!base) return;
  let alpha = o.alpha;
  if (o.build < 1) {
    // Its parts came too late, so it fades in whole, and stays whole until the scene starts again.
    unbuilt.add(key);
    alpha *= smootherstep(o.build * 2.5);
  }
  shade();
  const hot = clamp(o.hot);
  ctx.globalAlpha = alpha;
  if (sharp) drawWorking(ctx, folder, id, o.finish, sharp, box, o.seconds, o.effort);
  else ctx.drawImage(base, ...box);
  if (o.onBlack) {
    // Pure white glares on a black page.
    ctx.globalAlpha = alpha * 0.1;
    ctx.drawImage(wash(base, "#0B0E11", sharp?.src ?? key), ...box);
  }
  const over = hot > 0.004 ? sprite(folder, id, "hot", RANK.glow) : null;
  if (over) {
    ctx.globalAlpha = alpha * hot;
    drawWorking(ctx, folder, id, "hot", over, box, o.seconds, o.effort);
  }
  if (o.quiet > 0.004) {
    ctx.globalAlpha = alpha * o.quiet;
    ctx.drawImage(wash(base, QUIET[o.finish], sharp?.src ?? key), ...box);
  }
}

export function drawAnatomyPlant(ctx: CanvasRenderingContext2D, plant: Plant, v: AnatomyView, o: PlantDraw) {
  const z = o.lift ?? 0;
  const alpha = o.alpha ?? 1;
  if (alpha <= 0.004) return;
  const seconds = o.seconds ?? 0;
  // The machines come first; what serves them waits until they are there.
  const here = arrived(plant, o.finish);
  const carts = (o.carts ?? 0) * here;
  ctx.save();
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "medium";
  drawGround(ctx, plant, v, z ? "veil" : o.finish, z, alpha * (o.floor ?? 1));
  if (o.reach) drawReach(ctx, plant, v, { ...o.reach, z, alpha: o.reach.alpha * alpha * here });
  const row = (behind: boolean) =>
    plant.machines
      .map((m, i) => ({ m, i }))
      .filter(({ m }) => isBehind(plant, m) === behind)
      .sort((a, b) => a.m.x + a.m.y - b.m.x - b.m.y)
      .forEach(({ m, i }) =>
        standing(ctx, plant.folder, m.id, project([m.x, m.y, z], v), v.scale * (m.size ?? 1), {
          finish: o.finish,
          build: o.build ? clamp(o.build(m.id, i)) : 1,
          hot: o.hot?.(m.id, i) ?? 0,
          alpha: alpha * here,
          quiet: 1 - clamp(o.strength?.(m.id, i) ?? 1),
          seconds,
          apart: o.apart,
          layers: o.layers,
          // The lifted pale copy hangs over the dark plant.
          onBlack: z > 0 && o.finish === "ink",
          effort: carts > 0.5 ? serving(plant.loop, m.id, seconds) : 0,
        }),
      );
  row(true);
  ctx.globalAlpha = 1;
  o.inAisle?.();
  drawCarts(ctx, plant, v, { seconds, dark: o.finish === "dark", shade: o.finish === "dark" || z > 0, z, alpha: alpha * carts });
  row(false);
  ctx.restore();
}
