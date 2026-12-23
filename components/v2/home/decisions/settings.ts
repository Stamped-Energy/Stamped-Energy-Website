import { clamp, lerp } from "@/lib/motion/scroll-curve";

import { brush, HOT, hot, INK, ink, MUTED, step, type Draw } from "./brush";

/**
 * A process setting: a contour map of good parts over furnace heat and pace. Closer to the summit is better.
 * A crosshair tries each setting. The orange contour joins every setting as good as the one under the crosshair,
 * so it slides off the hill when a trial gets worse and closes in on the summit when it gets better.
 */
type Spot = readonly [heat: number, pace: number];
const TODAY: Spot = [0.33, 0.3];
const FASTER: Spot = [0.33, 0.68];
const LIMITS = { x0: 0.24, x1: 0.72, y0: 0.16, y1: 0.86 } as const;

const hill = (x: number, y: number, cx: number, cy: number, sx: number, sy: number, turn: number) => {
  const [dx, dy] = [x - cx, y - cy];
  const [u, v] = [dx * Math.cos(turn) + dy * Math.sin(turn), dy * Math.cos(turn) - dx * Math.sin(turn)];
  return Math.exp(-((u / sx) ** 2 + (v / sy) ** 2));
};
const land = (x: number, y: number) =>
  hill(x, y, 0.6, 0.68, 0.34, 0.2, 0.62) + 0.52 * hill(x, y, 0.34, 0.24, 0.24, 0.2, 0.3) - 0.3 * hill(x, y, 0.12, 0.84, 0.3, 0.26, 0) + 0.2 * hill(x, y, 0.95, 0.2, 0.22, 0.26, 0) + 0.018 * Math.sin(x * 19 + y * 7) * Math.sin(y * 17 - x * 5);

const LEVELS = 26;
const [NX, NY] = [150, 64];
let grid: number[][] | null = null;
const heights = () => (grid ??= Array.from({ length: NY + 1 }, (_, j) => Array.from({ length: NX + 1 }, (_, i) => land(i / NX, j / NY))));

/** Marching squares in unit space: loose segments of one height. */
function trace(v: number) {
  const g = heights();
  const pts: number[] = [];
  for (let j = 0; j < NY; j += 1)
    for (let i = 0; i < NX; i += 1) {
      const z = [g[j][i], g[j][i + 1], g[j + 1][i + 1], g[j + 1][i]];
      const over = (z[0] > v ? 1 : 0) + (z[1] > v ? 1 : 0) + (z[2] > v ? 1 : 0) + (z[3] > v ? 1 : 0);
      if (over === 0 || over === 4) continue;
      const c = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]];
      const cut: number[][] = [];
      for (let e = 0; e < 4; e += 1) {
        const n = (e + 1) % 4;
        if (z[e] > v === z[n] > v) continue;
        const t = (v - z[e]) / (z[n] - z[e]);
        cut.push([lerp(c[e][0], c[n][0], t) / NX, lerp(c[e][1], c[n][1], t) / NY]);
      }
      for (let e = 0; e + 1 < cut.length; e += 2) pts.push(...cut[e], ...cut[e + 1]);
    }
  return pts;
}
type Line = { level: number; pts: number[] };
let map: Line[] | null = null;
const contours = () => (map ??= Array.from({ length: LEVELS }, (_, n) => ({ level: n / (LEVELS - 1), pts: trace(-0.22 + (n / (LEVELS - 1)) * 1.24) })));

/** The way up from the failed trial, found by following the slope, in even steps. */
let climb: Spot[] | null = null;
function route() {
  if (climb) return climb;
  const raw: Spot[] = [FASTER];
  let [x, y] = FASTER;
  for (let i = 0; i < 400; i += 1) {
    const e = 0.004;
    const gx = land(x + e, y) - land(x - e, y);
    const gy = land(x, y + e) - land(x, y - e);
    const size = Math.hypot(gx, gy);
    if (size < 0.0004) break;
    const pace = 0.003 * Math.min(1, size / 0.006);
    [x, y] = [x + (gx / size) * pace, y + (gy / size) * pace];
    raw.push([x, y]);
  }
  const far = [0];
  for (let i = 1; i < raw.length; i += 1) far.push(far[i - 1] + Math.hypot(raw[i][0] - raw[i - 1][0], raw[i][1] - raw[i - 1][1]));
  let j = 0;
  climb = Array.from({ length: 81 }, (_, n) => {
    const d = (n / 80) * far[far.length - 1];
    while (j < far.length - 2 && far[j + 1] < d) j += 1;
    const k = clamp((d - far[j]) / (far[j + 1] - far[j] || 1));
    return [lerp(raw[j][0], raw[j + 1][0], k), lerp(raw[j][1], raw[j + 1][1], k)] as const;
  });
  return climb;
}
const along = (path: readonly Spot[], k: number): Spot => {
  const v = clamp(k) * (path.length - 1);
  const i = Math.min(path.length - 2, Math.floor(v));
  return [lerp(path[i][0], path[i + 1][0], v - i), lerp(path[i][1], path[i + 1][1], v - i)];
};

/** The map at the current size, as drawn paper. */
let prints: { key: string; faint?: HTMLCanvasElement; strong?: HTMLCanvasElement } | null = null;

export const drawSettings: Draw = (ctx, w, h, f, font) => {
  const wide = w >= 720;
  const { type, rule, chip } = brush(ctx, font);
  const size = wide ? 14 : 11;
  const foot = wide ? 38 : 28;
  const H = h - foot;
  const at = ([x, y]: Spot) => ({ x: x * w, y: (1 - y) * H });
  const from = at(TODAY);

  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, w, H);
  ctx.clip();
  // The map is surveyed outwards from today's setting.
  ctx.beginPath();
  ctx.arc(from.x, from.y, Math.max(1, step(f, -0.08, 0.2) * w * 0.86), 0, Math.PI * 2);
  ctx.clip();
  const [a, b] = [at([LIMITS.x0, LIMITS.y1]), at([LIMITS.x1, LIMITS.y0])];
  const strokes = (ctx: CanvasRenderingContext2D, strong: boolean) => {
    for (const { level, pts } of contours()) {
      ctx.beginPath();
      for (let i = 0; i < pts.length; i += 4) {
        ctx.moveTo(pts[i] * w, (1 - pts[i + 1]) * H);
        ctx.lineTo(pts[i + 2] * w, (1 - pts[i + 3]) * H);
      }
      const main = Math.round(level * (LEVELS - 1)) % 5 === 0;
      ctx.strokeStyle = strong ? ink(lerp(0.3, 0.95, level)) : ink(0.16);
      ctx.lineWidth = main ? 1.7 : 0.9;
      ctx.stroke();
    }
  };
  // The hill never changes, so each version of the map is drawn once and then copied.
  const paint = (strong: boolean) => {
    if (typeof document === "undefined") return strokes(ctx, strong);
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const key = `${w}x${H}@${dpr}`;
    if (prints?.key !== key) prints = { key };
    const slot = strong ? "strong" : "faint";
    const sheet = (prints[slot] ??= (() => {
      const c = document.createElement("canvas");
      c.width = Math.ceil(w * dpr);
      c.height = Math.ceil(H * dpr);
      const own = c.getContext("2d");
      if (own) {
        own.scale(dpr, dpr);
        strokes(own, strong);
      }
      return c;
    })());
    ctx.drawImage(sheet, 0, 0, sheet.width / dpr, sheet.height / dpr);
  };
  paint(false);
  ctx.save();
  ctx.beginPath();
  ctx.rect(a.x, a.y, b.x - a.x, b.y - a.y);
  ctx.fillStyle = "#F6F6F7";
  ctx.fill();
  ctx.clip();
  paint(true);
  ctx.restore();
  ctx.restore();

  const seen = step(f, 0.06, 0.16);
  const go = step(f, 0.3, 0.46);
  const on = step(f, 0.55, 0.76);
  const path = route();
  const top = path[path.length - 1];
  const spot: Spot = on > 0 ? along(path, on) : [TODAY[0], lerp(TODAY[1], FASTER[1], go)];
  const now = at(spot);
  const found = step(f, 0.74, 0.82);

  // Every setting as good as the one being tried.
  const peak = land(top[0], top[1]);
  const ring = trace(Math.min(land(spot[0], spot[1]), peak * 0.93));
  const band = (colour: string, width: number) => {
    ctx.beginPath();
    for (let i = 0; i < ring.length; i += 4) {
      ctx.moveTo(ring[i] * w, (1 - ring[i + 1]) * H);
      ctx.lineTo(ring[i + 2] * w, (1 - ring[i + 3]) * H);
    }
    ctx.strokeStyle = colour;
    ctx.lineWidth = width;
    ctx.stroke();
  };
  ctx.save();
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.rect(0, 0, w, H);
  ctx.clip();
  band(hot(0.28 * seen), wide ? 1.6 : 1.2);
  ctx.beginPath();
  ctx.rect(a.x, a.y, b.x - a.x, b.y - a.y);
  ctx.clip();
  if (found > 0) {
    // At the summit the contour is one closed loop, so its points can be put in order and filled.
    const loop: { x: number; y: number; turn: number }[] = [];
    const c = at(top);
    for (let i = 0; i < ring.length; i += 2) {
      const q = at([ring[i], ring[i + 1]]);
      loop.push({ ...q, turn: Math.atan2(q.y - c.y, q.x - c.x) });
    }
    loop.sort((m, n) => m.turn - n.turn);
    ctx.beginPath();
    loop.forEach((q, i) => (i ? ctx.lineTo(q.x, q.y) : ctx.moveTo(q.x, q.y)));
    ctx.closePath();
    ctx.fillStyle = hot(0.16 * found);
    ctx.fill();
  }
  band(`rgba(246,246,247,${seen.toFixed(3)})`, wide ? 6 : 4.5);
  band(hot(seen), wide ? 2.4 : 1.8);
  ctx.restore();

  ctx.save();
  ctx.globalAlpha = seen;
  // Corner marks hold the limits, so the frame never boxes in the map.
  const arm = wide ? 26 : 14;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  for (const [x, y, sx, sy] of [[a.x, a.y, 1, 1], [b.x, a.y, -1, 1], [b.x, b.y, -1, -1], [a.x, b.y, 1, -1]] as const) {
    ctx.beginPath();
    ctx.moveTo(x + arm * sx, y);
    ctx.lineTo(x, y);
    ctx.lineTo(x, y + arm * sy);
    ctx.stroke();
  }
  ctx.restore();
  chip("Limits your team set", lerp(a.x, b.x, wide ? 0.68 : 0.6), b.y, wide ? 14 : 11, INK, "#FFFFFF", seen);

  // Two rulers: heat along the foot, pace up the side. Each carries a bar from today's value to the one being tried.
  const start = at(TODAY);
  rule(0, H, w, H, ink(0.5));
  for (let i = 0; i <= 40; i += 1) rule((i / 40) * (w - 1) + 0.5, H, (i / 40) * (w - 1) + 0.5, H + (i % 5 ? 5 : 10), ink(0.5));
  ctx.fillStyle = "#FFFFFF";
  ctx.fillRect(0, 0, wide ? 15 : 10, H);
  rule(0.5, 0, 0.5, H, ink(0.5));
  for (let i = 0; i <= 20; i += 1) rule(0, (i / 20) * H, i % 5 ? 5 : 10, (i / 20) * H, ink(0.5));
  ctx.save();
  ctx.globalAlpha = seen;
  ctx.fillStyle = HOT;
  ctx.fillRect(0, now.y, 4, start.y - now.y);
  ctx.fillRect(start.x, H - 2, now.x - start.x, 4);
  const pointer = (x: number, y: number, side: boolean, colour: string) => {
    ctx.beginPath();
    ctx.moveTo(x, y);
    for (const e of [-6, 6]) ctx.lineTo(side ? x + 11 : x + e, side ? y + e : y - 11);
    ctx.fillStyle = colour;
    ctx.fill();
  };
  // Hairlines read the setting off both rulers.
  ctx.setLineDash([1.5, 4]);
  rule(now.x, now.y, now.x, H - 11, INK, 1.2);
  rule(now.x, now.y, 11, now.y, INK, 1.2);
  ctx.setLineDash([]);
  pointer(4, now.y, true, HOT);
  pointer(now.x, H - 2, false, HOT);
  ctx.restore();
  type(wide ? 15 : 11.5);
  ctx.fillStyle = MUTED;
  ctx.fillText("Cooler furnace", 0, h - 8);
  ctx.textAlign = "right";
  ctx.fillText("Hotter furnace", w, h - 8);
  ctx.textAlign = "left";
  const word = (t: string, x: number, y: number, show: number, colour: string, back = "#FFFFFF") => {
    if (show <= 0.01) return;
    ctx.save();
    ctx.globalAlpha = show;
    ctx.lineJoin = "round";
    ctx.lineWidth = 6;
    ctx.strokeStyle = back;
    ctx.strokeText(t, x, y);
    ctx.fillStyle = colour;
    ctx.fillText(t, x, y);
    ctx.restore();
  };
  word("Faster", wide ? 20 : 15, 10, seen, MUTED);
  word("Slower", wide ? 20 : 15, H - 14, seen, MUTED);

  // The route so far: a fine line with a white edge, so the map stays readable under it.
  const walk = (points: readonly Spot[], colour: string, width: number) => {
    if (points.length < 2) return;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    for (const [c, lw] of [["#F6F6F7", width + 5], [colour, width]] as const) {
      ctx.beginPath();
      points.forEach((q, i) => {
        const z = at(q);
        if (i) ctx.lineTo(z.x, z.y);
        else ctx.moveTo(z.x, z.y);
      });
      ctx.strokeStyle = c;
      ctx.lineWidth = lw;
      ctx.stroke();
    }
    ctx.lineCap = "butt";
  };
  const line = wide ? 2.2 : 1.8;
  if (go > 0) walk([TODAY, [TODAY[0], lerp(TODAY[1], FASTER[1], go)]], INK, line);
  if (on > 0) walk(Array.from({ length: 41 }, (_, i) => along(path, (i / 40) * on)), HOT, line * 1.25);

  // Where it started: a short bar across the route. Where a trial failed: a cross.
  const m = wide ? 7 : 5;
  if (go > 0.02) walk([[TODAY[0] - m / w, TODAY[1]], [TODAY[0] + m / w, TODAY[1]]], INK, line);
  const failed = step(f, 0.52, 0.57);
  if (failed > 0) {
    const [dx, dy] = [(m * failed) / w, (m * failed) / H];
    walk([[FASTER[0] - dx, FASTER[1] - dy], [FASTER[0] + dx, FASTER[1] + dy]], INK, line);
    walk([[FASTER[0] - dx, FASTER[1] + dy], [FASTER[0] + dx, FASTER[1] - dy]], INK, line);
  }

  // The crosshair.
  const R = (wide ? 13 : 9) * (1 + 0.25 * (1 - seen));
  ctx.save();
  ctx.globalAlpha = seen;
  const sight = (colour: string, width: number) => {
    ctx.strokeStyle = colour;
    ctx.lineWidth = width;
    ctx.beginPath();
    ctx.arc(now.x, now.y, R, 0, Math.PI * 2);
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      ctx.moveTo(now.x + dx * R * 0.55, now.y + dy * R * 0.55);
      ctx.lineTo(now.x + dx * R * 1.55, now.y + dy * R * 1.55);
    }
    ctx.stroke();
  };
  ctx.beginPath();
  ctx.arc(now.x, now.y, R, 0, Math.PI * 2);
  ctx.fillStyle = "#FFFFFF";
  ctx.fill();
  sight("#FFFFFF", 6);
  sight(on > 0 ? HOT : INK, 2);
  ctx.restore();

  type(size);
  word("Today", start.x + (wide ? 26 : 18), start.y + (wide ? 20 : 15), seen, INK, "#F6F6F7");
  const up = at(FASTER);
  chip("Faster: parts too soft", up.x, up.y - size * 2.7, size, INK, "#FFFFFF", step(f, 0.44, 0.49) * (1 - step(f, 0.54, 0.59)));
  const end = at(top);
  chip("Faster and sound", end.x + (wide ? 40 : 10), end.y - size * 3.7, size, HOT, "#FFFFFF", found);
};
