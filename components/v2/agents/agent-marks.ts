import { clamp, lerp, smootherstep } from "@/lib/motion/scroll-curve";

/**
 * Forty-eight marks that rearrange into what each agent looks at: readings against their limits, parts in a lot,
 * half hours in a night plan, and days of vibration. Straight edges only, laid out in the real size of the canvas,
 * so a phone gets its own drawing and not a shrunken one.
 */
type Mark = { x: number; y: number; w: number; h: number; hot: number; hollow: number };
type Box = { w: number; h: number; top: number; foot: number; small: boolean };

const COUNT = 48;
const INK = "11,14,17";
const HOT = "247,84,64";

const ease = (p: number, from: number, to: number) => smootherstep((p - from) / (to - from));
const noise = (i: number) => {
  const v = Math.sin(i * 127.1 + 11.7) * 43758.5453;
  return (v - Math.floor(v)) * 2 - 1;
};

/** Parts held back: one to a row at most, so each slides straight out along its own row. */
const HELD = [5, 10, 23, 33, 44];
const [COLS, ROWS] = [8, 6];
const ASIDE = 1.5;

/** The night plan, in half hours. Press 2 stops, so its next job slides along, then straight up to Press 1. */
type Job = { name: string; row: number; long: number; before: number; after: number; from: number; to: number };
const JOBS: readonly Job[] = [
  { name: "Gears", row: 0, long: 4, before: 0, after: 0, from: 0, to: 1 },
  { name: "Flanges", row: 0, long: 4, before: 5, after: 4.15, from: 0.3, to: 0.42 },
  { name: "Hubs", row: 0, long: 3, before: 10, after: 12.45, from: 0.3, to: 0.42 },
  { name: "Rings", row: 1, long: 3, before: 0, after: 0, from: 0, to: 1 },
  { name: "Yokes", row: 1, long: 3, before: 8.6, after: 12.6, from: 0.16, to: 0.3 },
  { name: "Load 1", row: 2, long: 4, before: 0, after: 0, from: 0, to: 1 },
  { name: "Load 2", row: 2, long: 5, before: 5.4, after: 4.15, from: 0.68, to: 0.82 },
  { name: "Load 3", row: 2, long: 5, before: 11, after: 9.3, from: 0.71, to: 0.88 },
  { name: "Gears", row: 3, long: 4, before: 1, after: 1, from: 0, to: 1 },
  { name: "Flanges", row: 3, long: 5, before: 6.4, after: 5.15, from: 0.74, to: 0.88 },
  { name: "Rings", row: 3, long: 4, before: 12, after: 10.3, from: 0.77, to: 0.94 },
  { name: "Shafts", row: 1, long: 4, before: 4.2, after: 8.3, from: 0.42, to: 0.54 },
];
const MOVED = JOBS.length - 1;
const STOP = { from: 3.15, to: 12.45 } as const;
const OF = JOBS.flatMap((j, job) => Array.from({ length: j.long }, (_, n) => ({ job, n })));

const plan = ({ w, h, foot, small }: Box) => {
  const gutter = small ? 56 : 64;
  const pitch = (h - foot) / 4;
  const label = small ? 22 : 28;
  return {
    gutter,
    slot: (w - gutter) / 16,
    y: (row: number) => row * pitch + label,
    tall: Math.max(6, pitch - label - (small ? 6 : 10)),
  };
};
const jobAt = (box: Box, job: number, t: number) => {
  const j = JOBS[job];
  const p = plan(box);
  const row = job === MOVED ? lerp(1, 0, ease(t, 0.54, 0.66)) : j.row;
  return { x: p.gutter + lerp(j.before, j.after, ease(t, j.from, j.to)) * p.slot, y: p.y(row) };
};

/** Vibration, one bar a day. It is level for four weeks, then climbs in a straight line. */
const [TODAY, SUNDAY, LIMIT] = [38, 41, 0.66] as const;
const level = (i: number) => 0.2 + (i % 7 === 6 ? -0.05 : 0) + noise(i) * 0.025 + Math.max(0, i - 27) * 0.032;

/** `t` is how far the agent's own story has played, 0 to 1. */
const SHAPES: readonly ((i: number, t: number, box: Box) => Mark)[] = [
  // Process: how far each reading is from the setting. The long bars come back inside the limits.
  (i, t, { w, h, foot }) => {
    const pitch = w / COUNT;
    const mid = (h - foot) / 2;
    const calm = ease(t * 1.5 - i / COUNT, 0, 0.5);
    const wild = (Math.floor(i / 4) % 2 ? -1 : 1) * (0.36 + noise(i) * 0.46);
    const off = lerp(wild, noise(i) * 0.18, calm) * mid;
    return { x: i * pitch, y: off < 0 ? mid + off : mid, w: pitch * 0.62, h: Math.max(3, Math.abs(off)), hot: Math.abs(off) > mid * 0.26 ? 1 : 0, hollow: 0 };
  },
  // Quality: every part in the lot. The doubtful ones slide out along their row.
  (i, t, { w, h, top }) => {
    const [cw, ch] = [w / (COLS + ASIDE), (h - top) / ROWS];
    const [col, row] = [i % COLS, Math.floor(i / COLS)];
    const n = HELD.indexOf(i);
    const found = n >= 0 ? ease(t, 0.05 + col * 0.05, 0.09 + col * 0.05) : 0;
    const aside = n >= 0 ? ease(t, 0.52 + n * 0.04, 0.7 + n * 0.04) : 0;
    return { x: lerp(col, COLS + ASIDE - 0.86, aside) * cw, y: top + row * ch, w: cw * 0.86, h: ch * 0.82, hot: found, hollow: 0 };
  },
  // Planning: four machines and the jobs on them, half an hour to a mark.
  (i, t, box) => {
    const { job, n } = OF[i];
    const { x, y } = jobAt(box, job, t);
    const { slot, tall } = plan(box);
    return { x: x + n * slot, y, w: slot + (n < JOBS[job].long - 1 ? 1 : 0), h: tall, hot: job === MOVED ? ease(t, 0.12, 0.2) : 0, hollow: 0 };
  },
  // Maintenance: the past fills in, then the days ahead are drawn open.
  (i, t, { w, h, foot }) => {
    const pitch = w / COUNT;
    const ahead = i > TODAY;
    const grown = ahead ? ease(t, 0.5 + (i - TODAY) * 0.015, 0.56 + (i - TODAY) * 0.015) : ease(t * 2.4 - i / TODAY, -0.1, 0.2);
    const tall = Math.max(3, level(i) * (h - foot) * grown);
    return { x: i * pitch, y: h - foot - tall, w: pitch * 0.66, h: tall, hot: i > 29 ? grown : 0, hollow: ahead ? 1 : 0 };
  },
];

export function drawAgentMarks(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  /** 0 to 3. Fractions are part-way between two agents. */
  stage: number,
  /** How far each agent's own story has played, 0 to 1. It is 0 until its turn, also while its marks are arriving. */
  show: (n: number) => number,
  font: string,
) {
  const small = w < 520;
  const size = small ? 12 : 15;
  const box: Box = { w, h, top: size * 2, foot: size * 2.1, small };
  const floor = h - box.foot;
  const from = Math.floor(clamp(stage, 0, 3));
  const to = Math.min(3, from + 1);
  const mix = stage - from;
  const guide = (n: number) => clamp(1 - Math.abs(stage - n) * 4);

  ctx.save();
  ctx.textBaseline = "middle";
  ctx.lineWidth = 1;
  const text = (t: string, x: number, y: number, alpha: number, align: CanvasTextAlign = "left", colour = "71,85,105") => {
    if (alpha <= 0.01) return;
    ctx.font = `500 ${size}px ${font}`;
    ctx.textAlign = align;
    ctx.fillStyle = `rgba(${colour},${alpha})`;
    ctx.fillText(t, x, y);
  };
  const line = (x0: number, y0: number, x1: number, y1: number, colour: string, width = 1) => {
    ctx.strokeStyle = colour;
    ctx.lineWidth = width;
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.lineTo(x1, y1);
    ctx.stroke();
  };
  const along = (words: readonly string[], alpha: number, left = 0, span = w) => {
    line(left, floor, left + span, floor, `rgba(${INK},${0.5 * alpha})`);
    words.forEach((t, i) => {
      if (!t) return;
      const x = left + (i / (words.length - 1)) * span;
      text(t, x, h - size * 0.7, alpha, i === 0 ? "left" : i === words.length - 1 ? "right" : "center");
    });
  };

  const [g0, g1, g2, g3] = [0, 1, 2, 3].map(guide);
  const mid = floor / 2;
  const band = mid * 0.26;
  if (g0 > 0) {
    ctx.fillStyle = `rgba(${INK},${0.05 * g0})`;
    ctx.fillRect(0, mid - band, w, band * 2);
  }
  const p = plan(box);
  if (g1 > 0) {
    const cw = w / (COLS + ASIDE);
    const ch = (h - box.top) / ROWS;
    text("Good to go", 0, size * 0.7, g1);
    text("Held", w, size * 0.7, g1, "right");
    // The place each held part leaves behind.
    HELD.forEach((i) => {
      ctx.strokeStyle = `rgba(${INK},${0.35 * g1 * ease(show(1), 0.52, 0.6)})`;
      ctx.strokeRect((i % COLS) * cw + 0.5, box.top + Math.floor(i / COLS) * ch + 0.5, cw * 0.86 - 1, ch * 0.82 - 1);
    });
  }
  if (g2 > 0) {
    along(small ? ["22:00", "02:00", "06:00"] : ["22:00", "00:00", "02:00", "04:00", "06:00"], g2, p.gutter, w - p.gutter);
    ["Press 1", "Press 2", "Furnace", "Lathe"].forEach((t, row) => {
      text(t, 0, p.y(row) - size * 0.95, g2);
      ctx.fillStyle = `rgba(${INK},${0.06 * g2})`;
      ctx.fillRect(p.gutter, p.y(row), w - p.gutter, p.tall);
    });
    // Press 2 stops: an open box for as long as it is down.
    const down = ease(show(2), 0.06, 0.2);
    if (show(2) > 0 && down > 0) {
      const long = lerp(0, STOP.to - STOP.from, down) * p.slot;
      const stopX = p.gutter + STOP.from * p.slot;
      ctx.fillStyle = `rgba(246,246,247,${g2})`;
      ctx.fillRect(stopX, p.y(1), long, p.tall);
      ctx.strokeStyle = `rgba(${INK},${0.8 * g2})`;
      ctx.lineWidth = 1.5;
      ctx.strokeRect(stopX + 0.75, p.y(1) + 0.75, long - 1.5, p.tall - 1.5);
      if (long > size * 4) text("Stopped", stopX + size * 0.6, p.y(1) + p.tall / 2, g2 * ease(show(2), 0.64, 0.72));
    }
  }
  if (g3 > 0) along([small ? "7 weeks ago" : "Seven weeks ago", small ? "" : "", ""], g3);

  const marks = Array.from({ length: COUNT }, (_, i) => {
    const k = smootherstep(clamp(mix * 1.6 - (i / COUNT) * 0.6));
    const a = SHAPES[from](i, show(from), box);
    if (k <= 0) return { ...a, i };
    const b = SHAPES[to](i, show(to), box);
    return { i, x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k), w: lerp(a.w, b.w, k), h: lerp(a.h, b.h, k), hot: lerp(a.hot, b.hot, k), hollow: lerp(a.hollow, b.hollow, k) };
  });
  // Held parts pass over the ones beside them.
  if (g1 > 0) marks.sort((a, b) => Number(HELD.includes(a.i)) - Number(HELD.includes(b.i)));
  for (const m of marks) {
    const colour = m.hot > 0.5 ? HOT : INK;
    if (m.hollow < 0.5) {
      ctx.fillStyle = `rgb(${colour})`;
      ctx.fillRect(m.x, m.y, m.w, m.h);
    } else {
      ctx.strokeStyle = `rgb(${colour})`;
      ctx.lineWidth = 1.5;
      ctx.strokeRect(m.x + 0.75, m.y + 0.75, Math.max(0.5, m.w - 1.5), Math.max(0.5, m.h - 1.5));
    }
  }

  if (g0 > 0) {
    for (const y of [mid - band, mid + band]) line(0, y, w, y, `rgba(${INK},${0.75 * g0})`, 1.5);
    line(0, mid, w, mid, `rgba(${INK},${0.3 * g0})`);
    along(small ? ["06:00", "10:00", "14:00"] : ["06:00", "08:00", "10:00", "12:00", "14:00"], g0);
    const calm = g0 * ease(show(0), 0.78, 0.95);
    text("Upper limit", 0, mid - band - size, calm);
    text("Lower limit", 0, mid + band + size, calm);
  }
  if (g1 > 0) {
    // The gauge: one straight line that measures every part it crosses.
    const pass = clamp((show(1) - 0.02) / 0.46);
    const seen = g1 * Math.min(1, pass * 12, (1 - pass) * 12);
    const x = pass * COLS * (w / (COLS + ASIDE));
    if (seen > 0) line(x, box.top - 6, x, h, `rgba(${HOT},${seen})`, 2.5);
  }
  if (g2 > 0)
    JOBS.forEach((j, n) => {
      const { x, y } = jobAt(box, n, show(2));
      const name = small ? j.name.replace("Load ", "L") : j.name;
      ctx.font = `500 ${size}px ${font}`;
      const barW = j.long * p.slot;
      if (p.tall < size + 2 || barW < size * 3 || ctx.measureText(name).width > barW - (small ? 10 : 16)) return;
      text(name, x + (small ? 6 : 10), y + p.tall / 2, g2, "left", "255,255,255");
    });
  if (g3 > 0) {
    const t = show(3);
    const pitch = w / COUNT;
    const limit = floor - LIMIT * floor;
    line(0, limit, w, limit, `rgba(${INK},${0.75 * g3})`, 1.5);
    text("Limit", 0, limit - size, g3);
    text("Today", (TODAY + 0.33) * pitch, h - size * 0.7, g3 * ease(t, 0.4, 0.5), "right");
    const sunday = g3 * ease(t, 0.72, 0.8);
    const x = (SUNDAY + 0.33) * pitch;
    if (sunday > 0) {
      line(x, size * 2, x, floor, `rgba(${INK},${sunday})`, 1.5);
      text("Sunday", x, size, sunday, "center", INK);
    }
  }
  ctx.restore();
}
