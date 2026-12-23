/**
 * Draws a plant from the anatomy machine figures in `design library, machines/anatomy`.
 * Every sprite was rendered from its build script with one camera (45 degrees, 30 degrees up) and one
 * scale, so machines can stand on the same floor. Sizes below are in sprite pixels at that scale.
 */
import { clamp, lerp } from "@/lib/motion/scroll-curve";
import { drawSolid } from "@/lib/plant/scene";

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
  /** Floor rectangle in floor units: x from, y from, x to, y to. */
  floor: readonly [number, number, number, number];
  machines: readonly Placed[];
  /** Where material travels, as floor points. */
  route: readonly (readonly [number, number])[];
};

/** A forge line that turns back on itself: billets in at the top, finished parts out at the left. */
export const FORGE: Plant = {
  folder: "home",
  floor: [-190, -220, 2090, 690],
  machines: [
    { id: "billet-in", x: 330, y: 0 },
    { id: "induction-heater", x: 800, y: 40 },
    { id: "forging-press", x: 1500, y: 0 },
    { id: "bogie-furnace", x: 1690, y: 500 },
    { id: "quench-tank", x: 1120, y: 490 },
    { id: "cmm", x: 630, y: 490 },
    { id: "dispatch", x: 120, y: 500 },
  ],
  route: [
    [330, 0],
    [1890, 0],
    [1890, 500],
    [40, 500],
  ],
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
  // Heat and water move in the pipes, so there is no lane on this floor.
  route: [],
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
  route: [
    [-70, 195],
    [1310, 195],
  ],
};

const UNIT = 1.6 * Math.sqrt(1.6);
const GX = Math.SQRT1_2 * UNIT;
const GY = Math.SQRT1_2 * 0.5 * UNIT;
const GZ = Math.cos(Math.PI / 6) * UNIT;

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

const cache = new Map<string, HTMLImageElement>();
export function sprite(folder: Plant["folder"], id: MachineId, finish: Finish): HTMLImageElement | null {
  const src = `/brand/v2/plant/${folder}/${id}-${finish}.webp`;
  let img = cache.get(src);
  if (!img) {
    img = new Image();
    img.decoding = "async";
    // A still canvas (reduced motion) repaints when its sprites arrive.
    img.onload = () => window.dispatchEvent(new Event("plant-sprite"));
    img.src = src;
    cache.set(src, img);
  }
  return img.complete && img.naturalWidth ? img : null;
}
/** The machine's outline filled with the floor colour. Laid over a machine it quietens it without letting the ones behind show through. */
const washes = new Map<string, HTMLCanvasElement>();
export function wash(img: HTMLImageElement, colour: string): HTMLCanvasElement {
  const key = `${img.src}|${colour}`;
  let c = washes.get(key);
  if (!c) {
    c = document.createElement("canvas");
    c.width = Math.round(img.naturalWidth / 2);
    c.height = Math.round(img.naturalHeight / 2);
    const g = c.getContext("2d")!;
    g.drawImage(img, 0, 0, c.width, c.height);
    g.globalCompositeOperation = "source-in";
    g.fillStyle = colour;
    g.fillRect(0, 0, c.width, c.height);
    washes.set(key, c);
  }
  return c;
}
/** Ask for every sprite early, so nothing pops in while the scene plays. */
export function preloadPlant(plant: Plant, finishes: readonly Finish[]) {
  for (const m of plant.machines) for (const f of finishes) sprite(plant.folder, m.id, f);
}

/** One machine on its own, centred on a point. Returns where its sensor sits. */
export function drawMachine(
  ctx: CanvasRenderingContext2D,
  folder: Plant["folder"],
  id: MachineId,
  o: { finish: "ink" | "dark"; cx: number; cy: number; scale: number; build?: number; hot?: number; alpha?: number },
) {
  const s = SPRITES[id];
  const w = s.w * o.scale;
  const h = s.h * o.scale;
  const left = o.cx - w / 2;
  const top = o.cy - h / 2;
  const up = clamp(o.build ?? 1);
  const alpha = o.alpha ?? 1;
  const base = sprite(folder, id, o.finish);
  ctx.save();
  ctx.imageSmoothingQuality = "high";
  if (base && up > 0) {
    if (up < 1) {
      ctx.globalAlpha = alpha * 0.18 * clamp(up * 5);
      ctx.drawImage(base, left, top, w, h);
      ctx.beginPath();
      ctx.rect(left, top + h * (1 - up), w, h * up + 1);
      ctx.clip();
    }
    ctx.globalAlpha = alpha;
    ctx.drawImage(base, left, top, w, h);
    const over = (o.hot ?? 0) > 0.004 ? sprite(folder, id, "hot") : null;
    if (over) {
      ctx.globalAlpha = alpha * clamp(o.hot ?? 0);
      ctx.drawImage(over, left, top, w, h);
    }
  }
  ctx.restore();
  return { x: left + (s.ox + s.sx) * o.scale, y: top + (s.oy + s.sy) * o.scale };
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
  /** 0 hidden, 1 standing: machines rise out of the floor. */
  build?: (id: MachineId, i: number) => number;
  hot?: (id: MachineId, i: number) => number;
  strength?: (id: MachineId, i: number) => number;
  /** Material on the route: position of the first piece and how visible it is. */
  flow?: number;
  parts?: number;
  /** Something that stands in the aisle at depth `y`: drawn after the machines behind it and before those in front. */
  aisle?: { y: number; draw: () => void };
};

const LOOK = {
  ink: { floor: "#F1F3F5", edge: "#C9CFD6", side: "#DDE1E6", grid: "rgba(11,14,17,0.055)", lane: "#FFFFFF", cold: "#7C8794" },
  dark: { floor: "#141A21", edge: "#46525F", side: "#0F1419", grid: "rgba(255,255,255,0.06)", lane: "#1D252E", cold: "#A9B4BF" },
} as const;

function polygon(ctx: CanvasRenderingContext2D, pts: readonly { x: number; y: number }[]) {
  ctx.beginPath();
  pts.forEach((p, i) => (i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)));
  ctx.closePath();
}

function along(route: Plant["route"], t: number): [number, number] {
  const len = route.slice(1).map((p, i) => Math.hypot(p[0] - route[i][0], p[1] - route[i][1]));
  let d = clamp(t) * len.reduce((a, b) => a + b, 0);
  for (let i = 0; i < len.length; i += 1) {
    if (d <= len[i] || i === len.length - 1) {
      const k = clamp(d / len[i]);
      return [lerp(route[i][0], route[i + 1][0], k), lerp(route[i][1], route[i + 1][1], k)];
    }
    d -= len[i];
  }
  return [...route[0]] as [number, number];
}

function drawFloor(ctx: CanvasRenderingContext2D, plant: Plant, v: AnatomyView, o: PlantDraw, z: number) {
  const c = LOOK[o.finish];
  const [x0, y0, x1, y1] = plant.floor;
  const at = (x: number, y: number, h = 0) => project([x, y, z + h], v);
  ctx.lineWidth = 1;
  ctx.fillStyle = c.side;
  polygon(ctx, [at(x0, y1), at(x1, y1), at(x1, y0), at(x1, y0, -22), at(x1, y1, -22), at(x0, y1, -22)]);
  ctx.fill();
  ctx.fillStyle = c.floor;
  ctx.strokeStyle = c.edge;
  polygon(ctx, [at(x0, y0), at(x1, y0), at(x1, y1), at(x0, y1)]);
  ctx.fill();
  ctx.stroke();
  ctx.strokeStyle = c.grid;
  ctx.beginPath();
  const bay = 155;
  for (let x = x0 + bay; x < x1; x += bay) {
    const a = at(x, y0);
    const b = at(x, y1);
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(b.x, b.y);
  }
  for (let y = y0 + bay; y < y1; y += bay) {
    const a = at(x0, y);
    const b = at(x1, y);
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(b.x, b.y);
  }
  ctx.stroke();
  // The transfer lane between machines.
  ctx.lineJoin = "round";
  for (const [width, colour] of [[62, c.edge], [58, c.lane]] as const) {
    ctx.beginPath();
    plant.route.forEach(([x, y], i) => {
      const p = at(x, y);
      if (i) ctx.lineTo(p.x, p.y);
      else ctx.moveTo(p.x, p.y);
    });
    ctx.lineWidth = width * v.scale * 1.7;
    ctx.strokeStyle = colour;
    ctx.stroke();
  }
}

function drawParts(ctx: CanvasRenderingContext2D, plant: Plant, v: AnatomyView, o: PlantDraw, z: number) {
  const seen = o.parts ?? 0;
  if (seen <= 0) return;
  const count = 16;
  const pieces: { x: number; y: number; heat: number; alpha: number; across: boolean }[] = [];
  for (let i = 0; i < count; i += 1) {
    const t = (((o.flow ?? 0) + i / count) % 1 + 1) % 1;
    const [x, y] = along(plant.route, t);
    // Hot from the heater to the quench, grey before and after.
    const heat = plant.folder === "home" ? clamp((t - 0.2) / 0.04) * (1 - clamp((t - 0.72) / 0.05)) : 0;
    const [nx, ny] = along(plant.route, Math.min(1, t + 0.002));
    pieces.push({ x, y, heat, alpha: Math.min(1, t * 24, (1 - t) * 24), across: Math.abs(ny - y) > Math.abs(nx - x) });
  }
  pieces.sort((a, b) => a.x + a.y - b.x - b.y);
  for (const q of pieces) {
    const [w, d] = q.across ? [20, 44] : [44, 20];
    drawSolid(ctx, v, { x: q.x - w / 2, y: q.y - d / 2, z: z + 1, w, d, h: 18 }, { tone: o.finish === "dark" ? "dark" : "steel", heat: q.heat, alpha: (o.alpha ?? 1) * seen * q.alpha, detail: false });
  }
}

export function drawAnatomyPlant(ctx: CanvasRenderingContext2D, plant: Plant, v: AnatomyView, o: PlantDraw) {
  const z = o.lift ?? 0;
  const alpha = o.alpha ?? 1;
  if (alpha <= 0.004) return;
  ctx.save();
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  const floor = o.floor ?? 1;
  if (floor > 0) {
    ctx.globalAlpha = alpha * floor;
    drawFloor(ctx, plant, v, o, z);
    drawParts(ctx, plant, v, o, z);
  }
  const depth = o.aisle?.y ?? Infinity;
  const row = (m: Placed) => (m.y > depth ? 1 : 0);
  let aisleDone = !o.aisle;
  plant.machines
    .map((m, i) => ({ m, i }))
    .sort((a, b) => row(a.m) - row(b.m) || a.m.x + a.m.y - b.m.x - b.m.y)
    .forEach(({ m, i }) => {
      if (!aisleDone && row(m)) {
        aisleDone = true;
        ctx.globalAlpha = 1;
        o.aisle?.draw();
      }
      const s = SPRITES[m.id];
      const base = sprite(plant.folder, m.id, o.finish);
      if (!base) return;
      const k = v.scale * (m.size ?? 1);
      const at = project([m.x, m.y, z], v);
      const left = at.x - s.ox * k;
      const top = at.y - s.oy * k;
      const w = s.w * k;
      const h = s.h * k;
      const up = o.build ? clamp(o.build(m.id, i)) : 1;
      const strong = alpha;
      const quiet = 1 - clamp(o.strength?.(m.id, i) ?? 1);
      if (up <= 0) return;
      const edge = top + h * (1 - up);
      if (up < 1) {
        // A faint outline arrives first, then the solid machine rises through it.
        ctx.globalAlpha = strong * 0.2 * clamp(up * 5);
        ctx.drawImage(base, left, top, w, h);
        ctx.save();
        ctx.beginPath();
        ctx.rect(left, edge, w, h * up + 1);
        ctx.clip();
      }
      ctx.globalAlpha = strong;
      ctx.drawImage(base, left, top, w, h);
      const hot = clamp(o.hot?.(m.id, i) ?? 0);
      const over = hot > 0.004 ? sprite(plant.folder, m.id, "hot") : null;
      if (over) {
        ctx.globalAlpha = strong * hot;
        ctx.drawImage(over, left, top, w, h);
      }
      if (quiet > 0.004) {
        ctx.globalAlpha = strong * quiet;
        ctx.drawImage(wash(base, LOOK[o.finish].floor), left, top, w, h);
      }
      if (up < 1) {
        ctx.restore();
        ctx.globalAlpha = alpha * Math.min(1, up * 8, (1 - up) * 8);
        ctx.strokeStyle = "#F75440";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(left + w * 0.12, edge);
        ctx.lineTo(left + w * 0.88, edge);
        ctx.stroke();
      }
    });
  ctx.restore();
}
