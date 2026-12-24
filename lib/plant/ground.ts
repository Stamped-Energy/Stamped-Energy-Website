/**
 * What the machines stand on: a floor with no edge, their shadows, and the carts that carry work between them.
 * Everything here is worked out in floor units, so it sits on the same grid as the machines.
 */
import { clamp, lerp, smootherstep } from "@/lib/motion/scroll-curve";
import { project, type AnatomyView, type MachineId, type Placed, type Plant } from "@/lib/plant/anatomy";

export type Ground = "ink" | "dark" | "veil";
type Rect = readonly [x0: number, y0: number, x1: number, y1: number];

/** The base each machine stands on, around its own origin, and how tall it is. Taken from the figures' build scripts. */
const BASES: Record<MachineId, { on: readonly Rect[]; tall: number }> = {
  "billet-in": { on: [[-125, -92, 203, 120]], tall: 90 },
  "induction-heater": { on: [[-196, -98, -96, 84], [-96, -100, 410, 50], [8, -190, 344, -100]], tall: 150 },
  "forging-press": { on: [[-178, -144, 296, 12], [-178, 12, 166, 170]], tall: 400 },
  "bogie-furnace": { on: [[-214, -116, 286, 96]], tall: 190 },
  "quench-tank": { on: [[-164, -104, 272, 144]], tall: 170 },
  cmm: { on: [[-232, -134, 194, 134]], tall: 230 },
  dispatch: { on: [[-200, -122, 226, 94]], tall: 150 },
  "rotary-kiln": { on: [[-76, -84, 500, 114]], tall: 200 },
  "steam-boiler": { on: [[-198, -78, 222, 154]], tall: 220 },
  "cooling-tower": { on: [[-96, -70, 96, 70]], tall: 240 },
  "heat-exchanger": { on: [[-200, -44, 240, 116]], tall: 130 },
  "pump-skid": { on: [[-176, -62, 244, 62]], tall: 110 },
  "injection-moulding": { on: [[-300, -60, 284, 60], [296, -26, 362, 26]], tall: 190 },
  conveyor: { on: [[-182, -46, 182, 46]], tall: 90 },
  "air-compressor": { on: [[-62, -14, 408, 114]], tall: 170 },
  "cnc-lathe": { on: [[-158, -100, 156, 96]], tall: 200 },
};

const FLOORS = {
  ink: { tint: "222,227,233", deep: 0.8, dot: "71,85,105", dots: 0.42 },
  dark: { tint: "36,46,57", deep: 0.95, dot: "169,180,191", dots: 0.3 },
  // Under the lifted copy: dark enough to part it from the plant below, with nothing at the rim.
  veil: { tint: "11,14,17", deep: 0.9, dot: "255,255,255", dots: 0.5 },
} as const;
const STEP = 44;
const LEVELS = 6;

/** The dots of one floor, sorted by how far they have faded. */
const patterns = new Map<Plant, Path2D[]>();
function dotsOf(plant: Plant) {
  let levels = patterns.get(plant);
  if (!levels) {
    levels = Array.from({ length: LEVELS }, () => new Path2D());
    const [x0, y0, x1, y1] = plant.floor;
    const [mx, my, rx, ry] = [(x0 + x1) / 2, (y0 + y1) / 2, (x1 - x0) / 2 + 260, (y1 - y0) / 2 + 260];
    for (let i = -Math.ceil(rx / STEP); i * STEP <= rx; i += 1)
      for (let j = -Math.ceil(ry / STEP); j * STEP <= ry; j += 1) {
        const [x, y] = [i * STEP, j * STEP];
        // A rounded field, so the fade follows the plant and not a circle.
        const far = ((x / rx) ** 4 + (y / ry) ** 4) ** 0.25;
        const level = Math.ceil((1 - smootherstep((far - 0.5) / 0.5)) * LEVELS) - 1;
        if (level < 0) continue;
        levels[level].moveTo(mx + x + 2.1, my + y);
        levels[level].arc(mx + x, my + y, 2.1, 0, Math.PI * 2);
      }
    patterns.set(plant, levels);
  }
  return levels;
}

/** Draw in floor units from here on. */
function layFlat(ctx: CanvasRenderingContext2D, v: AnatomyView, z: number) {
  const [o, a, b] = [project([0, 0, z], v), project([1, 0, z], v), project([0, 1, z], v)];
  ctx.transform(a.x - o.x, a.y - o.y, b.x - o.x, b.y - o.y, o.x, o.y);
}

export function drawGround(ctx: CanvasRenderingContext2D, plant: Plant, v: AnatomyView, look: Ground, z = 0, alpha = 1) {
  if (alpha <= 0.004) return;
  const c = FLOORS[look];
  const [x0, y0, x1, y1] = plant.floor;
  ctx.save();
  layFlat(ctx, v, z);
  ctx.save();
  ctx.translate((x0 + x1) / 2, (y0 + y1) / 2);
  ctx.scale((x1 - x0) / 2 + 380, (y1 - y0) / 2 + 380);
  const fade = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
  for (const [at, k] of [[0, 1], [0.35, 0.92], [0.6, 0.6], [0.8, 0.22], [1, 0]] as const) fade.addColorStop(at, `rgba(${c.tint},${(c.deep * k).toFixed(3)})`);
  ctx.globalAlpha = alpha;
  ctx.fillStyle = fade;
  ctx.fillRect(-1, -1, 2, 2);
  ctx.restore();
  ctx.fillStyle = `rgb(${c.dot})`;
  dotsOf(plant).forEach((path, i) => {
    ctx.globalAlpha = alpha * c.dots * ((i + 1) / LEVELS);
    ctx.fill(path);
  });
  ctx.restore();
}

/** Shadows are painted once per machine, small, and then stretched: a tight one at the base and a long one away from the light. */
const SMALL = 0.25;
const SPREAD = 60;
const shadows = new Map<string, { img: HTMLCanvasElement; ox: number; oy: number }>();
function shadowOf(id: MachineId, dark: boolean) {
  const key = `${id}${dark}`;
  let s = shadows.get(key);
  if (!s) {
    const { on, tall } = BASES[id];
    const flat: AnatomyView = { scale: SMALL, cx: 0, cy: 0, focus: [0, 0, 0] };
    const cast = Math.min(120, tall * 0.42);
    const corners = (r: Rect, more: number) => [[r[0], r[1]], [r[2] + more, r[1]], [r[2] + more, r[3]], [r[0], r[3]]].map(([x, y]) => project([x, y, 0], flat));
    const all = on.flatMap((r) => corners(r, cast));
    const [left, top] = [Math.min(...all.map((p) => p.x)) - SPREAD, Math.min(...all.map((p) => p.y)) - SPREAD];
    const img = document.createElement("canvas");
    img.width = Math.ceil(Math.max(...all.map((p) => p.x)) + SPREAD - left);
    img.height = Math.ceil(Math.max(...all.map((p) => p.y)) + SPREAD - top);
    const g = img.getContext("2d")!;
    // The shape is drawn off the canvas, so only its blurred shadow lands here.
    g.shadowOffsetX = 5000;
    for (const [more, blur, strength] of [[cast, 16, dark ? 0.7 : 0.26], [6, 4, dark ? 0.6 : 0.26]] as const) {
      g.shadowBlur = blur;
      g.shadowColor = dark ? `rgba(0,0,0,${strength})` : `rgba(30,41,59,${strength})`;
      g.beginPath();
      for (const r of on) corners(r, more).forEach((p, i) => (i ? g.lineTo(p.x - left - 4998, p.y - top + 3) : g.moveTo(p.x - left - 4998, p.y - top + 3)));
      g.fill();
    }
    s = { img, ox: left, oy: top };
    shadows.set(key, s);
  }
  return s;
}
/** `at` is where the machine's origin falls on the canvas, `k` its CSS pixels per sprite pixel. */
export function drawShadow(ctx: CanvasRenderingContext2D, id: MachineId, at: { x: number; y: number }, k: number, dark: boolean, alpha: number) {
  if (alpha <= 0.004) return;
  const { img, ox, oy } = shadowOf(id, dark);
  const q = k / SMALL;
  ctx.globalAlpha = alpha;
  ctx.drawImage(img, at.x + ox * q, at.y + oy * q, img.width * q, img.height * q);
}

/** A loop in the open aisle: out along the back row, round, and home along the front row. */
export type Loop = {
  back: number;
  front: number;
  from: number;
  to: number;
  carts: number;
  /** Where a cart waits, in the order it gets there, and what the work is like when it leaves. */
  stops: readonly { at: MachineId; x: number; row: "back" | "front"; load: number; heat: number; formed: number }[];
};
/** Seconds from one stop to the next, and the share of it spent waiting. */
const BEAT = 3.6;
const WAIT = 0.46;

const lengthOf = (l: Loop) => {
  const r = (l.front - l.back) / 2;
  return { r, run: l.to - l.from, turn: Math.PI * r, all: 2 * (l.to - l.from) + 2 * Math.PI * r };
};
/** Distance along the loop to a point on it: position and heading. */
function placeOn(l: Loop, distance: number) {
  const { r, run, turn, all } = lengthOf(l);
  let d = ((distance % all) + all) % all;
  const mid = (l.back + l.front) / 2;
  if (d < run) return { x: l.from + d, y: l.back, turn: 0 };
  d -= run;
  if (d < turn) return { x: l.to + Math.sin(d / r) * r, y: mid - Math.cos(d / r) * r, turn: d / r };
  d -= turn;
  if (d < run) return { x: l.to - d, y: l.front, turn: Math.PI };
  d -= run;
  return { x: l.from - Math.sin(d / r) * r, y: mid + Math.cos(d / r) * r, turn: Math.PI + d / r };
}
const stopAt = (l: Loop, i: number) => {
  const n = l.stops.length;
  const { x, row } = l.stops[((i % n) + n) % n];
  const { run, turn, all } = lengthOf(l);
  return Math.floor(i / n) * all + (row === "back" ? x - l.from : run + turn + (l.to - x));
};

type Cart = { x: number; y: number; turn: number; stop: number; wait: number; load: number; heat: number; formed: number };
/** Every cart at a moment. `wait` runs 0 to 1 while it stands at `stop`, and is 1 on the move. */
export function cartsAt(l: Loop, seconds: number): Cart[] {
  const n = l.stops.length;
  return Array.from({ length: l.carts }, (_, c) => {
    // One cart sets off a moment after another, so they never move as a block.
    const t = seconds / BEAT + Math.floor((c * n) / l.carts) - c * 0.07;
    const i = Math.floor(t);
    const f = t - i;
    const wait = clamp(f / WAIT);
    const place = placeOn(l, lerp(stopAt(l, i), stopAt(l, i + 1), smootherstep((f - WAIT) / (1 - WAIT))));
    const [was, now] = [l.stops[(((i - 1) % n) + n) % n], l.stops[((i % n) + n) % n]];
    const k = smootherstep((wait - 0.25) / 0.5);
    return { ...place, stop: ((i % n) + n) % n, wait, load: lerp(was.load, now.load, k), heat: lerp(was.heat, now.heat, k), formed: lerp(was.formed, now.formed, k) };
  });
}
/** How strongly a machine is at work on what a cart has brought: 0 to 1 and back while it waits. `lead` counts the first cart only. */
export function serving(l: Loop | undefined, id: MachineId, seconds: number, lead = false) {
  if (!l) return 0;
  return cartsAt(l, seconds)
    .slice(0, lead ? 1 : undefined)
    .reduce((most, c) => (l.stops[c.stop].at === id ? Math.max(most, Math.sin(Math.PI * c.wait)) : most), 0);
}

const TONES = {
  ink: { top: "#FFFFFF", left: "#E8ECF0", right: "#BCC5CF", edge: "#7C8794", work: ["#C6CED6", "#A9B3BE", "#87929E"] },
  dark: { top: "#35414D", left: "#28323C", right: "#1A2129", edge: "#66737F", work: ["#75828F", "#5A6672", "#434D57"] },
  hot: ["#FF8A72", "#F75440", "#D23E2C"],
} as const;
const mix = (a: string, b: string, t: number) => {
  const n = (s: string, i: number) => parseInt(s.slice(i, i + 2), 16);
  return `rgb(${[1, 3, 5].map((i) => Math.round(lerp(n(a, i), n(b, i), t))).join(",")})`;
};

/** An upright block at any heading. Faces turned away from the camera are left out. */
function block(
  ctx: CanvasRenderingContext2D,
  v: AnatomyView,
  b: { x: number; y: number; z: number; w: number; d: number; h: number; turn: number; dx?: number; dy?: number },
  c: { top: string; left: string; right: string; edge: string },
) {
  const [cos, sin] = [Math.cos(b.turn), Math.sin(b.turn)];
  const at = (px: number, py: number, z: number) => {
    const [qx, qy] = [px + (b.dx ?? 0), py + (b.dy ?? 0)];
    return project([b.x + qx * cos - qy * sin, b.y + qx * sin + qy * cos, z], v);
  };
  const [w, d] = [b.w / 2, b.d / 2];
  const ring = [[-w, -d], [w, -d], [w, d], [-w, d]];
  const fill = (pts: { x: number; y: number }[], colour: string) => {
    ctx.beginPath();
    pts.forEach((p, i) => (i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)));
    ctx.closePath();
    ctx.fillStyle = colour;
    ctx.fill();
    ctx.stroke();
  };
  ctx.strokeStyle = c.edge;
  ring.forEach(([ax, ay], i) => {
    const [bx, by] = ring[(i + 1) % 4];
    const [nx, ny] = [(ax + bx) / 2 / w, (ay + by) / 2 / d];
    const [fx, fy] = [nx * cos - ny * sin, nx * sin + ny * cos];
    if (fx + fy <= 0.02) return;
    // The +y side faces the light, the +x side is in shade.
    fill([at(ax, ay, b.z), at(bx, by, b.z), at(bx, by, b.z + b.h), at(ax, ay, b.z + b.h)], mix(c.left, c.right, clamp((fx - fy + 1) / 2)));
  });
  fill(ring.map(([x, y]) => at(x, y, b.z + b.h)), c.top);
}

export function drawCarts(ctx: CanvasRenderingContext2D, plant: Plant, v: AnatomyView, o: { seconds: number; dark: boolean; shade: boolean; z?: number; alpha: number }) {
  if (!plant.loop || o.alpha <= 0.004) return;
  const z = o.z ?? 0;
  const c = TONES[o.dark ? "dark" : "ink"];
  ctx.save();
  ctx.lineJoin = "round";
  ctx.lineWidth = Math.min(1.1, Math.max(0.6, v.scale * 1.4));
  for (const cart of cartsAt(plant.loop, o.seconds).sort((a, b) => a.x + a.y - b.x - b.y)) {
    const { x, y, turn } = cart;
    ctx.save();
    layFlat(ctx, v, z);
    ctx.translate(x + 7, y);
    ctx.rotate(turn);
    // Three soft steps read as a blurred shadow at this size.
    ctx.fillStyle = o.shade ? "rgb(0,0,0)" : "rgb(30,41,59)";
    for (const grow of [12, 6, 1]) {
      ctx.globalAlpha = o.alpha * (o.shade ? 0.2 : 0.075);
      ctx.beginPath();
      ctx.roundRect(-46 - grow, -28 - grow, 92 + grow * 2, 56 + grow * 2, 6 + grow);
      ctx.fill();
    }
    ctx.restore();
    ctx.globalAlpha = o.alpha;
    block(ctx, v, { x, y, z: z + 3, w: 80, d: 44, h: 7, turn }, { ...c, top: c.right, left: c.right });
    block(ctx, v, { x, y, z: z + 10, w: 92, d: 56, h: 11, turn }, c);
    if (cart.load <= 0.01) continue;
    const [top, left, right] = c.work.map((q, i) => mix(q, TONES.hot[i], cart.heat));
    ctx.globalAlpha = o.alpha * clamp(cart.load * 2);
    // Three billets across the bed. The press leaves each one shorter and wider. The furthest is drawn first.
    const [cos, sin] = [Math.cos(turn), Math.sin(turn)];
    [-27, 0, 27]
      .sort((a, b) => a * (cos + sin) - b * (cos + sin))
      .forEach((dx) =>
        block(
          ctx,
          v,
          { x, y, z: z + 21 + (1 - cart.load) * 20, w: lerp(17, 22, cart.formed), d: lerp(42, 30, cart.formed), h: lerp(18, 11, cart.formed), turn, dx },
          { top, left, right, edge: mix(c.edge, "#B8321F", cart.heat) },
        ),
      );
  }
  ctx.restore();
}

/** A line along the aisle from one stop to another: how far a change reaches down the line. */
export function drawReach(ctx: CanvasRenderingContext2D, plant: Plant, v: AnatomyView, o: { from: MachineId; to: MachineId; reach: number; z?: number; alpha: number }) {
  const l = plant.loop;
  if (!l || o.alpha <= 0.004 || o.reach <= 0) return;
  const [a, b] = [o.from, o.to].map((id) => stopAt(l, l.stops.findIndex((s) => s.at === id)));
  const end = lerp(a, b, clamp(o.reach));
  const point = (d: number) => {
    const q = placeOn(l, d);
    return project([q.x, q.y, o.z ?? 0], v);
  };
  ctx.save();
  ctx.globalAlpha = o.alpha;
  ctx.strokeStyle = ctx.fillStyle = "#F75440";
  ctx.lineWidth = 2.5;
  ctx.lineJoin = ctx.lineCap = "round";
  ctx.beginPath();
  for (let d = a; d < end; d += 14) {
    const q = point(d);
    if (d === a) ctx.moveTo(q.x, q.y);
    else ctx.lineTo(q.x, q.y);
  }
  const tip = point(end);
  ctx.lineTo(tip.x, tip.y);
  ctx.stroke();
  for (const [q, r] of [[point(a), 7], [tip, 9]] as const) {
    ctx.beginPath();
    ctx.ellipse(q.x, q.y, r * Math.SQRT2 * 0.75, r * Math.SQRT1_2 * 0.75, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export const isBehind = (plant: Plant, m: Placed) => m.y < (plant.aisle ?? Infinity);
