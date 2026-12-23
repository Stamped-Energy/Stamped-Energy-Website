import { clamp, lerp } from "@/lib/motion/scroll-curve";

import { brush, HOT, INK, ink, MUTED, step, type Draw } from "./brush";

/** A process setting: a contour map of good parts over furnace heat and pace. Closer to the summit is better. */
type Spot = readonly [heat: number, pace: number];
const TODAY: Spot = [0.33, 0.3];
const FASTER: Spot = [0.33, 0.68];
const BEST: Spot = [0.603, 0.682];
const LIMITS = { x0: 0.24, x1: 0.72, y0: 0.16, y1: 0.86 } as const;

const hill = (x: number, y: number, cx: number, cy: number, sx: number, sy: number, turn: number) => {
  const [dx, dy] = [x - cx, y - cy];
  const [u, v] = [dx * Math.cos(turn) + dy * Math.sin(turn), dy * Math.cos(turn) - dx * Math.sin(turn)];
  return Math.exp(-((u / sx) ** 2 + (v / sy) ** 2));
};
const land = (x: number, y: number) =>
  hill(x, y, 0.6, 0.68, 0.34, 0.2, 0.62) + 0.52 * hill(x, y, 0.34, 0.24, 0.24, 0.2, 0.3) - 0.3 * hill(x, y, 0.12, 0.84, 0.3, 0.26, 0) + 0.2 * hill(x, y, 0.95, 0.2, 0.22, 0.26, 0) + 0.018 * Math.sin(x * 19 + y * 7) * Math.sin(y * 17 - x * 5);

const LEVELS = 26;
type Line = { level: number; pts: number[] };
let map: Line[] | null = null;
/** Marching squares, once, in unit space. Each entry holds loose segments of one level. */
function contours() {
  if (map) return map;
  const [nx, ny] = [150, 64];
  const g = Array.from({ length: ny + 1 }, (_, j) => Array.from({ length: nx + 1 }, (_, i) => land(i / nx, j / ny)));
  map = Array.from({ length: LEVELS }, (_, n) => {
    const v = -0.22 + (n / (LEVELS - 1)) * 1.24;
    const pts: number[] = [];
    for (let j = 0; j < ny; j += 1)
      for (let i = 0; i < nx; i += 1) {
        const c = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]] as const;
        const z = c.map(([a, b]) => g[b][a]);
        const cut: number[][] = [];
        for (let e = 0; e < 4; e += 1) {
          const [p, q] = [z[e], z[(e + 1) % 4]];
          if (p > v === q > v) continue;
          const t = (v - p) / (q - p);
          cut.push([lerp(c[e][0], c[(e + 1) % 4][0], t) / nx, lerp(c[e][1], c[(e + 1) % 4][1], t) / ny]);
        }
        for (let e = 0; e + 1 < cut.length; e += 2) pts.push(...cut[e], ...cut[e + 1]);
      }
    return { level: n / (LEVELS - 1), pts };
  });
  return map;
}

export const drawSettings: Draw = (ctx, w, h, f, font) => {
  const wide = w >= 720;
  const { type, rule, chip } = brush(ctx, font);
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
  const paint = (strong: boolean) => {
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
  chip("Limits your team set", (a.x + b.x) / 2, a.y, wide ? 14 : 11, INK, "#FFFFFF", seen);

  rule(0, H, w, H, ink(0.5));
  for (let i = 0; i <= 40; i += 1) rule((i / 40) * (w - 1) + 0.5, H, (i / 40) * (w - 1) + 0.5, H + (i % 5 ? 5 : 10), ink(0.5));
  type(wide ? 15 : 11.5);
  ctx.fillStyle = MUTED;
  ctx.fillText("Cooler furnace", 0, h - 8);
  ctx.textAlign = "right";
  ctx.fillText("Hotter furnace", w, h - 8);
  ctx.textAlign = "left";

  const [t, up, over] = [at(TODAY), at(FASTER), at(BEST)];
  const go = step(f, 0.32, 0.46);
  const on = step(f, 0.56, 0.74);
  const bend = (k: number) => ({ x: lerp(up.x, over.x, k), y: lerp(up.y, over.y, k) - Math.sin(k * Math.PI) * H * 0.07 });
  ctx.lineCap = "round";
  if (go > 0) {
    ctx.setLineDash([2, 7]);
    rule(t.x, t.y, t.x, lerp(t.y, up.y, go), INK, 3);
    ctx.setLineDash([]);
  }
  if (on > 0) {
    ctx.beginPath();
    for (let i = 0; i <= 40; i += 1) {
      const q = bend((i / 40) * on);
      if (i) ctx.lineTo(q.x, q.y);
      else ctx.moveTo(q.x, q.y);
    }
    ctx.strokeStyle = HOT;
    ctx.lineWidth = wide ? 4 : 3;
    ctx.stroke();
  }
  ctx.lineCap = "butt";
  const pin = (q: { x: number; y: number }, colour: string, r: number) => {
    ctx.beginPath();
    ctx.arc(q.x, q.y, r + 4, 0, Math.PI * 2);
    ctx.fillStyle = "#FFFFFF";
    ctx.fill();
    ctx.beginPath();
    ctx.arc(q.x, q.y, r, 0, Math.PI * 2);
    ctx.fillStyle = colour;
    ctx.fill();
  };
  const r = wide ? 8 : 6;
  const size = wide ? 14 : 11;
  pin(t, INK, r);
  chip("Today", t.x, t.y + size * 2.4, size, "#FFFFFF", INK, seen);
  if (go > 0.9) pin(up, INK, r * clamp((go - 0.9) * 10));
  chip("Faster: parts too soft", up.x, up.y - size * 2.4, size, INK, "#FFFFFF", step(f, 0.44, 0.48) * (1 - step(f, 0.57, 0.62)));
  if (on > 0) pin(bend(on), HOT, r * 1.25);
  chip("Faster and sound", over.x, over.y - size * 2.7, size, HOT, "#FFFFFF", step(f, 0.72, 0.78));
};
