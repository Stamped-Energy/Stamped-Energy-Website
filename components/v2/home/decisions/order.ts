import { clamp, lerp } from "@/lib/motion/scroll-curve";

import { brush, step, type Draw } from "./brush";

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const LANES = ["Heat", "Press", "Treat", "Check"];
const ORDERS: Record<string, string> = { A: "3304", B: "3305", C: "3306", N: "3307" };

type Slot = readonly [lane: number, start: number, days: number];
type Job = { id: string; hot?: boolean; before: readonly Slot[]; after: readonly Slot[] };

/** Each order is four bars, one for each stage. `before` is the week as it stands, `after` the better sequence. */
const JOBS: readonly Job[] = [
  { id: "A", before: [[0, 0, 0.95], [1, 1, 0.8], [2, 1.85, 0.95], [3, 2.85, 0.5]], after: [[0, 0, 0.95], [1, 1, 0.8], [2, 1.85, 0.95], [3, 2.85, 0.5]] },
  { id: "B", before: [[0, 1, 1.15], [1, 2.2, 0.95], [2, 3.2, 0.95], [3, 4.2, 0.5]], after: [[0, 1, 1.15], [1, 2.2, 0.95], [2, 3.2, 0.95], [3, 4.2, 0.4]] },
  { id: "C", before: [[0, 2.2, 0.75], [1, 3.2, 0.75], [2, 4.2, 0.75], [3, 5, 0.4]], after: [[0, 2.8, 0.75], [1, 3.8, 0.75], [2, 4.65, 0.75], [3, 5.45, 0.4]] },
  { id: "N", hot: true, before: [[0, 3, 0.55], [1, 4, 0.55], [2, 5, 0.5], [3, 5.55, 0.4]], after: [[0, 2.2, 0.55], [1, 3.2, 0.55], [2, 4.2, 0.4], [3, 4.65, 0.34]] },
];
const ENDS = [5.98, 5.02] as const;

/** An order: a week across, one lane for each stage, and the bars of four orders finding a better place. */
export const drawOrder: Draw = (ctx, w, h, f, font) => {
  const wide = w >= 560;
  const { type, rule } = brush(ctx, font);
  const left = wide ? 74 : 46;
  const head = wide ? 34 : 26;
  const day = (w - left - 1) / DAYS.length;
  const lane = (h - head - 6) / 4;
  const laneY = (i: number) => head + i * lane;

  DAYS.forEach((d, i) => {
    const x = left + i * day;
    rule(x, head - 8, x, h - 6, "rgba(11,14,17,0.12)");
    type(wide ? 14 : 12);
    ctx.fillStyle = "#475569";
    ctx.fillText(d, x + 6, head / 2 - 3);
  });
  LANES.forEach((name, i) => {
    rule(0, laneY(i), w, laneY(i), "rgba(11,14,17,0.12)");
    type(wide ? 15 : 12);
    ctx.fillStyle = "#0B0E11";
    ctx.fillText(name, 0, laneY(i) + lane / 2);
  });
  rule(0, laneY(4), w, laneY(4), "rgba(11,14,17,0.12)");

  // Where the order everyone is waiting for would finish.
  const end = left + lerp(ENDS[0], ENDS[1], step(f, 0.4, 0.74)) * day;
  rule(end, head - 8, end, h - 6, "#F75440", 2);

  const bars = JOBS.flatMap((job, j) =>
    job.before.map((from, k) => {
      const to = job.after[k];
      const go = step(f, 0.24 + k * 0.07 + j * 0.02, 0.5 + k * 0.07 + j * 0.02);
      const moves = Math.abs(from[1] - to[1]) > 0.05;
      return { id: job.id, hot: Boolean(job.hot), x: left + lerp(from[1], to[1], go) * day, y: laneY(from[0]), w: lerp(from[2], to[2], go) * day - 3, up: moves ? Math.sin(clamp(go) * Math.PI) : 0 };
    }),
  ).sort((a, b) => a.up - b.up || Number(a.hot) - Number(b.hot));
  for (const b of bars) {
    const pad = lerp(lane * 0.17, lane * 0.13, b.up);
    const tall = lane - pad * 2;
    ctx.save();
    // A bar on the move lifts off the board.
    ctx.shadowColor = `rgba(11,14,17,${0.3 * b.up})`;
    ctx.shadowBlur = 26 * b.up;
    ctx.shadowOffsetY = 12 * b.up;
    ctx.fillStyle = b.hot ? "#F75440" : { A: "#334155", B: "#64748B", C: "#94A3B8" }[b.id] ?? "#64748B";
    ctx.beginPath();
    ctx.roundRect(b.x + 1.5, b.y + pad - b.up * 5, b.w, tall, Math.min(7, tall / 4));
    ctx.fill();
    ctx.restore();
    type(wide ? 14 : 10);
    if (ctx.measureText(ORDERS[b.id]).width + 14 < b.w && tall > 16) {
      ctx.fillStyle = b.id === "C" ? "#0B0E11" : "#FFFFFF";
      ctx.fillText(ORDERS[b.id], b.x + 10, b.y + lane / 2 - b.up * 5 + 1);
    }
  }
};
