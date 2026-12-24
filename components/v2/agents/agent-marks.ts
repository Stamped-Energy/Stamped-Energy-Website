import { chance } from "@/components/v2/home/decisions/brush";
import { clamp, lerp, smootherstep } from "@/lib/motion/scroll-curve";

/**
 * Forty-eight marks that rearrange into what each agent looks at:
 * readings in a band, parts in a lot, jobs in a plan, vibration on a bearing.
 * Drawn in a 600 x 440 box, with the scale each one is read against.
 */

type Mark = { x: number; y: number; w: number; h: number; r: number; hot: number };

const COUNT = 48;
export const MARK_BOX = { w: 600, h: 440 } as const;

const ease = (p: number, from: number, to: number) => smootherstep((p - from) / (to - from));
const noise = (i: number) => {
  const v = Math.sin(i * 127.1 + 11.7) * 43758.5453;
  return (v - Math.floor(v)) * 2 - 1;
};

/** Parts whose bore is off centre, in the order they are set aside. */
const HELD = [10, 19, 28, 29, 38];

/**
 * The night plan, in half hours. Press 2 stops, so its next job is lifted out and set down on Press 1, where the jobs on
 * either side make room. The furnace and the lathe then close up. The job that moves comes last, so it is drawn on top.
 */
type Job = { name: string; row: number; long: number; before: number; after: number; from: number; to: number };
const SLOT = 540 / 16;
const JOBS: readonly Job[] = [
  { name: "Gears", row: 0, long: 4, before: 0, after: 0, from: 0, to: 1 },
  { name: "Flanges", row: 0, long: 4, before: 5, after: 4.15, from: 0.3, to: 0.46 },
  { name: "Hubs", row: 0, long: 3, before: 10, after: 12.45, from: 0.3, to: 0.46 },
  { name: "Rings", row: 1, long: 3, before: 0, after: 0, from: 0, to: 1 },
  { name: "Yokes", row: 1, long: 4, before: 8.6, after: 10.6, from: 0.16, to: 0.3 },
  { name: "Load 1", row: 2, long: 4, before: 0, after: 0, from: 0, to: 1 },
  { name: "Load 2", row: 2, long: 5, before: 5.4, after: 4.15, from: 0.68, to: 0.82 },
  { name: "Load 3", row: 2, long: 4, before: 12, after: 9.3, from: 0.71, to: 0.88 },
  { name: "Gears", row: 3, long: 4, before: 1, after: 1, from: 0, to: 1 },
  { name: "Flanges", row: 3, long: 5, before: 6.4, after: 5.15, from: 0.74, to: 0.88 },
  { name: "Rings", row: 3, long: 4, before: 12, after: 10.3, from: 0.77, to: 0.94 },
  { name: "Shafts", row: 1, long: 4, before: 4.2, after: 8.3, from: 0.42, to: 0.68 },
];
const MOVED = JOBS.length - 1;
const STOP = { from: 3.5, to: 10.4 } as const;
const rowY = (row: number) => 92 + row * 74;
const OF = JOBS.flatMap((j, job) => Array.from({ length: j.long }, (_, n) => ({ job, n })));
/** Where a job is now. `up` is how far it has been lifted off the plan. */
const jobAt = (job: number, t: number) => {
  const j = JOBS[job];
  const k = ease(t, j.from, j.to);
  const x = 30 + lerp(j.before, j.after, k) * SLOT;
  if (job !== MOVED) return { x, y: rowY(j.row), up: 0 };
  const up = ease(t, 0.3, 0.42) * (1 - ease(t, 0.66, 0.74));
  return { x, y: lerp(rowY(1), rowY(0), k) - up * 9, up };
};

/** Peaks by position: the shaft and its multiples, and the bearing tone with the small peaks a worn race puts either side of it. */
const SPEED: Record<number, number> = { 4: 118, 8: 52, 12: 26 };
const FAULT: Record<number, number> = { 17: 46, 18: 24, 20: 92, 21: 248, 22: 104, 24: 28, 25: 58, 38: 38, 41: 30, 42: 122, 43: 44, 46: 32 };

/** `t` is how far the agent's own story has played, 0 to 1. */
const SHAPES: readonly ((i: number, t: number, s: number) => Mark)[] = [
  // Process: readings wander, then settle inside the band.
  (i, t) => {
    const x = 30 + (i / (COUNT - 1)) * 540;
    const calm = ease(t * 1.5 - i / COUNT, 0, 0.5);
    const wild = Math.sin(i * 0.42) * 92 + noise(i) * 46;
    const y = 220 + lerp(wild, Math.sin(i * 0.42) * 12 + noise(i) * 9, calm);
    return { x: x - 5, y: y - 5, w: 9, h: 9, r: 4.5, hot: Math.abs(y - 220) > 46 ? 1 : 0 };
  },
  // Quality: every part in the lot, with the doubtful ones pulled aside.
  (i, t) => {
    const col = i % 8;
    const row = Math.floor(i / 8);
    const held = HELD.indexOf(i);
    // A part is marked as the gauge passes it.
    const found = held >= 0 ? ease(t, 0.05 + col * 0.055, 0.1 + col * 0.055) : 0;
    const aside = held >= 0 ? ease(t, 0.54 + held * 0.03, 0.78 + held * 0.03) : 0;
    const lift = Math.sin(aside * Math.PI) * 14;
    return {
      x: lerp(18 + col * 54, 512, aside),
      y: lerp(64 + row * 55, 78 + held * 66, aside) - lift,
      w: 46,
      h: 46,
      r: 23,
      hot: found,
    };
  },
  // Planning: four machines and the jobs on them, half an hour to a mark.
  (i, t) => {
    const { job, n } = OF[i];
    const { x, y } = jobAt(job, t);
    return { x: x + n * SLOT, y, w: SLOT + (n < JOBS[job].long - 1 ? 3 : 0), h: 36, r: 0, hot: job === MOVED ? ease(t, 0.12, 0.2) : 0 };
  },
  // Maintenance: the vibration spectrum of a press bearing. Running speed and its multiples were always there; the bearing tone and its multiple are new.
  (i, t) => {
    const x = 30 + (i / (COUNT - 1)) * 540;
    const floor = 9 + (noise(i) + 1) * 8 + 26 * Math.exp(-i / 9);
    const grown = FAULT[i] ? FAULT[i] * ease(t, 0.12 + (i > 30 ? 0.14 : 0), 0.62 + (i > 30 ? 0.14 : 0)) : 0;
    const h = floor + (SPEED[i] ?? 0) + grown;
    return { x: x - 2.5, y: 380 - h, w: 5, h, r: 0, hot: grown > 14 ? 1 : 0 };
  },
];

export function drawAgentMarks(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  /** 0 to 3. Fractions are part-way between two agents. */
  stage: number,
  local: number,
  seconds: number,
  font: string,
) {
  const scale = Math.min(w / MARK_BOX.w, h / MARK_BOX.h);
  ctx.save();
  ctx.translate((w - MARK_BOX.w * scale) / 2, (h - MARK_BOX.h * scale) / 2);
  ctx.scale(scale, scale);

  const from = Math.floor(clamp(stage, 0, 3));
  const to = Math.min(3, from + 1);
  const mix = stage - from;
  const guide = (n: number) => clamp(1 - Math.abs(stage - n) * 4);

  const ink = (a: number) => `rgba(11,14,17,${a})`;
  const text = (t: string, x: number, y: number, alpha: number, align: CanvasTextAlign = "left") => {
    ctx.font = `500 ${Math.max(13, 11.5 / scale)}px ${font}`;
    ctx.textAlign = align;
    ctx.fillStyle = `rgba(71,85,105,${alpha})`;
    ctx.fillText(t, x, y);
  };
  /** Ruler under the drawing: small ticks, with a word at each long one. */
  const ruler = (alpha: number, y: number, x0: number, x1: number, words: readonly string[], small: number) => {
    const every = (words.length - 1) * small;
    ctx.strokeStyle = ink(0.4 * alpha);
    ctx.beginPath();
    for (let i = 0; i <= every; i += 1) {
      const x = lerp(x0, x1, i / every);
      ctx.moveTo(x, y);
      ctx.lineTo(x, y + (i % small ? 5 : 10));
    }
    ctx.stroke();
    words.forEach((t, i) => text(t, lerp(x0, x1, i / (words.length - 1)), y + 28, alpha, i === 0 ? "left" : i === words.length - 1 ? "right" : "center"));
  };

  ctx.lineWidth = 1;
  if (guide(0) > 0) {
    ruler(guide(0), 396, 30, 570, ["06:00", "08:00", "10:00", "12:00", "14:00"], 8);
    text("Upper limit", 10, 166, guide(0));
    text("Lower limit", 10, 286, guide(0));
    // The readings are one trace, so join them.
    ctx.strokeStyle = ink(0.28 * guide(0));
    ctx.beginPath();
    for (let i = 0; i < COUNT; i += 1) {
      const m = SHAPES[0](i, local, seconds);
      if (i) ctx.lineTo(m.x + 5, m.y + 5);
      else ctx.moveTo(m.x + 5, m.y + 5);
    }
    ctx.stroke();
    ctx.fillStyle = `rgba(247,84,64,${0.09 * guide(0)})`;
    ctx.fillRect(10, 174, 580, 92);
    ctx.strokeStyle = `rgba(247,84,64,${0.6 * guide(0)})`;
    ctx.setLineDash([4, 5]);
    for (const y of [174, 266]) {
      ctx.beginPath();
      ctx.moveTo(10, y);
      ctx.lineTo(590, y);
      ctx.stroke();
    }
    ctx.setLineDash([]);
  }
  if (guide(1) > 0) {
    text("Good to go", 18, 40, guide(1));
    text("Held", 512, 40, guide(1));
    // The gauge: one line that measures every part it crosses.
    const pass = clamp((local - 0.02) / 0.46);
    const seen = guide(1) * Math.min(1, pass * 12, (1 - pass) * 12);
    if (seen > 0) {
      ctx.strokeStyle = `rgba(247,84,64,${seen})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(lerp(8, 462, pass), 56);
      ctx.lineTo(lerp(8, 462, pass), 392);
      ctx.stroke();
      ctx.lineWidth = 1;
    }
    ctx.strokeStyle = `rgba(11,14,17,${0.22 * guide(1)})`;
    ctx.beginPath();
    ctx.moveTo(480, 30);
    ctx.lineTo(480, 392);
    ctx.stroke();
  }
  if (guide(2) > 0) {
    const g = guide(2);
    ruler(g, 396, 30, 570, ["22:00", "00:00", "02:00", "04:00", "06:00"], 4);
    ["Press 1", "Press 2", "Furnace", "Lathe"].forEach((t, row) => text(t, 30, rowY(row) - 9, g));
    // Each machine has its own track, with a mark every hour.
    for (let row = 0; row < 4; row += 1) {
      ctx.fillStyle = `rgba(11,14,17,${0.05 * g})`;
      ctx.fillRect(30, rowY(row), 540, 36);
      ctx.strokeStyle = `rgba(11,14,17,${0.14 * g})`;
      ctx.beginPath();
      for (let n = 0; n <= 8; n += 1) {
        ctx.moveTo(30 + n * SLOT * 2, rowY(row));
        ctx.lineTo(30 + n * SLOT * 2, rowY(row) + 36);
      }
      ctx.stroke();
    }
    // Press 2 stops: hatched for as long as it is down.
    const down = ease(local, 0.06, 0.2);
    if (down > 0) {
      const [x0, x1] = [30 + STOP.from * SLOT, 30 + lerp(STOP.from, STOP.to, down) * SLOT];
      const y = rowY(1);
      ctx.save();
      ctx.beginPath();
      ctx.rect(x0, y, x1 - x0, 36);
      ctx.clip();
      ctx.fillStyle = `rgba(255,255,255,${g})`;
      ctx.fillRect(x0, y, x1 - x0, 36);
      ctx.strokeStyle = `rgba(11,14,17,${0.5 * g})`;
      ctx.beginPath();
      for (let x = x0 - 36; x < x1; x += 9) {
        ctx.moveTo(x, y + 36);
        ctx.lineTo(x + 36, y);
      }
      ctx.stroke();
      ctx.restore();
      const said = g * ease(local, 0.5, 0.6);
      if (said > 0) {
        ctx.font = `500 ${Math.max(13, 11.5 / scale)}px ${font}`;
        const half = ctx.measureText("Stopped").width / 2 + 9;
        const mid = 30 + ((STOP.from + STOP.to) / 2) * SLOT;
        ctx.fillStyle = `rgba(255,255,255,${said})`;
        ctx.fillRect(mid - half, y + 5, half * 2, 26);
        text("Stopped", mid, y + 18 + Math.max(13, 11.5 / scale) * 0.35, said, "center");
      }
    }
    // The space being opened for the job.
    const room = g * ease(local, 0.36, 0.46) * (1 - ease(local, 0.66, 0.72));
    if (room > 0) {
      ctx.strokeStyle = `rgba(247,84,64,${room})`;
      ctx.lineWidth = 1.5;
      ctx.setLineDash([5, 4]);
      ctx.strokeRect(30 + JOBS[MOVED].after * SLOT + 1, rowY(0) + 1, 4 * SLOT - 2, 34);
      ctx.setLineDash([]);
      ctx.lineWidth = 1;
    }
  }
  if (guide(3) > 0) {
    ruler(guide(3), 396, 30, 570, ["0", "100", "200", "300 Hz"], 5);
    text("Shaft", 88, 236, guide(3));
    const named = guide(3) * ease(local, 0.5, 0.66);
    text("Outer race of the bearing", 288, 120, named);
    ctx.strokeStyle = `rgba(11,14,17,${0.22 * guide(3)})`;
    ctx.beginPath();
    ctx.moveTo(10, 380);
    ctx.lineTo(590, 380);
    ctx.stroke();
  }

  for (let i = 0; i < COUNT; i += 1) {
    if (guide(2) > 0 && OF[i].job === MOVED && OF[i].n === 0) {
      // Its shadow, while it is off the plan.
      const { x, y, up } = jobAt(MOVED, local);
      if (up > 0) {
        ctx.save();
        ctx.shadowColor = `rgba(11,14,17,${0.34 * up * guide(2)})`;
        ctx.shadowBlur = 22 * up * scale;
        ctx.shadowOffsetY = 12 * up * scale;
        ctx.fillStyle = "#F75440";
        ctx.fillRect(x, y, 4 * SLOT, 36);
        ctx.restore();
      }
    }
    const k = smootherstep(clamp(mix * 1.6 - (i / COUNT) * 0.6));
    const a = SHAPES[from](i, mix > 0 && from !== Math.round(stage) ? 1 : local, seconds);
    const b = k > 0 ? SHAPES[to](i, Math.round(stage) === to ? local : 0, seconds) : a;
    // A mark is ink or orange. It passes the muddy middle quickly.
    const hot = smootherstep((lerp(a.hot, b.hot, k) - 0.4) / 0.2);
    const mw = lerp(a.w, b.w, k);
    const mh = lerp(a.h, b.h, k);
    ctx.fillStyle = `rgb(${Math.round(lerp(11, 247, hot))},${Math.round(lerp(14, 84, hot))},${Math.round(lerp(17, 64, hot))})`;
    ctx.beginPath();
    ctx.roundRect(lerp(a.x, b.x, k), lerp(a.y, b.y, k), mw, mh, Math.min(lerp(a.r, b.r, k), mw / 2, mh / 2));
    ctx.fill();
    // A turned flange: raised face, bore and six bolt holes. On a doubtful part the bore sits off centre.
    const part = lerp(from === 1 ? 1 : 0, to === 1 ? 1 : 0, k);
    if (part > 0.02) {
      const [cx, cy] = [lerp(a.x, b.x, k) + mw / 2, lerp(a.y, b.y, k) + mh / 2];
      const size = (mw / 46) * smootherstep((part - 0.3) / 0.7);
      const off = HELD.includes(i) ? 3.2 : 0;
      ctx.strokeStyle = `rgba(255,255,255,${0.55 * part})`;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(cx, cy, 11.5 * size, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = `rgba(255,255,255,${part})`;
      ctx.beginPath();
      ctx.arc(cx + off, cy - off * 0.6, 6.6 * size, 0, Math.PI * 2);
      ctx.fill();
      for (let n = 0; n < 6; n += 1) {
        const turn = (n / 6) * Math.PI * 2 + chance(i, 5) * 6;
        ctx.beginPath();
        ctx.arc(cx + Math.cos(turn) * 17 * size, cy + Math.sin(turn) * 17 * size, 2 * size, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
  if (guide(2) > 0) {
    // What each job is, written on it.
    const size = Math.max(14, 11 / scale);
    ctx.font = `500 ${size}px ${font}`;
    ctx.textAlign = "left";
    ctx.fillStyle = `rgba(255,255,255,${guide(2)})`;
    JOBS.forEach((j, n) => {
      const { x, y } = jobAt(n, local);
      ctx.fillText(j.name, x + 10, y + 18 + size * 0.35);
    });
  }
  ctx.restore();
}
