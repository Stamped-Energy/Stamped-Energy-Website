/**
 * Puts the forge line's machines together the way an exploded drawing does: foundation, frame, working parts, drive and
 * pipework, then what the crew fits last. The parts hang in order above the bed on one centre line and close up in turn.
 * Pictures come from `web-sprites/render.mjs` with STAGES=1; the finished machine is the usual sprite.
 */
import { clamp, smootherstep } from "@/lib/motion/scroll-curve";
import { project, sprite, spriteBox, wash, type AnatomyView, type MachineId, type Plant } from "@/lib/plant/anatomy";
import STAGES from "@/lib/plant/stages.json";

type Box = { ox: number; oy: number; w: number; h: number };
/** `parts` are the steps alone. `joined[i]` is everything up to step i + 1, drawn together. */
type Stages = { parts: Box[]; joined: Box[] };
const stagesOf = (id: MachineId) => (STAGES as Record<string, Stages>)[id];

const cache = new Map<string, HTMLImageElement>();
function picture(id: MachineId, step: string) {
  const key = `${id}-${step}`;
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
  for (const { id } of plant.machines) {
    const { parts, joined } = stagesOf(id);
    parts.forEach((_, i) => picture(id, `${i}`));
    joined.forEach((_, i) => picture(id, `to${i + 1}`));
  }
}

/** A soft shadow on the floor, made once from the machine's bed. */
const shadows = new Map<MachineId, HTMLCanvasElement>();
const SPREAD = 90;
function shadowOf(id: MachineId, img: HTMLImageElement) {
  let c = shadows.get(id);
  if (!c) {
    const b = stagesOf(id).parts[0];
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

/** How far above its seat each step hangs, in floor units. */
const hang = (i: number) => (i ? 85 + i * 85 : 36);
/** When step `i` of `n` comes down, as a share of the machine's own time. */
const seat = (u: number, i: number, n: number) => {
  const long = 0.76 / (n - 1);
  const from = i ? 0.2 + (i - 1) * long : 0;
  return smootherstep((u - from) / (i ? long * 1.12 : 0.18));
};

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
    const { parts, joined } = stagesOf(m.id);
    const n = parts.length;
    const down = parts.map((_, s) => seat(u, s, n));
    const place = (img: CanvasImageSource | null, box: Box, lift = 0, alpha = 1) => {
      if (!img || alpha <= 0) return;
      const at = project([m.x, m.y, lift], v);
      ctx.globalAlpha = alpha;
      ctx.drawImage(img, at.x - box.ox * k, at.y - box.oy * k, box.w * k, box.h * k);
    };

    const bed = picture(m.id, "0");
    if (bed) {
      const box = parts[0];
      const at = project([m.x, m.y, 0], v);
      ctx.globalAlpha = 0.12 * down[0] + 0.22 * down[1];
      ctx.drawImage(shadowOf(m.id, bed), at.x - (box.ox + SPREAD) * k, at.y - (box.oy + SPREAD - 26) * k, (box.w + SPREAD * 2) * k, (box.h + SPREAD * 2) * k);
    }
    const whole = sprite(plant.folder, m.id, "ink");
    if (u >= 1 && whole) {
      const size = spriteBox(m.id);
      place(whole, size);
      const heat = clamp(o.hot?.(i) ?? 0);
      if (heat > 0.004) place(sprite(plant.folder, m.id, "hot"), size, 0, heat);
      continue;
    }

    /** Everything up to a step as one picture, so parts that pass behind each other are right. */
    const upTo = (s: number, alpha: number) => {
      if (s === 0) place(bed, parts[0], 0, alpha);
      else if (s === n - 1) place(whole, spriteBox(m.id), 0, alpha);
      else place(picture(m.id, `to${s}`), joined[s - 1], 0, alpha);
    };
    const done = down.filter((t) => t >= 1).length;
    // On a bare bed the centre line stands in front. Once there is a frame, the line runs down behind it.
    if (done === 1) upTo(0, 1);

    // The centre line the parts come down on. It shortens as the machine closes up.
    let top = 0;
    parts.forEach((_, s) => {
      if (s >= done && s > 0) top = Math.max(top, hang(s) * (1 - down[s]) * clamp((u - 0.03 * s) / 0.05));
    });
    if (top > 2) {
      const [foot, head] = [project([m.x, m.y, 0], v), project([m.x, m.y, top], v)];
      ctx.globalAlpha = clamp(top / 60);
      ctx.strokeStyle = "#F75440";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(foot.x, foot.y);
      ctx.lineTo(head.x, head.y);
      ctx.stroke();
    }
    if (done > 1) upTo(done - 1, 1);

    for (let s = done; s < n; s += 1) {
      // Each part is solid almost at once, so nothing shows through it on the way down.
      const shown = clamp((u - 0.03 * s) / 0.05);
      if (shown <= 0) continue;
      const img = picture(m.id, `${s}`);
      const lift = hang(s) * (1 - down[s]) + 30 * (1 - smootherstep(shown));
      place(img, parts[s], lift, shown);
      // The one that is moving is warm.
      const warm = 0.3 * Math.sin(Math.PI * down[s]) * shown;
      if (img && warm > 0.01) place(wash(img, "#F75440"), parts[s], lift, warm);
      if (down[s] > 0.9) upTo(s, (down[s] - 0.9) / 0.1);
    }
  }
  ctx.restore();
}
