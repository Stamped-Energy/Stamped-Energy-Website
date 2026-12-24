import { chance, wander } from "@/components/v2/home/decisions/brush";

/** A white or orange tag with a stem down to the point it describes. */
export function drawTag(
  ctx: CanvasRenderingContext2D,
  at: { x: number; y: number },
  text: string,
  o: { font: string; size: number; stem: number; show: number; tone: "white" | "orange" | "dark"; mark?: "cross" | "tick"; trace?: { seed: number; kind?: "line" | "stops" | "bars" | "dots" } },
) {
  if (o.show <= 0.01) return;
  ctx.save();
  ctx.globalAlpha = o.show;
  ctx.font = `500 ${o.size}px ${o.font}`;
  const pad = o.size * 0.85;
  const markW = o.mark ? o.size * 1.25 : 0;
  const w = Math.max(ctx.measureText(text).width + pad * 2 + markW, o.trace ? o.size * 9 : 0);
  const h = o.size * (o.trace ? 4.1 : 2.3);
  const rise = o.stem * o.show;
  // Stay on the drawing, however close the point is to its edge.
  const x = Math.max(8, Math.min(ctx.canvas.clientWidth - w - 8, at.x - w * 0.5));
  const y = at.y - rise - h;
  const paper = o.tone === "orange" ? "#F75440" : o.tone === "dark" ? "#0B0E11" : "#FFFFFF";
  const ink = o.tone === "white" ? "#0B0E11" : "#FFFFFF";
  ctx.strokeStyle = o.tone === "orange" || o.trace ? "#F75440" : o.tone === "white" ? "#94A3B8" : "rgba(255,255,255,0.7)";
  ctx.lineWidth = 1.25;
  ctx.beginPath();
  ctx.moveTo(at.x, at.y);
  ctx.lineTo(at.x, y + h);
  ctx.stroke();
  ctx.fillStyle = ctx.strokeStyle;
  ctx.beginPath();
  ctx.arc(at.x, at.y, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = paper;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 2);
  ctx.fill();
  if (o.tone === "white") {
    ctx.strokeStyle = "rgba(11,14,17,0.22)";
    ctx.lineWidth = 1;
    ctx.stroke();
  }
  if (o.tone === "dark") {
    ctx.strokeStyle = "rgba(255,255,255,0.55)";
    ctx.stroke();
  }
  ctx.fillStyle = ink;
  ctx.textBaseline = "middle";
  ctx.textAlign = "left";
  ctx.fillText(text, x + pad + markW, y + o.size * 1.2);
  if (o.mark) {
    const mx = x + pad + o.size * 0.35;
    const my = y + h / 2;
    const r = o.size * 0.3;
    ctx.strokeStyle = ink;
    ctx.lineWidth = 1.75;
    ctx.beginPath();
    if (o.mark === "cross") {
      ctx.moveTo(mx - r, my - r);
      ctx.lineTo(mx + r, my + r);
      ctx.moveTo(mx + r, my - r);
      ctx.lineTo(mx - r, my + r);
    } else {
      ctx.moveTo(mx - r, my);
      ctx.lineTo(mx - r * 0.2, my + r * 0.8);
      ctx.lineTo(mx + r * 1.1, my - r * 0.8);
    }
    ctx.stroke();
  }
  if (o.trace) {
    const { seed, kind = "line" } = o.trace;
    const x0 = x + pad;
    const span = w - pad * 2;
    const y0 = y + h - o.size * 1.15;
    // Each record keeps its own kind of mark.
    ctx.fillStyle = "#F75440";
    if (kind === "stops") for (const [at, long] of [[0.04, 0.09], [0.3, 0.05], [0.46, 0.22], [0.84, 0.07]]) ctx.fillRect(x0 + at * span, y0 - o.size * 0.5, long * span, o.size);
    if (kind === "bars")
      for (let n = 0; n < 16; n += 1) {
        const tall = o.size * (n > 9 && n < 13 ? 0.3 : 0.8 + chance(n, seed) * 0.6);
        ctx.fillRect(x0 + (n / 16) * span, y0 + o.size * 0.55 - tall, (span / 16) * 0.62, tall);
      }
    if (kind === "dots")
      for (let n = 0; n < 9; n += 1) {
        ctx.beginPath();
        ctx.arc(x0 + ((n + 0.4) / 9) * span, y0 + (n === 6 ? 0.5 : (chance(n, seed) - 0.7) * 0.5) * o.size, 2, 0, Math.PI * 2);
        ctx.fill();
      }
    ctx.beginPath();
    for (let n = 0; kind === "line" && n <= 46; n += 1) {
      const v = wander((n / 46) * 9, seed * 7) * 1.5;
      const py = y0 - v * o.size * 0.5;
      if (n) ctx.lineTo(x0 + (n / 46) * span, py);
      else ctx.moveTo(x0, py);
    }
    ctx.strokeStyle = "#F75440";
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }
  ctx.restore();
}
