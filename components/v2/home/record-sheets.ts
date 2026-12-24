/**
 * Six shop-floor records drawn as paper, and the same records drawn as rows on one clock.
 * `k` runs from 0 (the loose sheet) to 1 (the row): every mark on the paper travels to its own time.
 * All entries are examples.
 */
import { clamp, lerp, smootherstep } from "@/lib/motion/scroll-curve";

import { chance, wander } from "./decisions/brush";

export type Rect = { x: number; y: number; w: number; h: number; r?: number };
type Kind = "chart" | "register" | "meter" | "book" | "lab" | "cards";
export type RecordSheet = { kind: Kind; name: string; source: string; wide: Rect; small: Rect };

/** Loose positions are fractions of the stage; `r` is in degrees. */
export const SHEETS: readonly RecordSheet[] = [
  { kind: "chart", name: "Heater chart", source: "Chart recorder", wide: { x: 0.035, y: 0.36, w: 0.27, h: 0.43, r: -5 }, small: { x: 0.03, y: 0.262, w: 0.62, h: 0.2, r: -5 } },
  { kind: "cards", name: "Load cards", source: "Kept at the furnace", wide: { x: 0.715, y: 0.52, w: 0.25, h: 0.34, r: -5 }, small: { x: 0.46, y: 0.715, w: 0.5, h: 0.15, r: 5 } },
  { kind: "book", name: "Handover book", source: "Shift in charge", wide: { x: 0.43, y: 0.32, w: 0.3, h: 0.36, r: -3 }, small: { x: 0.34, y: 0.555, w: 0.62, h: 0.18, r: -4 } },
  { kind: "meter", name: "Energy meter", source: "Sub-meter, press line", wide: { x: 0.735, y: 0.12, w: 0.235, h: 0.33, r: 5 }, small: { x: 0.04, y: 0.455, w: 0.52, h: 0.17, r: 3 } },
  { kind: "register", name: "Stop register", source: "Line register", wide: { x: 0.245, y: 0.45, w: 0.22, h: 0.42, r: 4 }, small: { x: 0.42, y: 0.335, w: 0.54, h: 0.22, r: 5 } },
  { kind: "lab", name: "Lab sheet", source: "Quality lab", wide: { x: 0.485, y: 0.59, w: 0.22, h: 0.31, r: 5 }, small: { x: 0.04, y: 0.665, w: 0.5, h: 0.17, r: -4 } },
];

/** One shift, six in the morning to two in the afternoon. The marked stretch is where all six records move. */
const HOURS = 8;
const MARK = [0.655, 0.775] as const;
const inMark = (t: number) => t > MARK[0] && t < MARK[1];

const STOPS = [
  [0.09, 0.07, "06:43", "Die change"],
  [0.29, 0.03, "08:19", "Scale cleaning"],
  [0.44, 0.025, "09:31", "Gauge check"],
  [0.67, 0.1, "11:22", "Press fault"],
  [0.86, 0.045, "12:53", "Die change"],
] as const;
const LAB = [58.4, 58.9, 58.1, 58.6, 58.8, 58.3, 58.7, 58.5, 55.2, 54.6, 57.9, 58.4];
const labTime = (i: number) => [0.05, 0.13, 0.21, 0.3, 0.38, 0.46, 0.54, 0.61, 0.69, 0.745, 0.85, 0.94][i];
/** What the shift in charge wrote, and when. A narrow row keeps only the ones marked true. */
const NOTES = [
  [0.02, "Took over, all ok", true],
  [0.135, "Die 4 fitted", false],
  [0.245, "Scale on billets", false],
  [0.385, "Gauge ok", true],
  [0.5, "Tray 4 short by 2", false],
  [0.655, "Press tripped", true],
  [0.735, "Heater left on", false],
  [0.85, "Restarted 12:10", false],
] as const;
const CARDS = [0.07, 0.24, 0.41, 0.56, 0.71, 0.88];
/** A controlled heater hunts around its setting. When the press stops, heat climbs fast and drains away slowly. */
const heat = (t: number) => {
  const since = t - 0.672;
  const climb = since < 0 ? 0 : (1 - Math.exp(-since / 0.018)) * Math.exp(-Math.max(0, since - 0.05) / 0.03);
  return 0.54 + wander(t * 26, 4) * 0.13 - climb * 0.42;
};
const load = (i: number, n: number) => (inMark((i + 0.5) / n) ? 0.2 + chance(i, 3) * 0.07 : 0.6 + chance(i, 3) * 0.24 + (i % 7 < 2 ? 0.12 : 0));

const INK = "#0B0E11";
const MUTED = "#475569";
/** Ball-point ink. */
const PEN = "#1E2F55";

export function drawSheet(
  ctx: CanvasRenderingContext2D,
  sheet: RecordSheet,
  loose: Rect,
  row: Rect,
  o: { k: number; font: string; wide: boolean; labels: number; lit: number; hand: string },
) {
  const { k, font, wide, hand } = o;
  const [w, h] = [lerp(loose.w, row.w, k), lerp(loose.h, row.h, k)];
  const paper = 1 - smootherstep((k - 0.35) / 0.5);
  const print = 1 - smootherstep(k / 0.55);
  const pad = wide ? 20 : 11;
  const head = wide ? 56 : 28;
  const labelW = wide ? 190 : 0;
  // The same plot on the paper (n) and on the row (a).
  const n = { x: pad, y: head, w: loose.w - pad * 2, h: loose.h - head - pad };
  const a = wide ? { x: labelW, y: row.h * 0.14, w: row.w - labelW, h: row.h * 0.72 } : { x: 0, y: row.h * 0.34, w: row.w, h: row.h * 0.54 };
  const at = (nx: number, ny: number, ax: number, ay: number) => [lerp(nx, ax, k), lerp(ny, ay, k)] as const;
  const type = (size: number, weight = 500) => {
    ctx.font = `${weight} ${size}px ${font}`;
  };
  const write = (text: string, x: number, y: number, size: number, colour = PEN, turn = 0) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(turn);
    ctx.font = `400 ${size}px ${hand}`;
    ctx.fillStyle = colour;
    ctx.textAlign = "left";
    ctx.fillText(text, 0, 0);
    ctx.restore();
  };
  const rule = (x0: number, y0: number, x1: number, y1: number, colour: string, width = 1) => {
    ctx.strokeStyle = colour;
    ctx.lineWidth = width;
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.lineTo(x1, y1);
    ctx.stroke();
  };
  const colourAt = (t: number) => (inMark(t) && o.lit > 0.5 ? "#F75440" : INK);

  ctx.save();
  ctx.translate(lerp(loose.x + loose.w / 2, row.x + row.w / 2, k), lerp(loose.y + loose.h / 2, row.y + row.h / 2, k));
  ctx.rotate((((loose.r ?? 0) * Math.PI) / 180) * (1 - k));
  ctx.translate(-w / 2, -h / 2);
  ctx.textBaseline = "middle";
  ctx.textAlign = "left";

  if (paper > 0.01) {
    ctx.save();
    ctx.globalAlpha = paper;
    ctx.shadowColor = "rgba(11,14,17,0.22)";
    ctx.shadowBlur = 7;
    ctx.shadowOffsetY = 2;
    ctx.fillStyle = "#FFFFFF";
    ctx.beginPath();
    ctx.roundRect(0, 0, w, h, 5);
    ctx.fill();
    ctx.shadowColor = "transparent";
    ctx.strokeStyle = "rgba(11,14,17,0.16)";
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.restore();
  }

  // What is printed on the paper itself. It goes as the sheet turns into a row.
  if (print > 0.01) {
    ctx.save();
    ctx.globalAlpha = print;
    ctx.beginPath();
    ctx.roundRect(0, 0, w, h, 5);
    ctx.clip();
    const faint = "rgba(11,14,17,0.11)";
    if (sheet.kind === "chart") {
      for (let x = 0; x <= 24; x += 1) rule(n.x + (x / 24) * n.w, n.y, n.x + (x / 24) * n.w, n.y + n.h, x % 6 ? "rgba(11,14,17,0.07)" : "rgba(11,14,17,0.18)");
      for (let y = 0; y <= 10; y += 1) rule(n.x, n.y + (y / 10) * n.h, n.x + n.w, n.y + (y / 10) * n.h, y % 5 ? "rgba(11,14,17,0.07)" : "rgba(11,14,17,0.18)");
      ctx.fillStyle = "rgba(11,14,17,0.2)";
      for (let x = pad; x < w - 6; x += wide ? 22 : 14) {
        ctx.beginPath();
        ctx.arc(x, h - pad * 0.45, wide ? 3 : 1.8, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    if (sheet.kind === "register") {
      rule(n.x, n.y, n.x + n.w, n.y, INK, 1.4);
      for (let i = 1; i <= 8; i += 1) rule(n.x, n.y + (i / 8) * n.h, n.x + n.w, n.y + (i / 8) * n.h, faint);
      rule(n.x + n.w * 0.25, n.y, n.x + n.w * 0.25, n.y + n.h, faint);
      const size = wide ? 17 : 11;
      STOPS.forEach(([, dur, time, why], i) => {
        const y = n.y + ((i + 0.56) / 8) * n.h + (chance(i, 8) - 0.5) * 4;
        write(time, n.x + 1, y, size, PEN, (chance(i, 9) - 0.5) * 0.05);
        write(why, n.x + n.w * 0.25 + 9 + chance(i, 7) * 5, y, size, PEN, (chance(i, 6) - 0.6) * 0.05);
        if (wide) write(`${Math.round(dur * 480)} min`, n.x + n.w - 52, y, size, PEN, (chance(i, 5) - 0.5) * 0.06);
      });
    }
    if (sheet.kind === "book") {
      const fold = ctx.createLinearGradient(w * 0.485, 0, w * 0.515, 0);
      fold.addColorStop(0, "rgba(11,14,17,0)");
      fold.addColorStop(0.5, "rgba(11,14,17,0.16)");
      fold.addColorStop(1, "rgba(11,14,17,0)");
      ctx.fillStyle = fold;
      ctx.fillRect(w * 0.485, 0, w * 0.03, h);
      for (let i = 1; i <= 8; i += 1) rule(0, n.y + (i / 8) * n.h, w, n.y + (i / 8) * n.h, faint);
    }
    if (sheet.kind === "lab") {
      for (let i = 0; i <= 4; i += 1) rule(n.x, n.y + (i / 4) * n.h, n.x + n.w, n.y + (i / 4) * n.h, i ? faint : INK, i ? 1 : 1.4);
      for (let i = 1; i < 3; i += 1) rule(n.x + (i / 3) * n.w, n.y, n.x + (i / 3) * n.w, n.y + n.h, faint);
      LAB.forEach((v, i) => {
        const x = n.x + ((i % 3) / 3) * n.w + (wide ? 18 : 11) + chance(i, 2) * 6;
        const y = n.y + ((Math.floor(i / 3) + 0.56) / 4) * n.h + (chance(i, 4) - 0.5) * 5;
        write(v.toFixed(1), x, y, wide ? 20 : 12.5, PEN, (chance(i, 3) - 0.5) * 0.09);
        if (v > 56) return;
        // The lab rings what it does not like.
        ctx.strokeStyle = "#F75440";
        ctx.lineWidth = wide ? 1.8 : 1.3;
        ctx.beginPath();
        const [rx, ry] = wide ? [28, 15] : [17, 9.5];
        for (let q = 0; q <= 40; q += 1) {
          const a0 = -0.9 + (q / 40) * 6.9;
          const out = 1 + (q / 40 - 0.5) * 0.14;
          const [ex, ey] = [x + rx * 0.68 + Math.cos(a0) * rx * out, y - 1 + Math.sin(a0) * ry * out];
          if (q) ctx.lineTo(ex, ey);
          else ctx.moveTo(ex, ey);
        }
        ctx.stroke();
      });
    }
    if (sheet.kind === "meter") rule(n.x, n.y + n.h, n.x + n.w, n.y + n.h, INK, 1.4);
    ctx.restore();
  }

  // Name of the record: heading on the paper, label on the row.
  ctx.save();
  ctx.globalAlpha *= k > 0.5 ? o.labels : 1;
  ctx.fillStyle = INK;
  type(lerp(wide ? 18 : 12, wide ? 16 : 11.5, k));
  const [lx, ly] = at(pad, wide ? 25 : 15, 0, wide ? row.h * 0.5 : row.h * 0.16);
  ctx.fillText(sheet.name, lx, ly);
  if (wide && print > 0.01) {
    ctx.globalAlpha = print;
    type(13, 400);
    ctx.fillStyle = MUTED;
    ctx.textAlign = "right";
    ctx.fillText(sheet.source, w - pad, 26);
  }
  ctx.restore();

  // The marks themselves.
  if (sheet.kind === "chart") {
    const trace = (from: number, to: number, colour: string, width: number) => {
      ctx.beginPath();
      for (let i = 0; i <= 420; i += 1) {
        const t = lerp(from, to, i / 420);
        const [x, y] = at(n.x + t * n.w, n.y + heat(t) * n.h, a.x + t * a.w, a.y + heat(t) * a.h);
        if (i) ctx.lineTo(x, y);
        else ctx.moveTo(x, y);
      }
      ctx.strokeStyle = colour;
      ctx.lineWidth = width;
      ctx.lineJoin = "round";
      ctx.stroke();
    };
    trace(0, 1, INK, wide ? 2 : 1.4);
    if (o.lit > 0.02) trace(MARK[0], lerp(MARK[0], MARK[1], o.lit), "#F75440", wide ? 3 : 2.2);
  }
  if (sheet.kind === "register") {
    STOPS.forEach(([t, dur], i) => {
      const cell = n.h / 8;
      const [x, y] = at(n.x + n.w - (wide ? 34 : 20), n.y + (i + 0.5) * cell, a.x + t * a.w, a.y + a.h / 2);
      const bw = lerp(wide ? 34 : 20, dur * a.w, k);
      const bh = lerp(Math.min(cell * 0.4, 9), a.h * 0.86, k);
      // On paper the length is written in minutes. On the clock it is drawn.
      ctx.save();
      ctx.globalAlpha *= smootherstep((k - 0.2) / 0.4);
      ctx.fillStyle = colourAt(t + dur / 2);
      ctx.fillRect(x, y - bh / 2, bw, bh);
      ctx.restore();
    });
  }
  if (sheet.kind === "meter") {
    const count = wide ? 40 : 28;
    for (let i = 0; i < count; i += 1) {
      const v = load(i, count);
      const t = i / count;
      const [x, y] = at(n.x + t * n.w, n.y + n.h, a.x + t * a.w, a.y + a.h);
      const bh = v * lerp(n.h, a.h, k);
      ctx.fillStyle = colourAt(t + 0.5 / count);
      ctx.fillRect(x, y - bh, (lerp(n.w, a.w, k) / count) * 0.6, bh);
    }
  }
  if (sheet.kind === "book") {
    NOTES.forEach(([t, words, short], i) => {
      const half = loose.w / 2;
      const [x, y] = at((i % 2) * half + pad + chance(i, 11) * 8, n.y + (Math.floor(i / 2) * 2 + 0.66) * (n.h / 8), a.x + t * a.w, a.y + a.h * (wide && i % 2 ? 0.74 : 0.36));
      ctx.save();
      if (!wide && !short) ctx.globalAlpha *= 1 - smootherstep(k / 0.6);
      // The last note of the shift ends at the edge of the row.
      ctx.font = `400 ${wide ? 16 : 10.5}px ${hand}`;
      const over = Math.max(0, a.x + t * a.w + ctx.measureText(words).width - (a.x + a.w)) * k;
      write(words, x - over, y, wide ? lerp(20, 16, k) : lerp(12, 10.5, k), colourAt(t + 0.01) === INK ? PEN : "#F75440", (chance(i, 12) - 0.6) * 0.07 * (1 - k));
      ctx.restore();
    });
  }
  if (sheet.kind === "lab") {
    LAB.forEach((v, i) => {
      const t = labTime(i);
      const [x, y] = at(n.x + ((i % 3) / 3) * n.w + (wide ? 12 : 7), n.y + ((Math.floor(i / 3) + 0.5) / 4) * n.h, a.x + t * a.w, a.y + a.h * clamp(0.3 + (58.6 - v) * 0.16, 0.05, 0.95));
      ctx.save();
      ctx.globalAlpha *= smootherstep((k - 0.2) / 0.4);
      ctx.fillStyle = colourAt(t);
      ctx.beginPath();
      ctx.arc(x, y, lerp(wide ? 4 : 2.6, wide ? 6 : 3.6, k), 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });
  }
  if (sheet.kind === "cards") {
    CARDS.forEach((t, i) => {
      const [cw, ch] = [lerp(n.w * 0.3, wide ? 54 : 24, k), lerp(n.h * 0.8, a.h * 0.96, k)];
      const [x, y] = at(n.x + i * n.w * 0.14, n.y + n.h * 0.06 + (i % 2) * n.h * 0.1, a.x + t * a.w - (wide ? 27 : 12), a.y);
      ctx.save();
      ctx.translate(x + cw / 2, y + ch / 2);
      ctx.rotate((1 - k) * (i - 2.5) * 0.045);
      ctx.translate(-cw / 2, -ch / 2);
      const hot = colourAt(t);
      // A tie-on tag: clipped corners, an eyelet, and the tray number by hand.
      const c = lerp(cw * 0.16, wide ? 9 : 5, k);
      ctx.fillStyle = "#FFFFFF";
      ctx.strokeStyle = hot === INK ? "rgba(11,14,17,0.55)" : hot;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(c, 0);
      ctx.lineTo(cw - c, 0);
      ctx.lineTo(cw, c);
      ctx.lineTo(cw, ch);
      ctx.lineTo(0, ch);
      ctx.lineTo(0, c);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      const eye = lerp(wide ? 5 : 3, wide ? 2.6 : 1.6, k);
      ctx.beginPath();
      ctx.arc(cw / 2, lerp(wide ? 15 : 9, wide ? 7 : 5, k), eye, 0, Math.PI * 2);
      ctx.stroke();
      const colour = hot === INK ? PEN : hot;
      write(String(i + 1), cw * lerp(0.2, wide ? 0.4 : 0.36, k), ch * lerp(0.42, 0.64, k), lerp(wide ? 27 : 15, wide ? 19 : 11, k), colour);
      if (print > 0.01) {
        ctx.globalAlpha *= print;
        write(`${[48, 48, 46, 48, 48, 44][i]} pcs`, cw * 0.18, ch * 0.62, wide ? 15 : 9, colour, -0.03);
        write("3307", cw * 0.18, ch * 0.79, wide ? 15 : 9, colour, 0.02);
      }
      ctx.restore();
    });
  }
  ctx.restore();
}

/** The hours the rows share, drawn behind them. */
export function drawClock(ctx: CanvasRenderingContext2D, box: Rect, rows: number, o: { font: string; wide: boolean; show: number; labels: number; lit: number }) {
  if (o.show <= 0.01) return;
  const x0 = box.x + (o.wide ? 190 : 0);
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
