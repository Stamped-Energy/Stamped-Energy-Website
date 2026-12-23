import { clamp, lerp } from "@/lib/motion/scroll-curve";

import { brush, chance, HOT, INK, ink, MUTED, step, type Draw } from "./brush";

/**
 * A new material: a drawing of steel under the microscope. The bands inside each grain sit closer together when the
 * steel is harder. The spacing changes as each recipe sweeps across, and a gauge shows whether it is inside the drawing.
 */
type Point = [number, number];
type Grain = { poly: Point[]; turn: number; plain: boolean; x: number };
const SIZE = { w: 1320, h: 430 } as const;

const cut = (poly: Point[], mx: number, my: number, nx: number, ny: number): Point[] => {
  const side = ([x, y]: Point) => (x - mx) * nx + (y - my) * ny;
  return poly.flatMap((p, i) => {
    const q = poly[(i + 1) % poly.length];
    const [a, b] = [side(p), side(q)];
    const out: Point[] = a <= 0 ? [p] : [];
    if (a <= 0 !== b <= 0) out.push([lerp(p[0], q[0], a / (a - b)), lerp(p[1], q[1], a / (a - b))]);
    return out;
  });
};
let grains: Grain[] | null = null;
function structure() {
  if (grains) return grains;
  const [cols, rows] = [21, 7];
  const seeds: Point[] = [];
  for (let r = -1; r <= rows; r += 1)
    for (let c = -1; c <= cols; c += 1) {
      const i = (r + 1) * 40 + c + 1;
      seeds.push([(c + 0.5 + (r % 2 ? 0.25 : -0.25) + (chance(i, 1) - 0.5) * 0.95) * (SIZE.w / cols), (r + 0.5 + (chance(i, 2) - 0.5) * 0.95) * (SIZE.h / rows)]);
    }
  grains = seeds.flatMap((s, i) => {
    let poly: Point[] = [[0, 0], [SIZE.w, 0], [SIZE.w, SIZE.h], [0, SIZE.h]];
    for (const [j, o] of seeds.entries()) {
      if (j === i || Math.hypot(o[0] - s[0], o[1] - s[1]) > 260) continue;
      poly = cut(poly, (s[0] + o[0]) / 2, (s[1] + o[1]) / 2, o[0] - s[0], o[1] - s[1]);
      if (poly.length < 3) return [];
    }
    return [{ poly, turn: chance(i, 5) * Math.PI, plain: chance(i, 6) < 0.2, x: s[0] / SIZE.w }];
  });
  return grains;
}

/** Hardness of today's steel, the new steel as it comes, cooled too slowly, and cooled right. The drawing allows 0.38 to 0.62. */
const HARD = [0.5, 0.9, 0.12, 0.5] as const;
const SWEEPS = [[0.12, 0.3], [0.35, 0.51], [0.57, 0.76]] as const;

export const drawMaterial: Draw = (ctx, w, h, f, font) => {
  const wide = w >= 720;
  const { type, rule, chip } = brush(ctx, font);
  const side = wide ? 210 : 74;
  const W = w - side;
  const scale = Math.max(W / SIZE.w, h / SIZE.h);
  const [ox, oy] = [(W - SIZE.w * scale) / 2, (h - SIZE.h * scale) / 2];

  const heads = SWEEPS.map(([a, b]) => lerp(-0.12, 1.12, step(f, a, b)));
  const hardAt = (x: number) => heads.reduce((v, head, n) => lerp(v, HARD[n + 1], clamp((head - x) / 0.12 + 0.5)), HARD[0] as number);

  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, W, h);
  ctx.clip();
  ctx.translate(ox, oy);
  ctx.scale(scale, scale);
  // Grains close to the front are hot, and cool once it has passed.
  const glow = (x: number) => heads.reduce((v, head) => (head <= -0.1 || head >= 1.11 ? v : Math.max(v, x > head ? 1 - (x - head) / 0.035 : 1 - (head - x) / 0.17)), 0);
  for (const g of structure()) {
    const warm = clamp(glow(g.x));
    ctx.beginPath();
    g.poly.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
    ctx.closePath();
    const hard = hardAt(g.x);
    ctx.fillStyle = g.plain ? "#FFFFFF" : `rgb(${[246, 247, 248].map((v) => Math.round(v - 26 * hard * (0.5 + 0.5 * Math.cos(g.turn * 2)))).join(",")})`;
    ctx.fill();
    if (warm > 0) {
      ctx.fillStyle = `rgba(247,84,64,${(0.62 * warm * (0.72 + 0.28 * Math.cos(g.turn * 3))).toFixed(3)})`;
      ctx.fill();
    }
    if (!g.plain) {
      const [nx, ny] = [Math.cos(g.turn), Math.sin(g.turn)];
      const d = g.poly.map(([x, y]) => x * nx + y * ny);
      const [lo, hi] = [Math.min(...d), Math.max(...d)];
      const gap = lerp(13, 3.6, hard ** 0.7);
      const mid = (lo + hi) / 2;
      ctx.beginPath();
      for (let k = Math.ceil((lo - mid) / gap); k * gap + mid < hi; k += 1) {
        const at = (k + (chance(k + 60, Math.round(g.turn * 90)) - 0.5) * 0.7) * gap + mid;
        const ends: Point[] = [];
        g.poly.forEach((p, i) => {
          const j = (i + 1) % g.poly.length;
          if (d[i] < at === d[j] < at) return;
          const t = (at - d[i]) / (d[j] - d[i]);
          ends.push([lerp(p[0], g.poly[j][0], t), lerp(p[1], g.poly[j][1], t)]);
        });
        if (ends.length === 2) {
          ctx.moveTo(...ends[0]);
          ctx.lineTo(...ends[1]);
        }
      }
      ctx.strokeStyle = ink(0.62);
      ctx.lineWidth = lerp(2.4, 1.3, hard);
      ctx.stroke();
      ctx.beginPath();
      g.poly.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
      ctx.closePath();
    }
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.stroke();
  }
  ctx.restore();

  const size = wide ? 14 : 11;
  const labels = ["Steel you use today", "New steel, same recipe", "Cooled much slower", "Cooled slightly slower"];
  const n = SWEEPS.filter(([a]) => f > a + 0.02).length;
  type(size);
  const lw = ctx.measureText(labels[n]).width / 2 + size * 0.75;
  chip(labels[n], lw + (wide ? 18 : 10), h - (wide ? 32 : 22), size, n === 3 ? HOT : INK);

  // Hardness gauge.
  const [gx, top, foot] = [w - (wide ? 128 : 30), wide ? 40 : 34, h - (wide ? 14 : 10)];
  const Y = (v: number) => lerp(foot, top, v);
  type(wide ? 15 : 11.5);
  ctx.fillStyle = INK;
  ctx.fillText("Hardness", wide ? gx - 20 : w - 58, wide ? 12 : 10);
  ctx.fillStyle = "rgba(247,84,64,0.14)";
  ctx.fillRect(gx - 20, Y(0.62), 40, Y(0.38) - Y(0.62));
  for (let i = 0; i <= 25; i += 1) rule(gx - 20, Y(i / 25), gx - (i % 5 ? 9 : 0), Y(i / 25), ink(i % 5 ? 0.35 : 0.8));
  for (const v of [0.38, 0.62]) rule(gx - 20, Y(v), gx + 20, Y(v), HOT, 1.6);
  if (wide) {
    ctx.fillStyle = MUTED;
    ctx.fillText("Allowed", gx + 34, Y(0.5));
  }
  const now = hardAt(0.5);
  const good = now > 0.38 && now < 0.62;
  // Each earlier result stays on the gauge as a short mark.
  HARD.slice(0, 3).forEach((v, i) => {
    const kept = step(f, SWEEPS[i][0] + 0.1, SWEEPS[i][0] + 0.16);
    if (kept > 0) rule(gx + 6, Y(v), gx + 6 + 14 * kept, Y(v), ink(0.5), 2.5);
  });
  // The needle crosses the whole scale.
  const tint = good ? HOT : INK;
  rule(gx - 20, Y(now), gx + 10, Y(now), tint, 2.5);
  ctx.fillStyle = tint;
  ctx.beginPath();
  ctx.moveTo(gx + 6, Y(now));
  ctx.lineTo(gx + 22, Y(now) - 8);
  ctx.lineTo(gx + 22, Y(now) + 8);
  ctx.closePath();
  ctx.fill();
};
