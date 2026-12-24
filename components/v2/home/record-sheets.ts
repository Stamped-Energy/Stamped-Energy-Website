/**
 * Six shop-floor records. Each starts as its own flat card, set out the way that record is kept: a trace, a list, bars,
 * notes, a table, numbered trays. First every card closes to the height of its own row (`flat`), then each opens out along
 * the shared clock (`open`) and its marks go level to their true times. The rows of a line of cards fill exactly the
 * height of that line, so no card ever crosses another. All entries are examples.
 */
import { clamp, lerp, smootherstep } from "@/lib/motion/scroll-curve";

import { chance } from "./decisions/brush";

export type Rect = { x: number; y: number; w: number; h: number };
type Kind = "chart" | "register" | "meter" | "book" | "lab" | "cards";
/** Where the card stands, on a grid of twelve columns: two lines of cards on a wide screen, three on a narrow one. */
type Slot = readonly [column: number, line: number, columns: number];
export type RecordSheet = { kind: Kind; name: string; wide: Slot; small: Slot };

export const SHEETS: readonly RecordSheet[] = [
  { kind: "chart", name: "Heater chart", wide: [0, 0, 5], small: [0, 0, 7] },
  { kind: "register", name: "Stop register", wide: [5, 0, 4], small: [7, 0, 5] },
  { kind: "meter", name: "Energy meter", wide: [9, 0, 3], small: [0, 1, 5] },
  { kind: "book", name: "Handover book", wide: [0, 1, 4], small: [5, 1, 7] },
  { kind: "lab", name: "Lab sheet", wide: [4, 1, 3], small: [0, 2, 6] },
  { kind: "cards", name: "Load cards", wide: [7, 1, 5], small: [6, 2, 6] },
];
export function cardOf(sheet: RecordSheet, box: Rect, wide: boolean): Rect {
  const [column, line, columns] = wide ? sheet.wide : sheet.small;
  const lines = wide ? 2 : 3;
  const gap = wide ? 16 : 8;
  const [cw, ch] = [(box.w + gap) / 12, (box.h + gap) / lines];
  return { x: box.x + column * cw, y: box.y + line * ch, w: columns * cw - gap, h: ch - gap };
}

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
/** What the shift in charge wrote, and when. A narrow screen keeps only the ones marked true. */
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
  card: Rect,
  row: Rect,
  o: { flat: number; open: number; font: string; wide: boolean; labels: number; lit: number },
) {
  const { flat, open, font, wide } = o;
  const name = wide ? LABEL : 0;
  const pad = wide ? 20 : 10;
  const head = wide ? 52 : 30;
  // The same plot on the card (n) and on the row (a).
  // As the card closes, its plot moves clear of the name.
  const left = lerp(pad, wide ? LABEL - 24 : pad, smootherstep(flat / 0.45));
  const n = { x: card.x + left, y: card.y + head, w: card.w - left - pad, h: card.h - head - pad };
  const a = { x: row.x + name, y: row.y + row.h * (wide ? 0.16 : 0.36), w: row.w - name, h: row.h * (wide ? 0.68 : 0.52) };
  /** From a place on the card to a time on the clock. */
  const X = (from: number, t: number) => lerp(from, a.x + t * a.w, open);
  /** Words leave while the lines of a card close up, and come back once there is room beside each other. */
  const words = Math.max(1 - smootherstep(flat / 0.4), smootherstep((open - 0.45) / 0.45));
  const middle = a.y + a.h / 2;
  const colourAt = (t: number) => (inMark(t) && o.lit > 0.5 ? HOT : INK);
  const type = (size: number) => {
    ctx.font = `500 ${size}px ${font}`;
  };

  ctx.save();
  const alpha = ctx.globalAlpha;
  ctx.textBaseline = "middle";
  ctx.textAlign = "left";

  // The card: a flat plate with a ruled top. It opens out into the row and clears.
  const own = 1 - smootherstep((open - 0.3) / 0.6);
  if (own > 0.01) {
    const [x, y, w, h] = [lerp(card.x, row.x, open), lerp(card.y, row.y + 3, flat), lerp(card.w, row.w, open), lerp(card.h, row.h - 6, flat)];
    ctx.globalAlpha = alpha * own;
    ctx.fillStyle = "#F6F6F7";
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = INK;
    ctx.fillRect(x, y, w, wide ? 2 : 1.5);
  }
  ctx.globalAlpha = alpha * o.labels;
  type(lerp(wide ? 18 : 12.5, wide ? 16 : 11.5, flat));
  ctx.fillStyle = INK;
  ctx.fillText(sheet.name, lerp(card.x + pad, row.x, open), lerp(card.y + head * 0.52, wide ? row.y + row.h / 2 : row.y + row.h * 0.22, flat));
  ctx.globalAlpha = alpha;

  if (sheet.kind === "chart") {
    const trace = (from: number, to: number, colour: string, width: number) => {
      const at = (i: number, j: number) => [X(n.x + (i / SAMPLES) * n.w, i / SAMPLES), lerp(n.y + heat(j) * n.h, a.y + heat(j) * a.h, flat)] as const;
      ctx.beginPath();
      ctx.moveTo(...at(from, from));
      for (let i = from + 1; i <= to; i += 1) {
        ctx.lineTo(...at(i, i - 1));
        ctx.lineTo(...at(i, i));
      }
      ctx.strokeStyle = colour;
      ctx.lineWidth = width;
      ctx.stroke();
    };
    trace(0, SAMPLES, INK, wide ? 2.4 : 1.6);
    const [m0, m1] = [Math.ceil(MARK[0] * SAMPLES), Math.floor(MARK[1] * SAMPLES)];
    if (o.lit > 0.02) trace(m0, Math.round(lerp(m0, m1, o.lit)), HOT, wide ? 3.4 : 2.4);
  }
  if (sheet.kind === "register")
    STOPS.forEach(([t, long, why], i) => {
      // On the card, a list with a block as long as the stop. On the clock, the block is where the stop was.
      const cell = n.h / STOPS.length;
      const y = lerp(n.y + (i + 0.5) * cell, middle, flat);
      const [x, w, h] = [X(lerp(n.x, n.x + t * n.w, flat), t), lerp(long * n.w * lerp(2.4, 1, flat), long * a.w, open), lerp(cell * 0.56, a.h, flat)];
      ctx.fillStyle = colourAt(t + long / 2);
      ctx.fillRect(x, y - h / 2, w, h);
      type(wide ? lerp(16, 14, flat) : 11.5);
      ctx.globalAlpha = alpha * (wide || flat < 1 ? words : 0);
      ctx.fillStyle = MUTED;
      ctx.fillText(why, lerp(n.x + n.w * 0.32, a.x + (t + long) * a.w + 9, open), y);
      ctx.globalAlpha = alpha;
    });
  if (sheet.kind === "meter") {
    const count = wide ? 48 : 32;
    for (let i = 0; i < count; i += 1) {
      const v = load(i, count) * lerp(n.h, a.h, flat);
      ctx.fillStyle = colourAt((i + 0.5) / count);
      ctx.fillRect(X(n.x + (i / count) * n.w, i / count), lerp(n.y + n.h, a.y + a.h, flat) - v, (lerp(n.w, a.w, open) / count) * 0.62, v);
    }
  }
  if (sheet.kind === "book") {
    const kept = NOTES.filter(([, , short]) => wide || short);
    const [across, lines] = wide ? [2, 4] : [1, 3];
    kept.forEach(([t, note], i) => {
      type(wide ? lerp(16, 14.5, flat) : lerp(12.5, 11.5, flat));
      ctx.fillStyle = colourAt(t + 0.01);
      const x = X(lerp(n.x + Math.floor(i / lines) * (n.w / across), n.x + t * n.w, flat), t);
      const y = lerp(n.y + ((i % lines) + 0.5) * (n.h / lines), wide ? row.y + row.h * (i % 2 ? 0.7 : 0.32) : middle, flat);
      ctx.fillRect(x, y - (wide ? 8 : 6), 2, wide ? 16 : 12);
      ctx.globalAlpha = alpha * words;
      ctx.fillText(note, x + 8, y);
      ctx.globalAlpha = alpha;
    });
  }
  if (sheet.kind === "lab")
    LAB.forEach((v, i) => {
      const t = LAB_AT[i];
      const x = X(lerp(n.x + (i % 3) * (n.w / 3), n.x + t * n.w, flat), t);
      const y = n.y + (Math.floor(i / 3) + 0.5) * (n.h / 4);
      ctx.fillStyle = colourAt(t);
      type(wide ? lerp(20, 17, flat) : 13);
      // Where there is no room for figures, each one is a mark at its height. A narrow row keeps the marks.
      ctx.globalAlpha = alpha * (wide || flat < 1 ? words : 0);
      ctx.fillText(v.toFixed(1), x - (wide ? 16 * open : 0), lerp(y, wide ? row.y + row.h / 2 : middle, flat));
      ctx.globalAlpha = alpha * (wide ? 1 - words : 1) * smootherstep((flat - 0.5) / 0.5);
      ctx.fillRect(x - 3.5, lerp(y, a.y + a.h * clamp(0.12 + (58.9 - v) * 0.19, 0, 0.9), flat) - 1, 7, 7);
      ctx.globalAlpha = alpha;
    });
  if (sheet.kind === "cards")
    CARDS.forEach((t, i) => {
      const cell = n.w / CARDS.length;
      const half = wide ? 30 : 13;
      const [w, h] = [lerp(cell * 0.86, half * 2, open), lerp(n.h, a.h, flat)];
      const [x, y] = [lerp(n.x + i * cell, a.x + t * a.w - half, open), lerp(n.y, a.y, flat)];
      ctx.fillStyle = colourAt(t);
      ctx.fillRect(x, y, w, h);
      type(wide ? lerp(24, 17, flat) : 12.5);
      ctx.fillStyle = "#FFFFFF";
      ctx.textAlign = "center";
      ctx.fillText(String(i + 1), x + w / 2, y + h / 2 + 1);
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
