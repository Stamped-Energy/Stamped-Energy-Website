/**
 * Draws the purpose-made scenes: layered pictures from the anatomy kit, plus solid blocks in the same style
 * that the website can move, stretch and stack. Layers and blocks share the camera of lib/plant/anatomy.ts.
 */
import { clamp } from "@/lib/motion/scroll-curve";
import { project, type AnatomyView } from "@/lib/plant/anatomy";
import META from "@/lib/plant/scenes.json";

export type SceneId = keyof typeof META;
export type SceneFinish = "ink" | "dark" | "hot";
type Box = { w: number; h: number; ox: number; oy: number };
type Point = readonly [number, number, number];

const metaOf = (scene: SceneId, layer: string) => (META[scene] as Record<string, Box>)[layer];

const cache = new Map<string, HTMLImageElement>();
function picture(scene: SceneId, layer: string, finish: SceneFinish) {
  const src = `/brand/v2/scenes/${scene}/${layer}-${finish}.webp`;
  let img = cache.get(src);
  if (!img) {
    img = new Image();
    img.decoding = "async";
    img.onload = () => window.dispatchEvent(new Event("plant-sprite"));
    img.src = src;
    cache.set(src, img);
  }
  return img.complete && img.naturalWidth ? img : null;
}

/** Fetch a scene's pictures before it is on screen. `finishFor` names layers that use another finish. */
export function preloadScene(scene: SceneId, finish: SceneFinish, finishFor: Record<string, SceneFinish> = {}) {
  for (const layer of Object.keys(META[scene])) picture(scene, layer, finishFor[layer] ?? finish);
}

/** Puts a layer's origin at a floor point. `rise` below 1 shows only the lower part, as if it were being built. */
export function drawLayer(
  ctx: CanvasRenderingContext2D,
  scene: SceneId,
  layer: string,
  v: AnatomyView,
  { at = [0, 0, 0], finish = "ink", alpha = 1, rise = 1 }: { at?: Point; finish?: SceneFinish; alpha?: number; rise?: number } = {},
) {
  const m = metaOf(scene, layer);
  const img = alpha > 0.004 && rise > 0.004 ? picture(scene, layer, finish) : null;
  if (!img) return;
  const o = project(at, v);
  const [x, y, w, h] = [o.x - m.ox * v.scale, o.y - m.oy * v.scale, m.w * v.scale, m.h * v.scale];
  ctx.save();
  ctx.imageSmoothingQuality = "high";
  ctx.globalAlpha *= alpha;
  if (rise < 1) {
    ctx.beginPath();
    ctx.rect(x, y + h * (1 - rise), w, h * rise + 1);
    ctx.clip();
  }
  ctx.drawImage(img, x, y, w, h);
  ctx.restore();
}

/** View that fits floor points into a box, centred on (cx, cy). */
export function fitView(points: readonly Point[], w: number, h: number, cx: number, cy: number): AnatomyView {
  const unit: AnatomyView = { scale: 1, cx: 0, cy: 0, focus: [0, 0, 0] };
  const q = points.map((p) => project(p, unit));
  const [x0, x1] = [Math.min(...q.map((p) => p.x)), Math.max(...q.map((p) => p.x))];
  const [y0, y1] = [Math.min(...q.map((p) => p.y)), Math.max(...q.map((p) => p.y))];
  const scale = Math.min(w / (x1 - x0), h / (y1 - y0));
  return { scale, cx: cx - ((x0 + x1) / 2) * scale, cy: cy - ((y0 + y1) / 2) * scale, focus: [0, 0, 0] };
}

export type Solid = { x: number; y: number; z?: number; w: number; d: number; h: number };
type Tone = { top: string; left: string; right: string; edge: string; seam: string };
const TONES = {
  ink: { top: "#FFFFFF", left: "#F1F3F5", right: "#BCC3CB", edge: "#3C454F", seam: "#CBD0D6" },
  steel: { top: "#E9ECF0", left: "#D0D5DB", right: "#98A1AB", edge: "#3C454F", seam: "#B9C0C8" },
  black: { top: "#3B4550", left: "#222A32", right: "#12171C", edge: "#0B0E11", seam: "#55616D" },
  dark: { top: "#4A5866", left: "#323E4A", right: "#1C242C", edge: "#A9B4BF", seam: "#6C7987" },
  hot: { top: "#FF8674", left: "#F75440", right: "#D13A27", edge: "#8E2416", seam: "#FFC2B8" },
} satisfies Record<string, Tone>;
export type SolidTone = keyof typeof TONES;

const hex = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
const blend = (a: string, b: string, t: number) => {
  if (t <= 0.01) return a;
  if (t >= 0.99) return b;
  const [p, q] = [hex(a), hex(b)];
  return `rgb(${p.map((v, i) => Math.round(v + (q[i] - v) * t)).join(",")})`;
};

/** A machined block: three shaded faces, a crisp edge, and an inset line on top when there is room for one. */
export function drawSolid(
  ctx: CanvasRenderingContext2D,
  v: AnatomyView,
  s: Solid,
  { tone = "ink", heat = 0, alpha = 1, detail = true }: { tone?: SolidTone; heat?: number; alpha?: number; detail?: boolean } = {},
) {
  if (alpha <= 0.004) return;
  const z = s.z ?? 0;
  const t = clamp(heat);
  const [a, b] = [TONES[tone], TONES.hot];
  const p = (x: number, y: number, h: number) => project([x, y, h], v);
  const [x0, x1, y0, y1, z1] = [s.x, s.x + s.w, s.y, s.y + s.d, z + s.h];
  const face = (pts: readonly { x: number; y: number }[], fill: string) => {
    ctx.beginPath();
    pts.forEach((q, i) => (i ? ctx.lineTo(q.x, q.y) : ctx.moveTo(q.x, q.y)));
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
  };
  const line = (pts: readonly { x: number; y: number }[], close = false) => {
    ctx.beginPath();
    pts.forEach((q, i) => (i ? ctx.lineTo(q.x, q.y) : ctx.moveTo(q.x, q.y)));
    if (close) ctx.closePath();
    ctx.stroke();
  };
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.lineJoin = "round";
  const [A, B, C, D] = [p(x0, y0, z1), p(x1, y0, z1), p(x1, y1, z1), p(x0, y1, z1)];
  const [b1, c1, d1] = [p(x1, y0, z), p(x1, y1, z), p(x0, y1, z)];
  face([D, C, c1, d1], blend(a.left, b.left, t));
  face([C, B, b1, c1], blend(a.right, b.right, t));
  face([A, B, C, D], blend(a.top, b.top, t));
  ctx.lineWidth = Math.min(1, Math.max(0.6, v.scale * 1.3));
  ctx.strokeStyle = blend(a.seam, b.seam, t);
  line([D, C, B]);
  line([C, c1]);
  const inset = 3;
  if (detail && Math.min(s.w, s.d) > 15 && v.scale > 0.3) line([p(x0 + inset, y0 + inset, z1), p(x1 - inset, y0 + inset, z1), p(x1 - inset, y1 - inset, z1), p(x0 + inset, y1 - inset, z1)], true);
  ctx.strokeStyle = blend(a.edge, b.edge, t);
  line([A, B, b1, c1, d1, D], true);
  ctx.restore();
}

/** Outline of a level rectangle, used for bands and limits. */
export function drawLevel(ctx: CanvasRenderingContext2D, v: AnatomyView, s: Omit<Solid, "h">, { alpha = 1, fill = 0.08 }: { alpha?: number; fill?: number } = {}) {
  if (alpha <= 0.004) return;
  const z = s.z ?? 0;
  const pts = [[s.x, s.y], [s.x + s.w, s.y], [s.x + s.w, s.y + s.d], [s.x, s.y + s.d]].map(([x, y]) => project([x, y, z], v));
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.beginPath();
  pts.forEach((q, i) => (i ? ctx.lineTo(q.x, q.y) : ctx.moveTo(q.x, q.y)));
  ctx.closePath();
  ctx.fillStyle = `rgba(247,84,64,${fill})`;
  ctx.fill();
  ctx.strokeStyle = "#F75440";
  ctx.lineWidth = 1.25;
  ctx.stroke();
  ctx.restore();
}
