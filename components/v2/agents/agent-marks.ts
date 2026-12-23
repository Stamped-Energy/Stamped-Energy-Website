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
  // Planning: four machines, jobs that slide into a better order.
  (i, t) => {
    const row = Math.floor(i / 12);
    const n = i % 12;
    const job = Math.floor(n / 4);
    const before = [[0, 215, 390], [70, 190, 420], [30, 260, 400], [110, 270, 440]][row][job];
    const after = [[0, 150, 300], [40, 190, 340], [80, 230, 380], [120, 270, 420]][row][job];
    const k = ease(t, 0.15 + job * 0.12, 0.55 + job * 0.12);
    const seg = 33;
    return {
      x: 30 + lerp(before, after, k) + (n % 4) * seg,
      y: 92 + row * 74,
      w: seg + 0.8,
      h: 34,
      r: 0,
      hot: job === 1 ? ease(t, 0.05, 0.25) : 0,
    };
  },
  // Maintenance: a healthy hum, then one band that grows.
  (i, t, s) => {
    const x = 30 + (i / (COUNT - 1)) * 540;
    const centre = Math.exp(-(((i - 33) / 4.2) ** 2));
    const base = 30 + Math.abs(Math.sin(i * 0.9)) * 26 + noise(i) * 8;
    const wear = centre * ease(t, 0.1, 0.7) * 220;
    const h = base + wear * (0.9 + Math.sin(s * 5 + i) * 0.1);
    return { x: x - 3, y: 220 - h / 2, w: 6, h, r: 3, hot: centre > 0.3 ? ease(t, 0.3, 0.6) : 0 };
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
    ruler(guide(2), 396, 30, 570, ["22:00", "00:00", "02:00", "04:00", "06:00"], 4);
    ["Press 1", "Press 2", "Furnace", "Lathe"].forEach((t, row) => text(t, 30, 80 + row * 74, guide(2)));
    ctx.strokeStyle = `rgba(11,14,17,${0.14 * guide(2)})`;
    for (let row = 0; row < 4; row += 1) {
      ctx.beginPath();
      ctx.moveTo(30, 131 + row * 74);
      ctx.lineTo(570, 131 + row * 74);
      ctx.stroke();
    }
  }
  if (guide(3) > 0) {
    ruler(guide(3), 396, 30, 570, ["Low", "Pitch", "High"], 16);
    ctx.strokeStyle = `rgba(11,14,17,${0.22 * guide(3)})`;
    ctx.beginPath();
    ctx.moveTo(10, 220);
    ctx.lineTo(590, 220);
    ctx.stroke();
  }

  for (let i = 0; i < COUNT; i += 1) {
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
        const turn = (n / 6) * Math.PI * 2 + 0.5;
        ctx.beginPath();
        ctx.arc(cx + Math.cos(turn) * 17 * size, cy + Math.sin(turn) * 17 * size, 2 * size, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
  ctx.restore();
}
