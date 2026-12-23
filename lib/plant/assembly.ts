/**
 * Puts the forge line's machines together from their parts: the bed, then the body, then everything fitted to it.
 * Pictures come from `web-sprites/render.mjs` with STAGES=1; the finished machine is the usual sprite.
 */
import { clamp, smootherstep } from "@/lib/motion/scroll-curve";
import { project, sprite, spriteBox, wash, type AnatomyView, type MachineId, type Plant } from "@/lib/plant/anatomy";
import STAGES from "@/lib/plant/stages.json";

type Group = "a" | "b" | "ab" | "c";
type Box = { ox: number; oy: number; w: number; h: number };
const GROUPS: readonly Group[] = ["a", "b", "ab", "c"];
const boxOf = (id: MachineId, g: Group) => (STAGES as Record<string, Record<Group, Box>>)[id][g];

const cache = new Map<string, HTMLImageElement>();
function part(id: MachineId, g: Group) {
  const key = `${id}-${g}`;
  let img = cache.get(key);
  if (!img) {
    img = new Image();
    img.decoding = "async";
    img.onload = () => window.dispatchEvent(new Event("plant-sprite"));
    img.src = `/brand/v2/plant/assembly/${key}.webp`;
    cache.set(key, img);
  }
  return img.complete && img.naturalWidth ? img : null;
}
export function preloadAssembly(plant: Plant) {
  for (const m of plant.machines) for (const g of GROUPS) part(m.id, g);
}

/** A soft shadow on the floor, made once from the machine's bed. */
const shadows = new Map<MachineId, HTMLCanvasElement>();
const SPREAD = 90;
function shadowOf(id: MachineId, img: HTMLImageElement) {
  let c = shadows.get(id);
  if (!c) {
    const b = boxOf(id, "a");
    c = document.createElement("canvas");
    c.width = Math.round((b.w + SPREAD * 2) / 3);
    c.height = Math.round((b.h + SPREAD * 2) / 3);
    const g = c.getContext("2d")!;
    // The picture itself is drawn outside the canvas, so only its shadow lands here.
    g.shadowColor = "rgba(11,14,17,0.55)";
    g.shadowBlur = 20;
    g.shadowOffsetX = 4000;
    g.drawImage(img, SPREAD / 3 - 4000, SPREAD / 3, b.w / 3, b.h / 3);
    shadows.set(id, c);
  }
  return c;
}

/** `u` runs 0 to 1 for one machine. Returns how far each group has settled. */
const settle = (u: number) => [smootherstep(u / 0.36), smootherstep((u - 0.26) / 0.4), smootherstep((u - 0.58) / 0.42)] as const;

export function drawAssembly(
  ctx: CanvasRenderingContext2D,
  plant: Plant,
  v: AnatomyView,
  o: { build: (i: number) => number; hot?: (i: number) => number },
) {
  ctx.save();
  ctx.imageSmoothingQuality = "high";
  const order = plant.machines.map((m, i) => ({ m, i })).sort((p, q) => p.m.x + p.m.y - q.m.x - q.m.y);
  for (const { m, i } of order) {
    const u = clamp(o.build(i));
    if (u <= 0) continue;
    const k = v.scale * (m.size ?? 1);
    const [a, b, c] = settle(u);
    const place = (img: CanvasImageSource, box: Box, drop: number, alpha: number) => {
      const at = project([m.x, m.y, drop], v);
      ctx.globalAlpha = alpha;
      ctx.drawImage(img, at.x - box.ox * k, at.y - box.oy * k, box.w * k, box.h * k);
    };
    /** A group comes down onto the machine, warm at first and cooling as it lands. */
    const lower = (g: Group, t: number, from: number) => {
      const img = part(m.id, g);
      if (!img || t <= 0) return;
      const drop = (1 - t) * from;
      const alpha = clamp(t * 3.2);
      place(img, boxOf(m.id, g), drop, alpha);
      const warm = 0.42 * smootherstep((1 - t) / 0.6) * alpha;
      if (warm > 0.01) place(wash(img, "#F75440"), boxOf(m.id, g), drop, warm);
    };

    const bed = part(m.id, "a");
    if (bed) {
      const box = boxOf(m.id, "a");
      const at = project([m.x, m.y, 0], v);
      ctx.globalAlpha = 0.14 * a + 0.2 * b;
      ctx.drawImage(shadowOf(m.id, bed), at.x - (box.ox + SPREAD) * k, at.y - (box.oy + SPREAD - 26) * k, (box.w + SPREAD * 2) * k, (box.h + SPREAD * 2) * k);
    }
    const whole = sprite(plant.folder, m.id, "ink");
    if (c >= 1 && whole) {
      const size = spriteBox(m.id);
      place(whole, size, 0, 1);
      const heat = clamp(o.hot?.(i) ?? 0);
      const hot = heat > 0.004 ? sprite(plant.folder, m.id, "hot") : null;
      if (hot) place(hot, size, 0, heat);
      continue;
    }
    if (b < 1) {
      lower("a", a, 110);
      lower("b", b, 520);
    }
    // The joined picture takes over as the body lands, so parts that pass behind each other are right.
    const both = part(m.id, "ab");
    if (both && b > 0.86) place(both, boxOf(m.id, "ab"), 0, smootherstep((b - 0.86) / 0.14));
    lower("c", c, 380);
    if (whole && c > 0.86) place(whole, spriteBox(m.id), 0, smootherstep((c - 0.86) / 0.14));
  }
  ctx.restore();
}
