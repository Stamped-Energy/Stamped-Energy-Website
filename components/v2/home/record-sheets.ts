/**
 * Six shop-floor records. Each starts as a flat strip with its own start and its own scale, because each is kept by a
 * different team. `k` runs from 0 (its own scale) to 1 (the shared clock), and every mark slides level to its true time.
 * All entries are examples.
 */
import { clamp, lerp, smootherstep } from "@/lib/motion/scroll-curve";

import { chance } from "./decisions/brush";

export type Rect = { x: number; y: number; w: number; h: number };
type Kind = "chart" | "register" | "meter" | "book" | "lab" | "cards";
/** `from` and `long` are fractions of the shared clock: where the strip starts, and how far it runs. */
export type RecordSheet = { kind: Kind; name: string; from: number; long: number };

export const SHEETS: readonly RecordSheet[] = [
  { kind: "chart", name: "Heater chart", from: -0.05, long: 0.7 },
  { kind: "register", name: "Stop register", from: 0.16, long: 0.9 },
  { kind: "meter", name: "Energy meter", from: -0.02, long: 0.58 },
  { kind: "book", name: "Handover book", from: 0.05, long: 1.04 },
  { kind: "lab", name: "Lab sheet", from: 0.27, long: 0.8 },
  { kind: "cards", name: "Load cards", from: 0.09, long: 0.56 },
];

/** One shift, six in the morning to two in the afternoon. The marked stretch is where all six records move. */
const HOURS = 8;
const MARK = [0.655, 0.775] as const;
const inMark = (t: number) => t > MARK[0] && t < MARK[1];

const STOPS = [
  [0.09, 0.07, "Die change"],
  [0.29, 0.03, "Scale cleaning"],
  [0.44, 0.025, "Gauge check"],
  [0.67, 0.1, "Press fault"],
  [0.86, 0.045, "Die change"],
] as const;
const LAB = [58.4, 58.9, 58.1, 58.6, 58.8, 58.3, 58.7, 58.5, 55.2, 54.6, 57.9, 58.4];
const LAB_AT = [0.05, 0.13, 0.21, 0.3, 0.38, 0.46, 0.54, 0.61, 0.69, 0.745, 0.85, 0.94];
/** What the shift in charge wrote, and when. A narrow strip keeps only the ones marked true. */
const NOTES = [
  [0.02, "Took over, all ok", true],
  [0.135, "Die 4 fitted", false],
  [0.245, "Scale on billets", false],
  [0.385, "Gauge ok", true],
  [0.5, "Tray 4 short by 2", false],
  [0.66, "Press tripped", true],
  [0.735, "Heater left on", false],
  [0.85, "Restarted 12:10", false],
] as const;
const CARDS = [0.07, 0.24, 0.41, 0.56, 0.71, 0.88];
/** The heater holds its setting in small steps. When the press stops, heat climbs, then comes back down. */
const SAMPLES = 96;
const heat = (i: number) => {
  const t = i / SAMPLES;
  const climb = t < 0.672 ? 0 : t < 0.71 ? (t - 0.672) / 0.038 : clamp(1 - (t - 0.725) / 0.05);
  return 0.66 + (Math.round(chance(i >> 1, 4) * 3) - 1.5) * 0.06 - climb * 0.56;
};
const load = (i: number, n: number) => (inMark((i + 0.5) / n) ? 0.2 + chance(i, 3) * 0.07 : 0.66 + chance(i, 3) * 0.2 + (i % 7 < 2 ? 0.12 : 0));

const INK = "#0B0E11";
const MUTED = "#475569";
const HOT = "#F75440";
/** Width of the name beside each row. A narrow row carries its name on top instead. */
const LABEL = 190;

export function drawSheet(
  ctx: CanvasRenderingContext2D,
  sheet: RecordSheet,
  row: Rect,
  /** `k` 0 to 1 as above, `slide` is how far the strip still has to come in from the side, in pixels. */
  o: { k: number; slide: number; font: string; wide: boolean; labels: number; lit: number },
) {
  const { k, font, wide } = o;
  const name = wide ? LABEL : 0;
  const x0 = lerp(row.x + sheet.from * row.w + o.slide, row.x, k);
  const full = lerp(sheet.long, 1, k) * (row.w - name);
  const X = (t: number) => x0 + name + t * full;
  const [top, tall] = wide ? [row.y + row.h * 0.16, row.h * 0.68] : [row.y + row.h * 0.36, row.h * 0.52];
  const base = top + tall;
  const own = 1 - smootherstep((k - 0.4) / 0.6);
  const colourAt = (t: number) => (inMark(t) && o.lit > 0.5 ? HOT : INK);
  const type = (size: number) => {
    ctx.font = `500 ${size}px ${font}`;
  };

  ctx.save();
  const alpha = ctx.globalAlpha;
  ctx.textBaseline = "middle";
  ctx.textAlign = "left";

  // The strip, with its own scale along the foot.
  if (own > 0.01) {
    ctx.globalAlpha = alpha * own;
    ctx.fillStyle = "#F6F6F7";
    ctx.fillRect(x0, row.y + 3, name + full, row.h - 6);
    ctx.fillStyle = INK;
    if (wide) ctx.fillRect(x0, row.y + 3, LABEL - 24, row.h - 6);
    else ctx.fillRect(x0, row.y + 3, full, 1.5);
  }
  const [lx, ly, size] = wide ? [x0 + lerp(18, 0, k), row.y + row.h / 2, 16] : [Math.max(12, x0 + lerp(8, 0, k)), row.y + row.h * 0.19, 11.5];
  type(size);
  ctx.globalAlpha = alpha * o.labels;
  // White on its black end, then ink on the shared row.
  ctx.fillStyle = wide && own > 0.5 ? "#FFFFFF" : INK;
  ctx.fillText(sheet.name, lx, ly);
  ctx.globalAlpha = alpha;

  if (sheet.kind === "chart") {
    const trace = (from: number, to: number, colour: string, width: number) => {
      ctx.beginPath();
      ctx.moveTo(X(from / SAMPLES), top + heat(from) * tall);
      for (let i = from + 1; i <= to; i += 1) {
        ctx.lineTo(X(i / SAMPLES), top + heat(i - 1) * tall);
        ctx.lineTo(X(i / SAMPLES), top + heat(i) * tall);
      }
      ctx.strokeStyle = colour;
      ctx.lineWidth = width;
      ctx.stroke();
    };
    trace(0, SAMPLES, INK, wide ? 2.4 : 1.6);
    const [a, b] = [Math.ceil(MARK[0] * SAMPLES), Math.floor(MARK[1] * SAMPLES)];
    if (o.lit > 0.02) trace(a, Math.round(lerp(a, b, o.lit)), HOT, wide ? 3.4 : 2.4);
  }
  if (sheet.kind === "register")
    STOPS.forEach(([t, long, why]) => {
      ctx.fillStyle = colourAt(t + long / 2);
      ctx.fillRect(X(t), top, long * full, tall);
      if (!wide) return;
      type(14);
      ctx.fillStyle = MUTED;
      ctx.fillText(why, X(t + long) + 9, row.y + row.h / 2);
    });
  if (sheet.kind === "meter") {
    const n = wide ? 48 : 32;
    for (let i = 0; i < n; i += 1) {
      const v = load(i, n) * tall;
      ctx.fillStyle = colourAt((i + 0.5) / n);
      ctx.fillRect(X(i / n), base - v, (full / n) * 0.62, v);
    }
  }
  if (sheet.kind === "book")
    NOTES.forEach(([t, words, short], i) => {
      if (!wide && !short) return;
      type(wide ? 14.5 : 11.5);
      ctx.fillStyle = colourAt(t + 0.01);
      const y = wide ? row.y + row.h * (i % 2 ? 0.7 : 0.32) : top + tall * 0.5;
      ctx.fillRect(X(t), y - (wide ? 8 : 6), 2, wide ? 16 : 12);
      ctx.fillText(words, X(t) + 8, y);
    });
  if (sheet.kind === "lab")
    LAB.forEach((v, i) => {
      const t = LAB_AT[i];
      ctx.fillStyle = colourAt(t);
      if (wide) {
        type(17);
        ctx.fillText(v.toFixed(1), X(t) - 16, row.y + row.h / 2);
        return;
      }
      ctx.fillRect(X(t) - 3.5, top + tall * clamp(0.12 + (58.9 - v) * 0.19, 0, 0.9) - 1, 7, 7);
    });
  if (sheet.kind === "cards")
    CARDS.forEach((t, i) => {
      const half = wide ? 30 : 13;
      ctx.fillStyle = colourAt(t);
      ctx.fillRect(X(t) - half, top, half * 2, tall);
      type(wide ? 17 : 12);
      ctx.fillStyle = "#FFFFFF";
      ctx.textAlign = "center";
      ctx.fillText(String(i + 1), X(t), top + tall / 2 + 1);
      ctx.textAlign = "left";
    });
  ctx.restore();
}

/** The hours the rows share, drawn behind them. */
export function drawClock(ctx: CanvasRenderingContext2D, box: Rect, rows: number, o: { font: string; wide: boolean; show: number; labels: number; lit: number }) {
  if (o.show <= 0.01) return;
  const x0 = box.x + (o.wide ? LABEL : 0);
  const w = box.x + box.w - x0;
  ctx.save();
  const base = ctx.globalAlpha;
  ctx.globalAlpha = base * o.show;
  ctx.fillStyle = `rgba(247,84,64,${(0.1 * o.lit).toFixed(3)})`;
  ctx.fillRect(x0 + MARK[0] * w, box.y, (MARK[1] - MARK[0]) * w * o.lit, box.h);
  ctx.strokeStyle = "rgba(11,14,17,0.13)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let i = 0; i <= rows; i += 1) {
    ctx.moveTo(box.x, box.y + (i / rows) * box.h);
    ctx.lineTo(box.x + box.w, box.y + (i / rows) * box.h);
  }
  for (let i = 0; i <= HOURS; i += 1) {
    ctx.moveTo(x0 + (i / HOURS) * w, box.y - 6);
    ctx.lineTo(x0 + (i / HOURS) * w, box.y + box.h);
  }
  ctx.stroke();
  ctx.globalAlpha = base * o.show * o.labels;
  ctx.font = `500 ${o.wide ? 14 : 11}px ${o.font}`;
  ctx.fillStyle = MUTED;
  ctx.textBaseline = "alphabetic";
  for (let i = 0; i < HOURS; i += o.wide ? 1 : 2) ctx.fillText(`${String(6 + i).padStart(2, "0")}:00`, x0 + (i / HOURS) * w + (i || o.wide ? 5 : 0), box.y - 10);
  ctx.restore();
}
