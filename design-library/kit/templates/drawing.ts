/**
 * Starter drawing. Copy to components/v2/<page>/<name>.ts, then register it in design-library/kit/tools/drawings.ts.
 *
 * Say here, in one sentence, which real plant object or document this is and what the reader should notice.
 * This example is a chart recorder: one trace crosses its limit, a setting changes, and it comes back.
 */
import { brush, HOT, INK, ink, MUTED, step, type Draw } from "@/components/v2/home/decisions/brush";
import { lerp } from "@/lib/motion/scroll-curve";

export const drawRecorder: Draw = (ctx, w, h, f, font) => {
  // 1. Layout. Phones get their own sizes, never a scaled-down desktop.
  const wide = w >= 720;
  const { type, rule, chip } = brush(ctx, font);
  const size = wide ? 15 : 11.5;
  const foot = wide ? 38 : 28;
  const H = h - foot;
  const limit = H * 0.32;

  // 2. Name the moments as windows of progress. Let neighbours overlap a little.
  const drawn = step(f, 0, 0.72);
  const fixed = step(f, 0.45, 0.52);

  // 3. The setting: ruled paper, quiet.
  for (let i = 0; i <= 40; i += 1) rule((i / 40) * w, 0, (i / 40) * w, H, ink(i % 5 ? 0.05 : 0.13));
  for (let i = 0; i <= 8; i += 1) rule(0, (i / 8) * H, w, (i / 8) * H, ink(0.05));
  ctx.setLineDash([5, 6]);
  rule(0, limit, w, limit, ink(0.6), 1.4);
  ctx.setLineDash([]);

  // 4. The subject. Ink for normal, orange only for the point being made.
  const y = (x: number) => {
    const climb = H * lerp(0.62, 0.12, step(x, 0.18, 0.6));
    return lerp(climb, H * 0.58, step(x, 0.62, 0.84)) + Math.sin(x * 60) * 3 + Math.sin(x * 23) * 5;
  };
  for (const [colour, from, to] of [[INK, limit, H], [HOT, 0, limit]] as const) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, from, w, to - from);
    ctx.clip();
    ctx.beginPath();
    for (let i = 0; i <= 240 * drawn; i += 1) {
      const x = i / 240;
      if (i) ctx.lineTo(x * w, y(x));
      else ctx.moveTo(x * w, y(x));
    }
    ctx.strokeStyle = colour;
    ctx.lineWidth = wide ? 2.4 : 1.8;
    ctx.lineJoin = "round";
    ctx.stroke();
    ctx.restore();
  }

  // 5. Few words, attached to the mark they explain.
  chip("Heater eased back", w * 0.62, H * 0.84, wide ? 14 : 11, HOT, "#FFFFFF", fixed);
  rule(0, H, w, H, ink(0.5));
  type(size);
  ctx.fillStyle = MUTED;
  ctx.fillText("06:00", 0, h - 8);
  ctx.textAlign = "right";
  ctx.fillText("14:00", w, h - 8);
  ctx.textAlign = "left";
};
