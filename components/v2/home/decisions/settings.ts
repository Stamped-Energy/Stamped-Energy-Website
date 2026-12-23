import { clamp, lerp } from "@/lib/motion/scroll-curve";

import { brush, step, type Draw } from "./brush";

type Spot = readonly [heat: number, pace: number];
/** Below the first line parts come out soft, beyond the second they overheat. */
const soft = (pace: number) => 0.17 + pace * 0.44;
const burnt = (pace: number) => 0.92 - pace * 0.12;
const LIMITS = { x0: 0.34, x1: 0.75, y0: 0.16, y1: 0.8 } as const;
const TODAY: Spot = [0.42, 0.34];
const FASTER: Spot = [0.42, 0.68];
const BEST: Spot = [0.61, 0.68];

/** A process setting: every dot is one run on the model, dark when the parts are sound. Three settings are tried in turn. */
export const drawSettings: Draw = (ctx, w, h, f, font) => {
  const wide = w >= 560;
  const { type, rule } = brush(ctx, font);
  const foot = wide ? 34 : 26;
  const top = wide ? 30 : 24;
  const at = ([u, v]: Spot) => ({ x: u * w, y: top + (1 - v) * (h - top - foot) });

  const cols = wide ? 44 : 24;
  const rows = Math.max(7, Math.round((cols * (h - top - foot)) / w));
  for (let r = 0; r < rows; r += 1) {
    for (let c = 0; c < cols; c += 1) {
      const spot: Spot = [(c + 0.5) / cols, (r + 0.5) / rows];
      const away = Math.hypot(spot[0] - TODAY[0], (spot[1] - TODAY[1]) * 0.6);
      const show = clamp((f * 7 + 0.35 - away) * 5);
      if (show <= 0) continue;
      const sound = spot[0] > soft(spot[1]) && spot[0] < burnt(spot[1]);
      const q = at(spot);
      ctx.fillStyle = sound ? `rgba(11,14,17,${lerp(0.22, 0.62, spot[1])})` : "rgba(11,14,17,0.15)";
      ctx.beginPath();
      ctx.arc(q.x, q.y, (sound ? lerp(1.6, wide ? 5.6 : 3.8, spot[1]) : 1.3) * show, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  const [a, b] = [at([LIMITS.x0, LIMITS.y1]), at([LIMITS.x1, LIMITS.y0])];
  ctx.strokeStyle = "#0B0E11";
  ctx.lineWidth = 1.5;
  ctx.strokeRect(a.x, a.y, b.x - a.x, b.y - a.y);
  const chip = (text: string, x: number, y: number, colour: string, ink = "#FFFFFF") => {
    type(wide ? 14 : 11);
    const tw = ctx.measureText(text).width;
    ctx.fillStyle = colour;
    ctx.beginPath();
    ctx.roundRect(x, y - (wide ? 13 : 10), tw + (wide ? 20 : 14), wide ? 26 : 20, wide ? 13 : 10);
    ctx.fill();
    ctx.fillStyle = ink;
    ctx.fillText(text, x + (wide ? 10 : 7), y + 1);
    return tw + 20;
  };
  chip("Limits your team set", a.x + 8, a.y, "#0B0E11");
  chip("Too soft", 0, at([0, 0.82]).y, "#FFFFFF", "#475569");
  type(wide ? 14 : 11);
  chip("Overheated", w - ctx.measureText("Overheated").width - 20, at([0, 0.4]).y, "#FFFFFF", "#475569");

  type(wide ? 14 : 11.5);
  ctx.fillStyle = "#475569";
  ctx.fillText("Faster", 0, 8);
  ctx.textAlign = "right";
  ctx.fillText("Hotter", w, h - 8);
  ctx.textAlign = "left";
  rule(0, h - foot + 6, w, h - foot + 6, "rgba(11,14,17,0.16)");

  // Today, then the two trials.
  const [t, up, over] = [at(TODAY), at(FASTER), at(BEST)];
  const [go, on] = [step(f, 0.3, 0.42), step(f, 0.48, 0.62)];
  if (go > 0) rule(t.x, t.y, t.x, lerp(t.y, up.y, go), "#0B0E11", 2);
  if (on > 0) rule(up.x, up.y, lerp(up.x, over.x, on), up.y, "#F75440", 2.5);
  const size = wide ? 11 : 8;
  const spot = (x: number, y: number, r: number, fill: string, edge: string) => {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fillStyle = fill;
    ctx.fill();
    ctx.strokeStyle = edge;
    ctx.lineWidth = 2.5;
    ctx.stroke();
  };
  spot(t.x, t.y, size, "#0B0E11", "#FFFFFF");
  if (go > 0.6) {
    const r = size * step(go, 0.6, 1);
    spot(up.x, up.y, r, "#FFFFFF", "#0B0E11");
    rule(up.x - r * 0.4, up.y - r * 0.4, up.x + r * 0.4, up.y + r * 0.4, "#0B0E11", 2);
    rule(up.x + r * 0.4, up.y - r * 0.4, up.x - r * 0.4, up.y + r * 0.4, "#0B0E11", 2);
  }
  if (on > 0.6) spot(over.x, over.y, size * step(on, 0.6, 1) * lerp(1, 1.35, step(f, 0.7, 0.8)), "#F75440", "#FFFFFF");
};
