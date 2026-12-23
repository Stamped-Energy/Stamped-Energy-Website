import { clamp, lerp, smootherstep } from "@/lib/motion/scroll-curve";
import { drawLayer, drawLevel, drawSolid, fitView } from "@/lib/plant/scene";

/**
 * Forty-eight solid blocks on one bench, arranged into what each agent looks at:
 * readings under a limit, parts in a lot, a night's load on four machines, a bearing's vibration.
 * The bench plate runs from -216 to 216 across and -148 to 148 deep.
 */
type Block = { x: number; y: number; z: number; w: number; d: number; h: number; hot: number };

const COUNT = 48;
const LIMIT = 74;
const FRAME = [[-232, -164, 70], [-232, 164, -38], [232, 164, -38], [232, -164, 0], [-150, -148, 150]] as const;

const ease = (p: number, from: number, to: number) => smootherstep((p - from) / (to - from));
const noise = (i: number) => {
  const v = Math.sin(i * 127.1 + 11.7) * 43758.5453;
  return v - Math.floor(v);
};
const HELD = [18, 19, 26, 27, 35];

/** `t` is how far the agent's own story has played, 0 to 1. */
const SHAPES: readonly ((i: number, t: number, s: number) => Block)[] = [
  // Process: readings run over the limit, then settle under it.
  (i, t) => {
    const col = i % 12;
    const row = Math.floor(i / 12);
    const peak = Math.exp(-(((col - 7.5 + row * 0.7) / 2.4) ** 2));
    const wild = 34 + noise(i) * 26 + peak * 78;
    const calm = 52 + noise(i) * 14;
    const h = lerp(wild, calm, ease(t * 1.4 - col * 0.03, 0.1, 0.6));
    return { x: -200 + col * 34, y: -132 + row * 68, z: 0, w: 24, d: 46, h, hot: 0 };
  },
  // Quality: every part in the lot, with the doubtful ones set aside.
  (i, t) => {
    const col = i % 8;
    const row = Math.floor(i / 8);
    const held = HELD.indexOf(i);
    const found = held < 0 ? 0 : ease(t, 0.08 + held * 0.04, 0.2 + held * 0.04);
    const aside = held < 0 ? 0 : ease(t, 0.3 + held * 0.05, 0.6 + held * 0.05);
    return {
      x: lerp(-206 + col * 41, 164, aside),
      y: lerp(-138 + row * 46, -128 + held * 53, aside),
      z: Math.sin(aside * Math.PI) * 70,
      w: 30,
      d: 34,
      h: 17,
      hot: found,
    };
  },
  // Planning: the second half of the night carries too much, so Friday's order moves ahead.
  (i, t) => {
    const machine = i % 4;
    const n = Math.floor(i / 4);
    const late = n >= 4;
    const moves = n >= 10;
    const go = moves ? ease(t, 0.2 + machine * 0.06 + (n - 10) * 0.08, 0.5 + machine * 0.06 + (n - 10) * 0.08) : 0;
    const level = late ? n - 4 : n;
    return {
      x: -196 + machine * 104,
      y: lerp(late ? 40 : -108, -108, go),
      z: lerp(level * 15, (n - 6) * 15, go) + Math.sin(go * Math.PI) * 50,
      w: 74,
      d: 66,
      h: 14,
      hot: moves ? ease(t, 0.02, 0.12) : 0,
    };
  },
  // Maintenance: a healthy hum, then one band that grows.
  (i, t, s) => {
    const centre = Math.exp(-(((i - 32) / 3.4) ** 2));
    const base = 16 + Math.abs(Math.sin(i * 0.9)) * 18 + noise(i) * 8;
    const h = base + centre * ease(t, 0.1, 0.7) * (92 + Math.sin(s * 5 + i) * 5);
    return { x: -206 + i * 8.7, y: -70, z: 0, w: 5.4, d: 140, h, hot: centre > 0.3 ? ease(t, 0.3, 0.6) : 0 };
  },
];

export function drawAgentBlocks(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  /** 0 to 3. Fractions are part-way between two agents. */
  stage: number,
  local: number,
  seconds: number,
) {
  const v = fitView(FRAME, w, h, w / 2, h / 2);
  drawLayer(ctx, "tray", "base", v);

  const from = Math.floor(clamp(stage, 0, 3));
  const to = Math.min(3, from + 1);
  const mix = stage - from;
  const limit = clamp(1 - Math.abs(stage) * 5);

  const blocks = Array.from({ length: COUNT }, (_, i) => {
    const k = smootherstep(clamp(mix * 1.6 - (i / COUNT) * 0.6));
    const a = SHAPES[from](i, mix > 0 && from !== Math.round(stage) ? 1 : local, seconds);
    const b = k > 0 ? SHAPES[to](i, Math.round(stage) === to ? local : 0, seconds) : a;
    const at = (key: keyof Block) => lerp(a[key], b[key], k);
    return { x: at("x"), y: at("y"), z: at("z"), w: at("w"), d: at("d"), h: at("h"), hot: smootherstep((at("hot") - 0.4) / 0.2) };
  }).sort((p, q) => p.x + p.w / 2 + p.y + p.d / 2 + p.z * 0.01 - (q.x + q.w / 2 + q.y + q.d / 2 + q.z * 0.01));

  const solid = (b: (typeof blocks)[number], heat: number) => drawSolid(ctx, v, b, { tone: "steel", heat });
  if (limit < 0.02) {
    blocks.forEach((b) => solid(b, b.hot));
    return;
  }
  // The limit is a sheet at one height. What stands above it is drawn after it, in orange.
  blocks.forEach((b) => solid({ ...b, h: Math.min(b.h, LIMIT) }, b.hot));
  drawLevel(ctx, v, { x: -212, y: -144, w: 424, d: 288, z: LIMIT }, { alpha: limit, fill: 0.07 });
  blocks.filter((b) => b.h > LIMIT).forEach((b) => solid({ ...b, z: LIMIT, h: b.h - LIMIT }, limit));
}
