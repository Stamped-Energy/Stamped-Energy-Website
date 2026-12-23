import { clamp, lerp } from "@/lib/motion/scroll-curve";

import { brush, HOT, INK, ink, MUTED, step, type Draw } from "./brush";

/**
 * An investment: the plant's own layout drawing, seen from above. Trays waiting for each stage are drawn one by one,
 * so the queue can be watched moving from the press to the furnace, and then going.
 */
const PLAN = { w: 1320, h: 430 } as const;
const COLUMNS = Array.from({ length: 9 }, (_, i) => 60 + i * 150);
type Place = readonly [x: number, y: number];
/** Slots for waiting trays, counted from the side nearest the machine. */
const slot = (x: number, n: number): Place => [x + (3 - Math.floor(n / 7)) * 29, 118 + (n % 7) * 25];
const [PRESS, FURNACE] = [372, 700];
const OUT: Place = [1334, 206];
/** Trays keep to the aisles: straight out, along, and straight in. */
const leave = ([x, y]: Place): Place[] => [[x, y], [812, y], [812, 190], [1130, 190], [1130, 206], OUT];
/**
 * Thirty-three trays, and the way each one goes when a case changes. Work waits at the press, then at the furnace,
 * then leaves by the far door. Trays pass under the machines, which are drawn over them.
 */
const TRAYS = Array.from({ length: 33 }, (_, i) => {
  const old = i >= 28;
  const first = old ? slot(FURNACE, i - 28) : slot(PRESS, i);
  const lane = i % 2 ? 295 : 115;
  const through: Place[] = [first, [488, first[1]], [488, lane], [664, lane]];
  const second = slot(FURNACE, i + 5);
  const toSecond: Place[] = old ? [first] : i > 24 ? [first, slot(PRESS, i - 25)] : i > 22 ? [...through, [664, 190], [1130, 190], [1130, 206], OUT] : [...through, [664, second[1]], second];
  const toThird: Place[] = old ? leave(first) : i > 24 ? [slot(PRESS, i - 25)] : i > 22 ? [OUT] : i > 19 ? [second, slot(FURNACE, i - 20)] : leave(second);
  // The front of the queue goes first.
  return { toSecond, toThird, turn: old ? 0 : i / 28, last: old ? (i - 28) / 28 : (i + 5) / 28 };
});
const travel = (path: readonly Place[], k: number): Place => {
  if (path.length === 1) return path[0];
  const spans = path.slice(1).map((q, i) => Math.hypot(q[0] - path[i][0], q[1] - path[i][1]));
  let d = clamp(k) * spans.reduce((x, y) => x + y, 0);
  for (let i = 0; i < spans.length; i += 1) {
    if (d <= spans[i] || i === spans.length - 1) {
      const t = spans[i] ? Math.min(1, d / spans[i]) : 1;
      return [lerp(path[i][0], path[i + 1][0], t), lerp(path[i][1], path[i + 1][1], t)];
    }
    d -= spans[i];
  }
  return path[path.length - 1];
};

export const drawEquipment: Draw = (ctx, w, h, f, font) => {
  const wide = w >= 720;
  const { type, chip } = brush(ctx, font);
  // A phone follows the work: first the press, then the furnace.
  const view = wide ? { x: 0, w: PLAN.w } : { x: lerp(346, 596, step(f, 0.47, 0.58)), w: 566 };
  const s = Math.min(w / view.w, h / PLAN.h);
  const [ox, oy] = [(w - view.w * s) / 2 - view.x * s, (h - PLAN.h * s) / 2];
  const hair = Math.max(1, 0.9 / s);
  const second = step(f, 0.3, 0.42);
  const third = step(f, 0.55, 0.66);
  const [toFurnace, toDoor] = [clamp((f - 0.36) / 0.16), clamp((f - 0.6) / 0.18)];

  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, w, h);
  ctx.clip();
  ctx.translate(ox, oy);
  ctx.scale(s, s);
  const box = (x: number, y: number, bw: number, bh: number, r = 0) => {
    ctx.beginPath();
    ctx.roundRect(x, y, bw, bh, r);
  };
  const line = (...p: number[]) => {
    ctx.beginPath();
    for (let i = 0; i < p.length; i += 2) if (i) ctx.lineTo(p[i], p[i + 1]);
      else ctx.moveTo(p[i], p[i + 1]);
    ctx.stroke();
  };
  const circle = (x: number, y: number, r: number) => {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
  };
  const body = (fill = "#FFFFFF", edge = INK, width = 1.7) => {
    ctx.fillStyle = fill;
    ctx.fill();
    ctx.strokeStyle = edge;
    ctx.lineWidth = Math.max(hair, width);
    ctx.stroke();
  };

  // Building: grid lines, columns, walls with a door at each end.
  ctx.strokeStyle = ink(0.16);
  ctx.lineWidth = hair;
  ctx.setLineDash([16, 5, 3, 5]);
  COLUMNS.forEach((x) => line(x, 22, x, 410));
  line(20, 215, 1300, 215);
  ctx.setLineDash([]);
  ctx.fillStyle = INK;
  for (const [x, y, bw, bh] of [[24, 40, 1272, 7], [24, 388, 1272, 7], [24, 40, 7, 118], [24, 272, 7, 123], [1289, 40, 7, 118], [1289, 272, 7, 123]]) ctx.fillRect(x, y, bw, bh);
  COLUMNS.forEach((x) => [40, 388].forEach((y) => ctx.fillRect(x - 7, y - 4, 14, 15)));
  ctx.strokeStyle = ink(0.4);
  ctx.lineWidth = hair;
  for (const [x, dir] of [[27, 1], [1292, -1]] as const) {
    ctx.beginPath();
    ctx.arc(x, 158, 56, dir > 0 ? 0 : Math.PI / 2, dir > 0 ? Math.PI / 2 : Math.PI);
    ctx.stroke();
    line(x, 158, x + 56 * dir, 158);
  }

  // The way through.
  ctx.strokeStyle = ink(0.34);
  ctx.setLineDash([9, 7]);
  line(40, 300, 1280, 300);
  ctx.setLineDash([]);
  for (const x of [345, 672, 1000, 1262]) line(x - 9, 294, x, 300, x - 9, 306);

  // Trays of work. The one nearest the machine goes first.
  TRAYS.forEach(({ toSecond, toThird, turn, last }) => {
    const own = (t: number, wait: number) => clamp((t - wait * 0.55) / 0.45);
    const [x, y] = toDoor > 0 ? travel(toThird, own(toDoor, last)) : travel(toSecond, own(toFurnace, turn));
    const seen = step(f, turn * 0.05 - 0.02, 0.05 + turn * 0.05) * clamp((1318 - x) / 40);
    if (seen < 0.01) return;
    ctx.save();
    ctx.globalAlpha *= seen;
    box(x, y, 24, 20, 2);
    body(INK, INK, 1);
    ctx.strokeStyle = "rgba(255,255,255,0.6)";
    ctx.lineWidth = hair;
    for (const d of [8, 16]) line(x + d, y + 3, x + d, y + 17);
    line(x + 3, y + 10, x + 21, y + 10);
    ctx.restore();
  });

  // Heater: a tunnel of coils with billets going in.
  box(86, 176, 208, 78, 6);
  body("#F1F3F5");
  ctx.strokeStyle = ink(0.7);
  for (let i = 0; i < 22; i += 1) line(100 + i * 8.6, 184, 100 + i * 8.6, 246);
  box(76, 206, 228, 18, 4);
  body("#FFFFFF");
  for (let i = 0; i < 7; i += 1) {
    box(82 + i * 32, 209, 26, 12, 3);
    body(i > 4 ? "#FFC9C0" : "#D0D5DB", INK, 1);
  }

  /** A press from above: bed, four columns, ram, die. */
  const press = (x: number, y: number, show: number, fresh: boolean) => {
    if (show <= 0) return;
    ctx.save();
    ctx.globalAlpha *= clamp(show * 2);
    const edge = fresh ? HOT : INK;
    box(x, y, 124, 106, 5);
    if (fresh && show < 0.75) ctx.setLineDash([7, 6]);
    body(fresh ? "#FFF1EE" : "#F1F3F5", edge, fresh ? 2.4 : 1.7);
    ctx.setLineDash([]);
    if (!fresh || show > 0.4) {
      box(x + 22, y + 16, 80, 74, 3);
      body("#FFFFFF", edge, 1.3);
      for (const [cx, cy] of [[14, 14], [110, 14], [14, 92], [110, 92]]) {
        circle(x + cx, y + cy, 8);
        body(fresh ? "#FFC9C0" : "#D0D5DB", edge, 1.3);
        circle(x + cx, y + cy, 3);
        body(edge, edge, 0.5);
      }
      circle(x + 62, y + 53, 27);
      body(fresh ? "#FFE3DE" : "#E2E6EA", edge, 1.5);
      circle(x + 62, y + 53, 17);
      ctx.stroke();
      ctx.lineWidth = hair;
      line(x + 62, y + 18, x + 62, y + 88);
      line(x + 27, y + 53, x + 97, y + 53);
    }
    ctx.restore();
  };
  press(512, 72, 1, false);
  press(512, 252, second, true);

  // Car furnace: burners along both sides, a car on rails, and room to be made longer.
  const long = lerp(150, 262, third);
  const edge = third > 0.02 ? HOT : INK;
  ctx.strokeStyle = ink(0.45);
  ctx.lineWidth = hair;
  for (const y of [172, 208]) line(838, y, 1130, y);
  for (let x = 842; x < 1130; x += 11) line(x, 166, x, 214);
  if (third > 0.01) {
    box(850, 118, long, 144, 6);
    body("#FFF1EE", HOT, 2.6);
  }
  box(850, 118, 150, 144, 6);
  body("#F1F3F5", edge === HOT && third < 0.98 ? INK : edge, 1.9);
  if (third > 0.98) {
    box(850, 118, long, 144, 6);
    body("#FFF1EE", HOT, 2.6);
  }
  box(862, 132, long - 24, 116, 3);
  body("#FFFFFF", edge, 1.3);
  const burners = Math.floor((long - 20) / 26);
  for (let i = 0; i < burners; i += 1)
    for (const y of [106, 262]) {
      box(864 + i * 26, y, 11, 12, 2);
      body("#D0D5DB", INK, 1.1);
    }
  const rows = Math.floor((long - 36) / 27);
  for (let i = 0; i < rows; i += 1)
    for (let j = 0; j < 4; j += 1) {
      box(870 + i * 27, 139 + j * 26, 21, 20, 2);
      body(i > 3 ? "#FFC9C0" : "#E2E6EA", i > 3 ? HOT : INK, 1.1);
    }

  // Inspection table and the dispatch dock.
  box(1146, 86, 86, 62, 4);
  body("#F1F3F5");
  box(1156, 96, 66, 42, 2);
  body("#FFFFFF", INK, 1.1);
  box(1184, 80, 11, 74, 2);
  body("#D0D5DB", INK, 1.3);
  for (let i = 0; i < 3; i += 1) {
    box(1146 + i * 32, 330, 26, 40, 2);
    body("#FFFFFF", INK, 1.3);
    line(1146 + i * 32, 343, 1172 + i * 32, 343);
    line(1146 + i * 32, 356, 1172 + i * 32, 356);
  }

  ctx.restore();

  const at = (x: number, y: number) => ({ x: ox + x * s, y: oy + y * s });
  const size = wide ? 15 : 11.5;
  type(size);
  ctx.textAlign = "center";
  const names: readonly (readonly [string, number, number])[] = [["Heater", 190, 66], ["Press", 574, wide ? 60 : 194], ["Furnace", 925, 92], ["Checks", 1189, 66], ["Dispatch", 1190, 316]];
  for (const [name, x, y] of names) {
    const q = at(x, y);
    if (q.x < 30 || q.x > w - 24) continue;
    const tw = ctx.measureText(name).width;
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(q.x - tw / 2 - 5, q.y - size * 0.7, tw + 10, size * 1.4);
    ctx.fillStyle = name === "Dispatch" ? MUTED : INK;
    ctx.fillText(name, q.x, q.y);
  }
  ctx.textAlign = "left";
  const chipSize = wide ? 14 : 11;
  const waits = wide ? at(430, 92) : at(456, 326);
  chip("Work waits here", waits.x, waits.y, chipSize, INK, "#FFFFFF", step(f, 0.1, 0.16) * (1 - step(f, 0.32, 0.37)));
  const moved = wide ? at(757, 92) : at(757, 326);
  chip("Now it waits here", moved.x, moved.y, chipSize, INK, "#FFFFFF", step(f, 0.48, 0.53) * (1 - step(f, 0.56, 0.61)));
  const added = at(712, 318);
  chip("Second press", added.x, added.y, chipSize, HOT, "#FFFFFF", step(f, 0.38, 0.44));
  const longer = at(980, 292);
  chip("Longer furnace", longer.x, longer.y, chipSize, HOT, "#FFFFFF", step(f, 0.66, 0.74));
};
