import { clamp, lerp } from "@/lib/motion/scroll-curve";

import { brush, chance, HOT, INK, ink, MUTED, step, type Draw } from "./brush";

/**
 * An investment: the plant's own layout drawing, seen from above. Trays waiting for each stage are drawn one by one,
 * so the queue can be watched moving from the press to the furnace, and then going.
 */
const PLAN = { w: 1320, h: 430 } as const;
const COLUMNS = Array.from({ length: 9 }, (_, i) => 60 + i * 150);
/** Trays waiting in front of the press and the furnace for the three cases. */
const QUEUES = [
  { x: 372, y: 118, cols: 4, trays: [28, 3, 3] },
  { x: 700, y: 118, cols: 4, trays: [5, 28, 3] },
] as const;

export const drawEquipment: Draw = (ctx, w, h, f, font) => {
  const wide = w >= 720;
  const { type, chip } = brush(ctx, font);
  // A phone looks at the press and the furnace only.
  const view = wide ? { x: 0, w: PLAN.w } : { x: 330, w: 760 };
  const s = Math.min(w / view.w, h / PLAN.h);
  const [ox, oy] = [(w - view.w * s) / 2 - view.x * s, (h - PLAN.h * s) / 2];
  const hair = Math.max(1, 0.9 / s);
  const second = step(f, 0.34, 0.48);
  const third = step(f, 0.56, 0.7);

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

  // Trays waiting. Each one leaves or arrives in its own moment.
  QUEUES.forEach((q, n) => {
    const most = Math.max(...q.trays);
    for (let i = 0; i < most; i += 1) {
      const late = chance(i, n + 4) * 0.5;
      const has = (c: number) => (i < q.trays[c] ? 1 : 0);
      const seen = lerp(lerp(has(0) * step(f, late * 0.1 - 0.02, 0.1 + late * 0.1), has(1), step(second, late, late + 0.5)), has(2), step(third, late, late + 0.5));
      if (seen < 0.01) continue;
      const [x, y] = [q.x + (i % q.cols) * 29, q.y + Math.floor(i / q.cols) * 25];
      const g = (1 - seen) * 8;
      ctx.save();
      ctx.globalAlpha *= seen;
      box(x + g, y + g, 24 - g * 2, 20 - g * 2, 2);
      body(INK, INK, 1);
      ctx.strokeStyle = "rgba(255,255,255,0.55)";
      ctx.lineWidth = hair;
      if (g < 3) for (const d of [8, 16]) line(x + d, y + 3, x + d, y + 17);
      ctx.restore();
    }
  });

  ctx.restore();

  const at = (x: number, y: number) => ({ x: ox + x * s, y: oy + y * s });
  const size = wide ? 15 : 11.5;
  type(size);
  ctx.textAlign = "center";
  const names: readonly (readonly [string, number, number])[] = [["Heater", 190, 66], ["Press", 574, 60], ["Furnace", 925, 92], ["Checks", 1189, 66], ["Dispatch", 1190, 316]];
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
  const waits = at(430, 92);
  chip("Work waits here", waits.x, waits.y, chipSize, INK, "#FFFFFF", step(f, 0.1, 0.16) * (1 - step(f, 0.34, 0.4)));
  const moved = at(757, 92);
  chip("Now it waits here", moved.x, moved.y, chipSize, INK, "#FFFFFF", step(f, 0.44, 0.5) * (1 - step(f, 0.56, 0.62)));
  const added = at(712, 318);
  chip("Second press", added.x, added.y, chipSize, HOT, "#FFFFFF", step(f, 0.42, 0.48));
  const longer = at(980, 290);
  chip("Longer furnace", longer.x, longer.y, chipSize, HOT, "#FFFFFF", step(f, 0.66, 0.74));
};
