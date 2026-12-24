import { clamp, lerp, smootherstep } from "@/lib/motion/scroll-curve";

import { chance, wander } from "./decisions/brush";

/**
 * The five results, each drawn as the record a plant would show you: a scrap tally, a machine's run strip, an output
 * chart, a half-hour meter and a dispatch register. The share that changes is always counted, never estimated by eye.
 * `done` runs 0 to 1 as the change takes effect.
 */
export type Pens = { type: string; hand: string };
type Figure = (ctx: CanvasRenderingContext2D, w: number, h: number, done: number, pens: Pens) => void;

const INK = "#0B0E11";
const PEN = "#1E2F55";
const HOT = "#F75440";
const MUTED = "#475569";
const HAIR = "rgba(11,14,17,0.14)";

const step = (p: number, from: number, to: number) => smootherstep((p - from) / (to - from));
const jog = (i: number, salt: number, by: number) => (chance(i, salt) - 0.5) * 2 * by;

const tools = (ctx: CanvasRenderingContext2D, pens: Pens) => ({
  print: (text: string, x: number, y: number, size: number, align: CanvasTextAlign = "left", colour = MUTED) => {
    ctx.font = `400 ${size}px ${pens.type}`;
    ctx.textAlign = align;
    ctx.textBaseline = "alphabetic";
    ctx.fillStyle = colour;
    ctx.fillText(text, x, y);
  },
  write: (text: string, x: number, y: number, size: number, colour = PEN, turn = 0, show = 1) => {
    if (show <= 0.01) return;
    ctx.save();
    ctx.globalAlpha *= show;
    ctx.translate(x, y);
    ctx.rotate(turn);
    ctx.font = `400 ${size}px ${pens.hand}`;
    ctx.textAlign = "left";
    ctx.textBaseline = "alphabetic";
    ctx.fillStyle = colour;
    ctx.fillText(text, 0, 0);
    ctx.restore();
  },
  line: (x0: number, y0: number, x1: number, y1: number, colour = HAIR, width = 1) => {
    ctx.strokeStyle = colour;
    ctx.lineWidth = width;
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.lineTo(x1, y1);
    ctx.stroke();
  },
});

/** Scrap: a hundred strokes across a week, in fives. Forty are never made, so they turn orange and the count is corrected. */
const TALLY = [["Mon", 22, 13], ["Tue", 17, 10], ["Wed", 24, 15], ["Thu", 16, 9], ["Fri", 21, 13]] as const;
const scrap: Figure = (ctx, w, h, done, pens) => {
  const { write, line } = tools(ctx, pens);
  const wide = w >= 720;
  const [cw, ch] = wide ? [w / 5, h] : [w, h / 5];
  const size = wide ? 24 : 16;
  TALLY.forEach(([day, before, after], d) => {
    const [ox, oy] = wide ? [d * cw, 0] : [0, d * ch];
    if (wide) line(ox, 0, ox, h);
    if (!wide || d === 0) line(0, oy, w, oy, wide ? INK : HAIR);
    const left = ox + (wide ? 18 : 0);
    write(day, left, oy + (wide ? 38 : ch * 0.64), size, PEN, jog(d, 1, 0.03));
    const gate = wide ? Math.min(74, (cw - 36) / 3) : Math.min(50, (w - 104) / 5);
    const tall = wide ? Math.min(58, h * 0.2) : ch * 0.5;
    const across = wide ? 3 : 5;
    for (let i = 0; i < before; i += 1) {
      const g = Math.floor(i / 5);
      const n = i % 5;
      const x = left + (wide ? 0 : 44) + (g % across) * gate + jog(d * 9 + g, 2, 2);
      const y = oy + (wide ? h * 0.24 + Math.floor(g / across) * (tall + h * 0.09) : (ch - tall) / 2);
      const s = d * 40 + i;
      const pitch = gate * 0.17;
      const spared = i >= after ? step(done, ((i - after) / before) * 0.7, ((i - after) / before) * 0.7 + 0.3) : 0;
      ctx.strokeStyle = spared > 0.5 ? HOT : PEN;
      ctx.globalAlpha = spared > 0.5 ? 0.85 : 1;
      ctx.lineWidth = (wide ? 3 : 2) * (0.85 + chance(s, 6) * 0.35);
      ctx.lineCap = "round";
      ctx.beginPath();
      if (n < 4) {
        const at = x + n * pitch + jog(s, 3, pitch * 0.14);
        ctx.moveTo(at + jog(s, 4, 2) + 2, y + jog(s, 5, tall * 0.06));
        ctx.quadraticCurveTo(at + jog(s, 7, 2), y + tall / 2, at + jog(s, 8, 2) - 1, y + tall + jog(s, 9, tall * 0.07));
      } else {
        ctx.moveTo(x - pitch * 0.7, y + tall * (0.78 + jog(s, 3, 0.07)));
        ctx.quadraticCurveTo(x + pitch * 1.4, y + tall * 0.5, x + pitch * 3.9, y + tall * (0.2 + jog(s, 4, 0.07)));
      }
      ctx.stroke();
      ctx.globalAlpha = 1;
    }
    // The day's count, struck out and written again.
    const [tx, ty] = wide ? [left, h - 16] : [w - 50, oy + ch * 0.64];
    write(String(before), tx, ty, size * (wide ? 1.35 : 1.1), PEN, jog(d, 11, 0.04));
    const fix = step(done, 0.72 + d * 0.03, 0.82 + d * 0.03);
    if (fix > 0) {
      const long = size * (wide ? 1.6 : 1.3);
      line(tx - 3, ty - size * 0.35, tx - 3 + long * fix, ty - size * (0.35 + 0.12 * fix), HOT, wide ? 2.5 : 1.8);
      write(String(after), tx + long + (wide ? 8 : 3), ty - 1, size * (wide ? 1.35 : 1.1), HOT, jog(d, 12, 0.04), fix);
    }
  });
  ctx.lineCap = "butt";
};

/** Downtime: a recorder strip for six days. The pen shakes while the machine runs. Gaps add up to a hundred parts, and thirty are filled. */
const WEEK = [
  ["Mon", [[5, 9, 4], [15, 6, 0]]],
  ["Tue", [[2.5, 5, 0], [9, 16, 5]]],
  ["Wed", [[7, 8, 3], [19, 5, 0]]],
  ["Thu", [[1, 6, 2], [12, 14, 5]]],
  ["Fri", [[6, 7, 0], [16.5, 12, 6]]],
  ["Sat", [[4, 5, 2], [13, 7, 3]]],
] as const;
/** Each part of a gap is twelve minutes. */
const PART = 0.2;
/** What the pen has already drawn never changes, so it is kept as a picture and only the orange is drawn afresh. */
let strip: { key: string; picture: HTMLCanvasElement } | null = null;
const downtime: Figure = (ctx, w, h, done, pens) => {
  if (typeof document === "undefined") {
    runStrip(ctx, w, h, 0, pens, true);
  } else {
    const sharp = ctx.canvas.width / Math.max(1, ctx.canvas.clientWidth || w);
    const key = [w, h, sharp, document.fonts.check(`12px ${pens.type}`)].join();
    if (strip?.key !== key) {
      const picture = document.createElement("canvas");
      [picture.width, picture.height] = [Math.ceil(w * sharp), Math.ceil(h * sharp)];
      const own = picture.getContext("2d");
      if (!own) return;
      own.scale(sharp, sharp);
      runStrip(own, w, h, 0, pens, true);
      strip = { key, picture };
    }
    ctx.drawImage(strip.picture, 0, 0, strip.picture.width / sharp, strip.picture.height / sharp);
  }
  if (done > 0) runStrip(ctx, w, h, done, pens, false);
};
const runStrip = (ctx: CanvasRenderingContext2D, w: number, h: number, done: number, pens: Pens, still: boolean) => {
  const { print, line } = tools(ctx, pens);
  const wide = w >= 720;
  const left = wide ? 74 : 36;
  const foot = wide ? 30 : 20;
  const row = (h - foot) / 6;
  const size = wide ? 15 : 11.5;
  const X = (hour: number) => left + (hour / 24) * (w - left);
  const gap = wide ? 2.3 : 1.7;
  WEEK.forEach(([day, stops], d) => {
    const y = (d + 0.5) * row;
    if (still) print(day, 0, y + size * 0.35, size, "left", INK);
    const shake = (from: number, to: number, colour: string, salt: number) => {
      ctx.strokeStyle = colour;
      ctx.lineWidth = wide ? 1.35 : 1;
      ctx.beginPath();
      for (let x = from, i = Math.round(from); x < to; x += gap, i += 1) {
        const swing = row * 0.33 * (0.62 + 0.3 * wander(i * 0.05, salt) + chance(i, salt) * 0.34);
        ctx.moveTo(x, y - swing);
        ctx.lineTo(x + gap * 0.5, y + swing * (0.85 + chance(i, salt + 1) * 0.2));
      }
      ctx.stroke();
    };
    let at = 0;
    for (const [from, long, saved] of stops) {
      if (still) shake(X(at), X(from), INK, d + 1);
      at = from + long * PART;
      if (still) line(X(from), y, X(at), y, INK, 1.2);
      const filled = step(done, d * 0.06, d * 0.06 + 0.6) * saved * PART;
      if (filled > 0) shake(X(at - filled), X(at), HOT, d + 20);
    }
    if (still) shake(X(at), w, INK, d + 1);
  });
  if (!still) return;
  for (let q = 0; q <= 24; q += wide ? 2 : 6) {
    line(X(q) - (q === 24 ? 0.5 : 0), h - foot + 2, X(q) - (q === 24 ? 0.5 : 0), h - foot + 8, "rgba(11,14,17,0.5)");
    print(`${String(q).padStart(2, "0")}:00`, X(q), h - 1, wide ? 13 : 10.5, q === 0 ? "left" : q === 24 ? "right" : "center");
  }
};

/** Efficiency: output through one shift, as a pen draws it. It runs around 100, then around 115 once the new setting is in. */
const CHANGE = 0.46;
const output: Figure = (ctx, w, h, done, pens) => {
  const { print, write, line } = tools(ctx, pens);
  const wide = w >= 720;
  const [left, right, foot] = wide ? [44, 78, 30] : [28, 40, 20];
  const [x1, y1] = [w - right, h - foot];
  const X = (t: number) => lerp(left, x1, t);
  const Y = (v: number) => lerp(y1, 6, v / 130);
  // Chart paper.
  const cols = wide ? 48 : 16;
  for (let i = 0; i <= cols; i += 1) line(X(i / cols), 6, X(i / cols), y1, i % (cols / 8) ? "rgba(11,14,17,0.06)" : HAIR);
  for (let v = 0; v <= 130; v += 10) line(left, Y(v), x1, Y(v), v % 50 ? "rgba(11,14,17,0.06)" : "rgba(11,14,17,0.22)");
  for (const v of [0, 50, 100]) print(String(v), left - 8, Y(v) + 4, wide ? 13 : 10.5, "right");
  for (let q = 0; q <= 8; q += wide ? 1 : 2) print(`${String(6 + q).padStart(2, "0")}:00`, X(q / 8), h - 1, wide ? 13 : 10.5, q ? (q === 8 ? "right" : "center") : "left");
  const value = (t: number) => {
    const up = smootherstep((t - CHANGE) / 0.12);
    return 100 + 15 * up + wander(t * 30, 31) * lerp(9, 4.5, up);
  };
  const upTo = lerp(CHANGE, 1, done);
  const pen = (from: number, to: number, colour: string) => {
    ctx.strokeStyle = colour;
    ctx.lineWidth = wide ? 2.6 : 1.8;
    ctx.lineJoin = "round";
    ctx.beginPath();
    const n = Math.max(2, Math.round((to - from) * 460));
    for (let i = 0; i <= n; i += 1) {
      const t = lerp(from, to, i / n);
      if (i) ctx.lineTo(X(t), Y(value(t)));
      else ctx.moveTo(X(t), Y(value(t)));
    }
    ctx.stroke();
  };
  pen(0, CHANGE, INK);
  if (upTo > CHANGE + 0.002) pen(CHANGE, upTo, HOT);
  // Where it would have stayed.
  if (done > 0.02) {
    ctx.setLineDash([5, 5]);
    line(X(CHANGE), Y(100), X(upTo), Y(100), INK, 1.4);
    ctx.setLineDash([]);
  }
  const size = wide ? 22 : 14;
  const [nx, ny] = [X(CHANGE), Y(wide ? 62 : 58)];
  write("New setting in", nx - size * (wide ? 6.6 : 6.9), ny + 4, size, PEN, -0.03);
  ctx.strokeStyle = PEN;
  ctx.lineWidth = wide ? 1.8 : 1.3;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(nx - size * 0.35, ny - 2);
  ctx.quadraticCurveTo(nx + size * 0.35, ny - 10, nx + 1, Y(90));
  ctx.moveTo(nx - 6, Y(90) + 9);
  ctx.lineTo(nx + 1, Y(90));
  ctx.lineTo(nx + 7, Y(90) + 8);
  ctx.stroke();
  ctx.lineCap = "butt";
  write("115", x1 + 10, Y(115) + size * 0.35, size * 1.25, HOT, -0.04, step(done, 0.85, 1));
};

/** Energy: a sub-meter's half-hour readings for a day. The part cut from them is exactly a tenth of the total. */
const HALF = Array.from({ length: 48 }, (_, i) => {
  const hour = i / 2;
  const shift = hour >= 6 && hour < 22;
  const hold = (hour >= 9.5 && hour < 11) || (hour >= 13 && hour < 15) || (hour >= 19.5 && hour < 21) || (hour >= 4 && hour < 6);
  return { load: (shift ? 74 : 30) + wander(i * 0.7, 41) * 13 + (hour >= 4 && hour < 6 ? 26 : 0), hold };
});
const TOTAL = HALF.reduce((s, x) => s + x.load, 0);
const HELD = HALF.reduce((s, x) => s + (x.hold ? x.load : 0), 0);
const energy: Figure = (ctx, w, h, done, pens) => {
  const { print, write, line } = tools(ctx, pens);
  const wide = w >= 720;
  const foot = wide ? 30 : 20;
  const y1 = h - foot;
  const top = wide ? 44 : 30;
  const pitch = w / 48;
  const Y = (v: number) => lerp(y1, top, v / 92);
  const cut = (x: (typeof HALF)[number]) => (x.hold ? x.load * ((TOTAL * 0.1) / HELD) : 0);
  ctx.fillStyle = INK;
  HALF.forEach((x, i) => {
    const y = Y(x.load - cut(x) * done);
    ctx.fillRect(i * pitch, y, pitch - (wide ? 1.5 : 1), y1 - y);
  });
  if (done > 0.01) {
    // What was cut stays as pen hatching over the old readings.
    ctx.save();
    ctx.beginPath();
    HALF.forEach((x, i) => {
      if (x.hold) ctx.rect(i * pitch, Y(x.load), pitch, Y(x.load - cut(x) * done) - Y(x.load));
    });
    ctx.clip();
    ctx.strokeStyle = HOT;
    ctx.lineWidth = wide ? 2 : 1.3;
    ctx.beginPath();
    for (let x = -h, i = 0; x < w; x += wide ? 8 : 5, i += 1) {
      ctx.moveTo(x + jog(i, 1, 1.6), y1);
      ctx.lineTo(x + h + jog(i, 2, 5), y1 - h);
    }
    ctx.stroke();
    ctx.restore();
    ctx.strokeStyle = HOT;
    ctx.lineWidth = wide ? 2 : 1.4;
    ctx.beginPath();
    HALF.forEach((x, i) => {
      if (!x.hold) return;
      if (HALF[i - 1]?.hold) ctx.lineTo(i * pitch, Y(x.load));
      else ctx.moveTo(i * pitch, Y(x.load));
      ctx.lineTo((i + 1) * pitch, Y(x.load));
    });
    ctx.stroke();
  }
  line(0, y1, w, y1, INK);
  for (let q = 0; q <= 24; q += wide ? 2 : 6) print(`${String(q).padStart(2, "0")}:00`, (q / 24) * w, h - 1, wide ? 13 : 10.5, q === 0 ? "left" : q === 24 ? "right" : "center");
  write("Hot, with nothing to heat", wide ? pitch * 26.2 : pitch * 13, top - (wide ? 18 : 12), wide ? 22 : 14, HOT, -0.015, step(done, 0.6, 0.85));
};

/** Orders: a dispatch register of twenty. Fifteen went on time, three more now do, and two are still late. */
const LATE = [3, 7, 10, 14, 17];
const STILL_LATE = [7, 17];
const orders: Figure = (ctx, w, h, done, pens) => {
  const { print, write, line } = tools(ctx, pens);
  const wide = w >= 720;
  const cols = wide ? 4 : 2;
  const rows = 20 / cols;
  const space = wide ? 44 : 18;
  const cw = (w - space * (cols - 1)) / cols;
  const head = wide ? 30 : 18;
  const rh = (h - head - 2) / rows;
  const size = Math.min(wide ? 24 : 15, rh * 0.62);
  for (let c = 0; c < cols; c += 1) {
    const x = c * (cw + space);
    print("Order", x, head - 10, wide ? 14 : 10.5);
    print("Promised", x + cw * 0.36, head - 10, wide ? 14 : 10.5);
    print("On time", x + cw, head - 10, wide ? 14 : 10.5, "right");
    line(x, head, x + cw, head, INK);
    for (let r = 0; r < rows; r += 1) {
      const i = c * rows + r;
      const y = head + (r + 0.7) * rh;
      line(x, head + (r + 1) * rh, x + cw, head + (r + 1) * rh);
      write(String(4461 + i), x + 1 + chance(i, 1) * 5, y + jog(i, 2, 1.5), size, PEN, jog(i, 3, 0.025));
      write(["Mon", "Tue", "Wed", "Thu", "Fri"][Math.floor(i / 4)], x + cw * 0.36 + chance(i, 4) * 5, y + jog(i, 5, 1.5), size, PEN, jog(i, 6, 0.025));
      const late = LATE.includes(i);
      const saved = late && !STILL_LATE.includes(i);
      const k = saved ? step(done, 0.1 + (i / 20) * 0.6, 0.3 + (i / 20) * 0.6) : 0;
      const lx = x + cw - size * 3.9;
      if (late) write("late", lx, y, size, PEN, -0.03);
      if (k > 0) line(lx - 3, y - size * 0.2, lx - 3 + size * 1.9 * k, y - size * 0.42, HOT, wide ? 2.4 : 1.6);
      const tick = late ? step(k, 0.4, 1) : 1;
      if (tick > 0.02) {
        const [tx, ty] = [x + cw - size * 1.35 + jog(i, 7, 3), y - size * 0.32 + jog(i, 8, 2)];
        const s = size * (0.5 + chance(i, 9) * 0.12);
        ctx.strokeStyle = saved ? HOT : PEN;
        ctx.lineWidth = wide ? 2.4 : 1.7;
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        ctx.beginPath();
        ctx.moveTo(tx, ty);
        ctx.lineTo(lerp(tx, tx + s * 0.55, clamp(tick * 3)), lerp(ty, ty + s * 0.6, clamp(tick * 3)));
        if (tick > 0.33) ctx.lineTo(lerp(tx + s * 0.55, tx + s * 1.8, (tick - 0.33) / 0.67), lerp(ty + s * 0.6, ty - s * 0.85, (tick - 0.33) / 0.67));
        ctx.stroke();
        ctx.lineCap = "butt";
      }
    }
  }
};

export const RESULT_FIGURES: readonly Figure[] = [scrap, downtime, output, energy, orders];
