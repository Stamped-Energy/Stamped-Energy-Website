import type {
  AgentChartConfig,
  IndustryAgentCell,
  MaintenanceChartConfig,
  PlanningChartConfig,
  ProcessChartConfig,
  QualityChartConfig,
} from "@/lib/content/industry-page-types";

/* ── Strict neutral + orange palette (zero blue, green, or blue-slate) ─────── */
const INK = "#0B0E11";
const ORANGE = "#F75440";
const GREY = "#5C6168";
const GREY_MID = "#8A8D91";
const GREY_LIGHT = "#B8BCC2";
const HAIR = "#D6D8DC";
const RULE = "#E6E8EB";
const SURFACE = "#F5F5F6";
const SURFACE_ALT = "#EBECEF";
const WHITE = "#FFFFFF";

const SANS = "var(--font-dm-sans), 'DM Sans', system-ui, sans-serif";
const MONO = "var(--font-azeret-mono), 'Azeret Mono', ui-monospace, monospace";

/* ── Defaults (keep data-driven for all five industry pages) ───────────────── */
const DEFAULT_PROCESS: ProcessChartConfig = {
  headerLeft: "Setting space, induction heater",
  headerRight: "Illustrative, kWh/t contours",
  xLabel: "Billet exit temp (°C)",
  yLabel: "Soak time (s)",
  xTicks: ["1140", "1175", "1210", "1245"],
  yTicks: ["85", "65", "45"],
  limitLabel: "Signed limits",
  nowLabel: "Current",
  chosenLabel: "Chosen",
  annotation: "Chosen setting, lowest energy inside signed limits",
};

const DEFAULT_QUALITY: QualityChartConfig = {
  headerLeft: "SPC trend, surface hardness",
  headerRight: "Illustrative, 18 lots",
  unit: "HRC",
  uslLabel: "USL 63.0",
  clLabel: "CL 61.0",
  lslLabel: "LSL 59.0",
  flagLabel: "Drift flagged",
  histLabel: "Lot spread",
  annotation: "Four lots climb in a row, flagged before USL",
};

const DEFAULT_PLANNING: PlanningChartConfig = {
  headerLeft: "Shift schedule, four lines",
  headerRight: "Illustrative, 06:00 to 18:00",
  lines: ["IH-1", "FP-1", "FP-2", "CNC-4"],
  peakLabel: "Peak tariff",
  peakRange: "14:00 to 17:00",
  stopLabel: "Stop",
  movedJob: "Q-142",
  otherJobs: ["Q-138", "Q-139", "Q-144", "Q-141", "Q-146"],
  annotation: "Q-142 moves to sister press FP-2 and finishes before the peak tariff",
};

const DEFAULT_MAINTENANCE: MaintenanceChartConfig = {
  headerLeft: "Wear trend, press tonnage",
  headerRight: "Illustrative, 20-day window",
  unit: "t",
  limitLabel: "Watch limit 525 t",
  yTicks: ["550", "490", "430"],
  windowLabel: "Planned window",
  windowSub: "Sun 02:00",
  annotation: "Planned window, Sun 02:00, before the forecast reaches the limit",
};

/* ── Deterministic PRNG for SSR-safe measurement texture ───────────────────── */
function createRng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function gauss(r: () => number) {
  let u = 0;
  let v = 0;
  while (u === 0) u = r();
  while (v === 0) v = r();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}

const r1 = (n: number) => Math.round(n * 10) / 10;

/* ══════════════════════════════════════════════════════════════════════════════
 * PRECOMPUTED GEOMETRY (computed once at module load)
 * ══════════════════════════════════════════════════════════════════════════════ */

// ── 1. Process topographic contours (marching squares in data coords) ────────
const P_X0 = 1140;
const P_X1 = 1245;
const P_Y0 = 45;
const P_Y1 = 85;
const P_CX = 1204;
const P_CY = 69;

function processEnergy(t: number, s: number): number {
  const th = (-13 * Math.PI) / 180;
  const dx = t - P_CX;
  const dy = s - P_CY;
  const u = dx * Math.cos(th) - dy * Math.sin(th);
  const v = dx * Math.sin(th) + dy * Math.cos(th);
  const A = 24;
  const Bs = 8.6;
  const ph = Math.atan2(v / Bs, u / A);
  const wob =
    1 +
    0.045 * Math.sin(3 * ph + 0.7) +
    0.028 * Math.sin(5 * ph + 2.1) +
    0.02 * Math.cos(2 * ph);
  return 480 + 60 * ((u / A) ** 2 + (v / Bs) ** 2) * wob * wob + 0.05 * dx;
}

type Pt = [number, number];

function buildProcessContours() {
  const nx = 140;
  const ny = 100;
  const gx = (i: number) => P_X0 + (i / nx) * (P_X1 - P_X0);
  const gy = (j: number) => P_Y0 + (j / ny) * (P_Y1 - P_Y0);
  const grid: number[][] = [];
  for (let j = 0; j <= ny; j++) {
    const row: number[] = [];
    for (let i = 0; i <= nx; i++) row.push(processEnergy(gx(i), gy(j)));
    grid.push(row);
  }

  function extractLevel(level: number): Pt[][] {
    const segs: [Pt, Pt][] = [];
    const ip = (a: number, b: number) => (level - a) / (b - a);
    for (let j = 0; j < ny; j++) {
      for (let i = 0; i < nx; i++) {
        const v0 = grid[j][i];
        const v1 = grid[j][i + 1];
        const v2 = grid[j + 1][i + 1];
        const v3 = grid[j + 1][i];
        const pts: Pt[] = [];
        if ((v0 < level) !== (v1 < level)) pts.push([gx(i) + ip(v0, v1) * (gx(i + 1) - gx(i)), gy(j)]);
        if ((v1 < level) !== (v2 < level)) pts.push([gx(i + 1), gy(j) + ip(v1, v2) * (gy(j + 1) - gy(j))]);
        if ((v3 < level) !== (v2 < level)) pts.push([gx(i) + ip(v3, v2) * (gx(i + 1) - gx(i)), gy(j + 1)]);
        if ((v0 < level) !== (v3 < level)) pts.push([gx(i), gy(j) + ip(v0, v3) * (gy(j + 1) - gy(j))]);
        if (pts.length === 2) segs.push([pts[0], pts[1]]);
        else if (pts.length === 4) {
          segs.push([pts[0], pts[1]]);
          segs.push([pts[2], pts[3]]);
        }
      }
    }
    const key = (p: Pt) => `${p[0].toFixed(3)},${p[1].toFixed(3)}`;
    const adj = new Map<string, number[]>();
    segs.forEach((s, k) => {
      for (const p of s) {
        const kk = key(p);
        const list = adj.get(kk);
        if (list) list.push(k);
        else adj.set(kk, [k]);
      }
    });
    const used = new Array<boolean>(segs.length).fill(false);
    const lines: Pt[][] = [];
    for (let k = 0; k < segs.length; k++) {
      if (used[k]) continue;
      used[k] = true;
      const line: Pt[] = [segs[k][0], segs[k][1]];
      let grow = true;
      while (grow) {
        grow = false;
        for (const end of [0, 1] as const) {
          const p = end ? line[line.length - 1] : line[0];
          const cands = adj.get(key(p)) ?? [];
          for (const c of cands) {
            if (!used[c]) {
              used[c] = true;
              const other = key(segs[c][0]) === key(p) ? segs[c][1] : segs[c][0];
              if (end) line.push(other);
              else line.unshift(other);
              grow = true;
              break;
            }
          }
        }
      }
      // Decimate slightly for compact SVG paths
      const dec: Pt[] = [];
      for (let m = 0; m < line.length; m += 2) dec.push(line[m]);
      if (line.length > 1) dec.push(line[line.length - 1]);
      lines.push(dec);
    }
    return lines;
  }

  const levels: { level: number; lines: Pt[][] }[] = [];
  for (let l = 485; l <= 575; l += 5) {
    levels.push({ level: l, lines: extractLevel(l) });
  }

  // Find inline knockout label anchors along staggered angles in the lower-right slope
  const labelSpecs: { level: number; text: string; targetAngleDeg: number }[] = [
    { level: 490, text: "490 kWh/t", targetAngleDeg: -74 },
    { level: 500, text: "500", targetAngleDeg: -58 },
    { level: 510, text: "510", targetAngleDeg: -45 },
    { level: 520, text: "520", targetAngleDeg: -36 },
    { level: 530, text: "530", targetAngleDeg: -10 },
  ];

  const inlineLabels = labelSpecs.map(({ level, text, targetAngleDeg }) => {
    const entry = levels.find((e) => e.level === level);
    const targetRad = (targetAngleDeg * Math.PI) / 180;
    let bestPt: Pt = [P_CX + 10, P_CY - 6];
    let bestPrev: Pt = [P_CX + 9, P_CY - 6];
    let bestNext: Pt = [P_CX + 11, P_CY - 6];
    let bestDiff = Infinity;

    for (const line of entry?.lines ?? []) {
      for (let i = 1; i < line.length - 1; i++) {
        const [t, s] = line[i];
        // Normalize dx/dy roughly by aspect ratio for angular search
        const ang = Math.atan2((s - P_CY) / 12, (t - P_CX) / 30);
        let diff = Math.abs(ang - targetRad);
        if (diff > Math.PI) diff = 2 * Math.PI - diff;
        if (diff < bestDiff) {
          bestDiff = diff;
          bestPt = line[i];
          bestPrev = line[Math.max(0, i - 2)];
          bestNext = line[Math.min(line.length - 1, i + 2)];
        }
      }
    }
    return { level, text, pt: bestPt, prev: bestPrev, next: bestNext };
  });

  return { levels, inlineLabels };
}

const PROCESS_GEO = buildProcessContours();

// Past runs around Current (1171, 56.5)
const PROCESS_PAST_RUNS: Pt[] = (() => {
  const r = createRng(4109);
  const pts: Pt[] = [];
  for (let i = 0; i < 135; i++) {
    const g1 = gauss(r);
    const g2 = gauss(r);
    const t = 1171.5 + g1 * 9.2 + g2 * 2.4;
    const s = 56.5 + g2 * 3.9 + g1 * 0.9;
    if (t > P_X0 + 2 && t < P_X1 - 2 && s > P_Y0 + 1 && s < P_Y1 - 1) {
      pts.push([r1(t), r1(s)]);
    }
  }
  return pts;
})();

const PROCESS_CAND_IN: Pt[] = [
  [1166, 54.0],
  [1179.5, 59.8],
  [1186, 52.3],
  [1196, 57.2],
  [1209, 55.2],
  [1213, 76.2],
];

const PROCESS_CAND_OUT: Pt[] = [
  [1146.5, 50.6],
  [1151, 70.1],
  [1158, 77.8],
  [1224, 58.0],
  [1231, 72.1],
];

// ── 2. Quality SPC + per-part dots + beeswarm ────────────────────────────────
const QUALITY_MEANS = [
  60.92, 61.18, 60.72, 61.08, 60.82, 61.26, 60.9, 61.02, 61.2, 60.8, 61.1,
  61.0, 61.28, 61.5, 61.84, 62.14, 62.42, 62.68,
];

const QUALITY_PARTS: { lot: number; val: number; jitter: number; flagged: boolean }[] = (() => {
  const r = createRng(7721);
  const parts: { lot: number; val: number; jitter: number; flagged: boolean }[] = [];
  QUALITY_MEANS.forEach((m, lot) => {
    const flagged = lot >= 14;
    const count = 10;
    const sd = flagged ? 0.24 : 0.42;
    for (let k = 0; k < count; k++) {
      const raw = m + gauss(r) * sd;
      const val = Math.max(59.35, Math.min(62.94, raw));
      const jitter = (r() - 0.5) * 0.42;
      parts.push({ lot, val: Math.round(val * 100) / 100, jitter, flagged });
    }
  });
  return parts;
})();

// Deterministic horizontal beeswarm offsets in px (for desktop beeswarm panel)
function computeBeeswarm(yOf: (v: number) => number, radius: number) {
  const sorted = [...QUALITY_PARTS].sort((a, b) => a.val - b.val);
  const placed: { x: number; y: number; flagged: boolean }[] = [];
  const minDist = radius * 2.15;
  for (const p of sorted) {
    const py = yOf(p.val);
    let bestX = 0;
    const candidates = [0];
    for (let step = 1; step <= 18; step++) {
      candidates.push(step * radius * 1.95, -step * radius * 1.95);
    }
    for (const cx of candidates) {
      let ok = true;
      for (const q of placed) {
        const dx = cx - q.x;
        const dy = py - q.y;
        if (dx * dx + dy * dy < minDist * minDist) {
          ok = false;
          break;
        }
      }
      if (ok) {
        bestX = cx;
        break;
      }
    }
    placed.push({ x: r1(bestX), y: r1(py), flagged: p.flagged });
  }
  return placed;
}

// ── 4. Maintenance wear curve + daily readings + forecast sample paths ───────
function maintTrend(day: number): number {
  // Smooth monotonic wear from D-14 (442t) to Today (497t)
  const u = (day + 14) / 14; // 0..1
  return 442 + 12 * u + 43 * u * u;
}

const MAINT_HISTORY_PTS: Pt[] = Array.from({ length: 29 }, (_, idx) => {
  const day = -14 + idx * 0.5;
  return [day, r1(maintTrend(day))];
});

const MAINT_READINGS: Pt[] = (() => {
  const r = createRng(9317);
  const pts: Pt[] = [];
  for (let i = 0; i < 84; i++) {
    const day = -14 + r() * 14;
    const val = maintTrend(day) + gauss(r) * 3.8;
    if (val > 432 && val < 516) pts.push([r1(day), r1(val)]);
  }
  return pts;
})();

const MAINT_SAMPLE_PATHS: Pt[][] = (() => {
  const r = createRng(5581);
  const paths: Pt[][] = [];
  for (let k = 0; k < 14; k++) {
    // Spread drift rates realistically across the cone
    const drift = 4.2 + (k / 13) * 4.4 + (r() - 0.5) * 0.9;
    const pts: Pt[] = [[0, 497]];
    let cur = 497;
    for (let step = 1; step <= 12; step++) {
      const day = step * 0.5;
      cur += drift * 0.5 + gauss(r) * 1.45;
      pts.push([day, r1(cur)]);
    }
    paths.push(pts);
  }
  return paths;
})();

/* ══════════════════════════════════════════════════════════════════════════════
 * 1. PROCESS INSTRUMENT (Desktop 900x540 + Mobile 350x290)
 * ══════════════════════════════════════════════════════════════════════════════ */
function ProcessInstrument({ cfg }: { cfg: ProcessChartConfig }) {
  const annotation = cfg.annotation ?? DEFAULT_PROCESS.annotation!;
  // Desktop geometry (900x540, ~1.67:1)
  const W = 900;
  const H = 540;
  const L = 82;
  const R = 866;
  const T = 76;
  const B = 468;
  const xOf = (t: number) => L + ((t - P_X0) / (P_X1 - P_X0)) * (R - L);
  const yOf = (s: number) => B - ((s - P_Y0) / (P_Y1 - P_Y0)) * (B - T);

  const limX1 = xOf(1162);
  const limX2 = xOf(1218);
  const limY1 = yOf(80.5);
  const limY2 = yOf(51.5);

  const curX = xOf(1171.5);
  const curY = yOf(56.5);
  const chX = xOf(P_CX);
  const chY = yOf(P_CY);

  // Shorten arrow so tip stops cleanly at chosen ring edge
  const adx = chX - curX;
  const ady = chY - curY;
  const alen = Math.hypot(adx, ady);
  const arrowStartX = curX + (adx / alen) * 9;
  const arrowStartY = curY + (ady / alen) * 9;
  const arrowEndX = chX - (adx / alen) * 13;
  const arrowEndY = chY - (ady / alen) * 13;

  const polyToD = (pts: Pt[], closed = false) =>
    pts.map((p, idx) => `${idx === 0 ? "M" : "L"}${r1(xOf(p[0]))},${r1(yOf(p[1]))}`).join(" ") +
    (closed ? " Z" : "");

  // Axis rugs: all candidates + 12 evenly sampled past runs
  const rugPoints: Pt[] = [
    ...PROCESS_CAND_IN,
    ...PROCESS_CAND_OUT,
    ...PROCESS_PAST_RUNS.filter((_, i) => i % 11 === 0),
  ];

  // Mobile geometry (350x290 — 1 SVG px = 1 CSS px at 390px viewport!)
  const mW = 350;
  const mH = 290;
  const mL = 44;
  const mR = 336;
  const mT = 18;
  const mB = 238;
  const mxOf = (t: number) => mL + ((t - P_X0) / (P_X1 - P_X0)) * (mR - mL);
  const myOf = (s: number) => mB - ((s - P_Y0) / (P_Y1 - P_Y0)) * (mB - mT);
  const mPolyToD = (pts: Pt[], closed = false) =>
    pts.map((p, idx) => `${idx === 0 ? "M" : "L"}${r1(mxOf(p[0]))},${r1(myOf(p[1]))}`).join(" ") +
    (closed ? " Z" : "");
  const mCurX = mxOf(1171.5);
  const mCurY = myOf(56.5);
  const mChX = mxOf(P_CX);
  const mChY = myOf(P_CY);
  const madx = mChX - mCurX;
  const mady = mChY - mCurY;
  const malen = Math.hypot(madx, mady);

  return (
    <figure className="m-0">
      {/* Desktop SVG */}
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="hidden h-auto w-full select-none sm:block"
        role="img"
        aria-label={`${cfg.headerLeft}: ${annotation}`}
      >
        <defs>
          <clipPath id="proc-plot-clip">
            <rect x={L} y={T} width={R - L} height={B - T} />
          </clipPath>
          <marker
            id="proc-orange-arrow"
            viewBox="0 0 10 10"
            refX="7"
            refY="5"
            markerWidth="7"
            markerHeight="7"
            orient="auto"
          >
            <path d="M 0 1.5 L 8.5 5 L 0 8.5 z" fill={ORANGE} />
          </marker>
        </defs>

        {/* Subtle gridlines */}
        {[1175, 1210].map((v) => (
          <line key={v} x1={xOf(v)} y1={T} x2={xOf(v)} y2={B} stroke={RULE} strokeWidth={0.6} />
        ))}
        {[55, 65, 75].map((v) => (
          <line key={v} x1={L} y1={yOf(v)} x2={R} y2={yOf(v)} stroke={RULE} strokeWidth={0.6} />
        ))}

        {/* Contours + subtle monochrome tonal bowls inside plot clip */}
        <g clipPath="url(#proc-plot-clip)">
          {PROCESS_GEO.levels
            .filter((e) => e.level === 520 || e.level === 505 || e.level === 490)
            .map((e) => {
              const fill = e.level === 520 ? "#F7F7F8" : e.level === 505 ? "#F1F2F4" : "#EAECEF";
              return e.lines.map((line, li) => (
                <path key={`fill-${e.level}-${li}`} d={polyToD(line, true)} fill={fill} stroke="none" />
              ));
            })}

          {PROCESS_GEO.levels.map((e) => {
            const isMajor = e.level % 10 === 0;
            return e.lines.map((line, li) => (
              <path
                key={`c-${e.level}-${li}`}
                d={polyToD(line, false)}
                fill="none"
                stroke={isMajor ? GREY_LIGHT : HAIR}
                strokeWidth={isMajor ? 0.9 : 0.55}
              />
            ));
          })}

          {/* Past runs texture around Current */}
          {PROCESS_PAST_RUNS.map(([t, s], i) => (
            <circle
              key={`pr-${i}`}
              cx={xOf(t)}
              cy={yOf(s)}
              r={1.65}
              fill={INK}
              fillOpacity={0.14}
            />
          ))}

          {/* Inline topographic knockout labels riding their own contour lines */}
          {PROCESS_GEO.inlineLabels.map(({ level, text, pt, prev, next }) => {
            const px = xOf(pt[0]);
            const py = yOf(pt[1]);
            let angle = (Math.atan2(yOf(next[1]) - yOf(prev[1]), xOf(next[0]) - xOf(prev[0])) * 180) / Math.PI;
            if (angle > 90) angle -= 180;
            if (angle < -90) angle += 180;
            return (
              <text
                key={`clab-${level}`}
                x={px}
                y={py}
                transform={`rotate(${r1(angle)} ${r1(px)} ${r1(py)})`}
                textAnchor="middle"
                dominantBaseline="central"
                fontFamily={MONO}
                fontSize={12.5}
                fill={GREY}
                stroke={WHITE}
                strokeWidth={5.5}
                strokeLinejoin="round"
                paintOrder="stroke"
              >
                {text}
              </text>
            );
          })}
        </g>

        {/* Signed limits box */}
        <rect
          x={limX1}
          y={limY1}
          width={limX2 - limX1}
          height={limY2 - limY1}
          fill="none"
          stroke={INK}
          strokeWidth={1.1}
          strokeDasharray="6 4"
        />
        <text
          x={limX1 + 12}
          y={limY1 + 4}
          fontFamily={SANS}
          fontSize={13.5}
          fontWeight={500}
          fill={INK}
          stroke={WHITE}
          strokeWidth={6}
          strokeLinejoin="round"
          paintOrder="stroke"
        >
          {cfg.limitLabel}
        </text>

        {/* Evaluated candidates (outside = hollow, inside = solid dark neutral) */}
        {PROCESS_CAND_OUT.map(([t, s], i) => (
          <circle
            key={`co-${i}`}
            cx={xOf(t)}
            cy={yOf(s)}
            r={3.8}
            fill={WHITE}
            stroke={GREY_MID}
            strokeWidth={1.1}
          />
        ))}
        {PROCESS_CAND_IN.map(([t, s], i) => (
          <circle key={`ci-${i}`} cx={xOf(t)} cy={yOf(s)} r={3.5} fill={GREY} />
        ))}

        {/* Dimension callout from Current to Chosen (A + C merged, zero clip) */}
        <line x1={curX} y1={curY - 12} x2={curX} y2={44} stroke={GREY_LIGHT} strokeWidth={0.75} />
        <line x1={chX} y1={chY - 16} x2={chX} y2={44} stroke={GREY_LIGHT} strokeWidth={0.75} />
        <line x1={curX + 2} y1={52} x2={chX - 2} y2={52} stroke={GREY} strokeWidth={0.95} />
        {/* Crisp open arrowheads on dimension line */}
        <path
          d={`M ${r1(curX + 7)} 48.5 L ${r1(curX + 1)} 52 L ${r1(curX + 7)} 55.5`}
          fill="none"
          stroke={GREY}
          strokeWidth={0.95}
        />
        <path
          d={`M ${r1(chX - 7)} 48.5 L ${r1(chX - 1)} 52 L ${r1(chX - 7)} 55.5`}
          fill="none"
          stroke={GREY}
          strokeWidth={0.95}
        />
        <text
          x={(curX + chX) / 2}
          y={33}
          textAnchor="middle"
          fontFamily={SANS}
          fontSize={15.5}
          fontWeight={500}
          fill={INK}
        >
          {annotation}
        </text>

        {/* Orange vector from Current to Chosen (the single orange mark) */}
        <line
          x1={arrowStartX}
          y1={arrowStartY}
          x2={arrowEndX}
          y2={arrowEndY}
          stroke={ORANGE}
          strokeWidth={2}
          markerEnd="url(#proc-orange-arrow)"
        />
        <circle cx={curX} cy={curY} r={5.2} fill={INK} />
        <text
          x={curX}
          y={curY + 21}
          textAnchor="middle"
          fontFamily={SANS}
          fontSize={13.5}
          fontWeight={500}
          fill={INK}
          stroke={WHITE}
          strokeWidth={4}
          paintOrder="stroke"
        >
          {cfg.nowLabel}
        </text>
        <circle cx={chX} cy={chY} r={12} fill="none" stroke={ORANGE} strokeWidth={1} strokeOpacity={0.45} />
        <circle cx={chX} cy={chY} r={5.6} fill={ORANGE} />

        {/* Axes (1.25px) + major/minor tick hierarchy + marginal rugs */}
        <line x1={L} y1={T} x2={L} y2={B} stroke={INK} strokeWidth={1.25} />
        <line x1={L} y1={B} x2={R} y2={B} stroke={INK} strokeWidth={1.25} />

        {/* Rugs along inner x and y axes */}
        {rugPoints.map(([t, s], i) => (
          <g key={`rug-${i}`}>
            <line x1={xOf(t)} y1={B} x2={xOf(t)} y2={B - 5} stroke={GREY_MID} strokeWidth={0.7} />
            <line x1={L} y1={yOf(s)} x2={L + 5} y2={yOf(s)} stroke={GREY_MID} strokeWidth={0.7} />
          </g>
        ))}

        {/* X major + minor ticks */}
        {[1140, 1157.5, 1175, 1192.5, 1210, 1227.5, 1245].map((v, i) => {
          const major = i % 2 === 0;
          const x = xOf(v);
          const label = cfg.xTicks[i / 2];
          return (
            <g key={`xt-${v}`}>
              <line
                x1={x}
                y1={B}
                x2={x}
                y2={B + (major ? 7 : 4)}
                stroke={major ? INK : GREY_MID}
                strokeWidth={major ? 1 : 0.6}
              />
              {major && label && (
                <text
                  x={x}
                  y={B + 24}
                  textAnchor="middle"
                  fontFamily={MONO}
                  fontSize={13}
                  fill={GREY}
                >
                  {label}
                </text>
              )}
            </g>
          );
        })}

        {/* Y major + minor ticks */}
        {[45, 50, 55, 60, 65, 70, 75, 80, 85].map((v) => {
          const major = v % 10 === 5;
          const y = yOf(v);
          return (
            <g key={`yt-${v}`}>
              <line
                x1={L}
                y1={y}
                x2={L - (major ? 7 : 4)}
                y2={y}
                stroke={major ? INK : GREY_MID}
                strokeWidth={major ? 1 : 0.6}
              />
              {major && (
                <text
                  x={L - 12}
                  y={y + 4.5}
                  textAnchor="end"
                  fontFamily={MONO}
                  fontSize={13}
                  fill={GREY}
                >
                  {v}
                </text>
              )}
            </g>
          );
        })}

        {/* Axis labels */}
        <text
          x={(L + R) / 2}
          y={522}
          textAnchor="middle"
          fontFamily={SANS}
          fontSize={14}
          fill={GREY}
        >
          {cfg.xLabel}
        </text>
        <text
          x={22}
          y={(T + B) / 2}
          textAnchor="middle"
          transform={`rotate(-90 22 ${r1((T + B) / 2)})`}
          fontFamily={SANS}
          fontSize={14}
          fill={GREY}
        >
          {cfg.yLabel}
        </text>
      </svg>

      {/* Dedicated Mobile SVG (350x290 -> 1:1 CSS px at 390px, all labels >= 12px) */}
      <svg
        viewBox={`0 0 ${mW} ${mH}`}
        className="block h-auto w-full select-none sm:hidden"
        role="img"
        aria-label={`${cfg.headerLeft}: ${annotation}`}
      >
        <defs>
          <clipPath id="proc-m-clip">
            <rect x={mL} y={mT} width={mR - mL} height={mB - mT} />
          </clipPath>
          <marker
            id="proc-m-arrow"
            viewBox="0 0 10 10"
            refX="7"
            refY="5"
            markerWidth="6"
            markerHeight="6"
            orient="auto"
          >
            <path d="M 0 1.5 L 8.5 5 L 0 8.5 z" fill={ORANGE} />
          </marker>
        </defs>

        <g clipPath="url(#proc-m-clip)">
          {PROCESS_GEO.levels
            .filter((e) => e.level === 520 || e.level === 505 || e.level === 490)
            .map((e) => {
              const fill = e.level === 520 ? "#F7F7F8" : e.level === 505 ? "#F1F2F4" : "#EAECEF";
              return e.lines.map((line, li) => (
                <path key={`mf-${e.level}-${li}`} d={mPolyToD(line, true)} fill={fill} />
              ));
            })}
          {PROCESS_GEO.levels
            .filter((e) => e.level % 10 === 0)
            .map((e) =>
              e.lines.map((line, li) => (
                <path
                  key={`mc-${e.level}-${li}`}
                  d={mPolyToD(line, false)}
                  fill="none"
                  stroke={GREY_LIGHT}
                  strokeWidth={0.8}
                />
              ))
            )}
          {PROCESS_PAST_RUNS.filter((_, i) => i % 2 === 0).map(([t, s], i) => (
            <circle key={`mpr-${i}`} cx={mxOf(t)} cy={myOf(s)} r={1.3} fill={INK} fillOpacity={0.15} />
          ))}
        </g>

        <rect
          x={mxOf(1162)}
          y={myOf(80.5)}
          width={mxOf(1218) - mxOf(1162)}
          height={myOf(51.5) - myOf(80.5)}
          fill="none"
          stroke={INK}
          strokeWidth={1}
          strokeDasharray="5 3"
        />
        <text
          x={mxOf(1162) + 6}
          y={myOf(80.5) + 4}
          fontFamily={SANS}
          fontSize={12}
          fontWeight={500}
          fill={INK}
          stroke={WHITE}
          strokeWidth={4}
          paintOrder="stroke"
        >
          {cfg.limitLabel}
        </text>

        {PROCESS_CAND_IN.map(([t, s], i) => (
          <circle key={`mci-${i}`} cx={mxOf(t)} cy={myOf(s)} r={2.6} fill={GREY} />
        ))}
        {PROCESS_CAND_OUT.map(([t, s], i) => (
          <circle key={`mco-${i}`} cx={mxOf(t)} cy={myOf(s)} r={2.8} fill={WHITE} stroke={GREY_MID} strokeWidth={1} />
        ))}

        <line
          x1={mCurX + (madx / malen) * 7}
          y1={mCurY + (mady / malen) * 7}
          x2={mChX - (madx / malen) * 10}
          y2={mChY - (mady / malen) * 10}
          stroke={ORANGE}
          strokeWidth={1.8}
          markerEnd="url(#proc-m-arrow)"
        />
        <circle cx={mCurX} cy={mCurY} r={4} fill={INK} />
        <text
          x={mCurX}
          y={mCurY + 16}
          textAnchor="middle"
          fontFamily={SANS}
          fontSize={12}
          fontWeight={500}
          fill={INK}
          stroke={WHITE}
          strokeWidth={3.5}
          paintOrder="stroke"
        >
          {cfg.nowLabel}
        </text>
        <circle cx={mChX} cy={mChY} r={8.5} fill="none" stroke={ORANGE} strokeWidth={0.9} strokeOpacity={0.45} />
        <circle cx={mChX} cy={mChY} r={4.2} fill={ORANGE} />

        <line x1={mL} y1={mT} x2={mL} y2={mB} stroke={INK} strokeWidth={1.2} />
        <line x1={mL} y1={mB} x2={mR} y2={mB} stroke={INK} strokeWidth={1.2} />
        {[1140, 1175, 1210, 1245].map((v, i) => (
          <g key={`mxt-${v}`}>
            <line x1={mxOf(v)} y1={mB} x2={mxOf(v)} y2={mB + 5} stroke={INK} strokeWidth={0.9} />
            <text
              x={mxOf(v)}
              y={mB + 19}
              textAnchor={i === 0 ? "start" : i === 3 ? "end" : "middle"}
              fontFamily={MONO}
              fontSize={12}
              fill={GREY}
            >
              {cfg.xTicks[i]}
            </text>
          </g>
        ))}
        {[45, 65, 85].map((v) => (
          <g key={`myt-${v}`}>
            <line x1={mL} y1={myOf(v)} x2={mL - 5} y2={myOf(v)} stroke={INK} strokeWidth={0.9} />
            <text x={mL - 8} y={myOf(v) + 4} textAnchor="end" fontFamily={MONO} fontSize={12} fill={GREY}>
              {v}
            </text>
          </g>
        ))}
        <text x={(mL + mR) / 2} y={282} textAnchor="middle" fontFamily={SANS} fontSize={12.5} fill={GREY}>
          {cfg.xLabel}
        </text>
      </svg>

      <figcaption className="mt-3 block text-[0.9rem] font-medium leading-[1.4] text-[#0B0E11] sm:hidden">
        {annotation}
      </figcaption>
    </figure>
  );
}

/* ══════════════════════════════════════════════════════════════════════════════
 * 2. QUALITY SPC + BEESWARM (Desktop 900x540 + Mobile 350x290)
 * ══════════════════════════════════════════════════════════════════════════════ */
function QualityInstrument({ cfg }: { cfg: QualityChartConfig }) {
  const annotation = cfg.annotation ?? DEFAULT_QUALITY.annotation!;

  // Desktop geometry
  const W = 900;
  const H = 540;
  const L = 82;
  const R = 708;
  const T = 76;
  const B = 468;
  const yMin = 58.6;
  const yMax = 63.4;

  const xOf = (lotIdx: number) => L + 22 + (lotIdx / 17) * (R - L - 56);
  const yOf = (v: number) => B - ((v - yMin) / (yMax - yMin)) * (B - T);

  const swarmSepX = 738;
  const swarmCx = 812;
  const swarmPts = computeBeeswarm(yOf, 2.35);

  const normalPath = QUALITY_MEANS.slice(0, 15)
    .map((v, i) => `${i === 0 ? "M" : "L"}${r1(xOf(i))},${r1(yOf(v))}`)
    .join(" ");
  const driftPath = QUALITY_MEANS.slice(14)
    .map((v, i) => `${i === 0 ? "M" : "L"}${r1(xOf(i + 14))},${r1(yOf(v))}`)
    .join(" ");

  const lastLotX = xOf(17);
  const lastLotY = yOf(QUALITY_MEANS[17]);
  const uslY = yOf(63.0);
  const clY = yOf(61.0);
  const lslY = yOf(59.0);
  const gapX = lastLotX + 22;

  // Mobile geometry (350x290)
  const mW = 350;
  const mH = 290;
  const mL = 48;
  const mR = 336;
  const mT = 26;
  const mB = 246;
  const mxOf = (lotIdx: number) => mL + 10 + (lotIdx / 17) * (mR - mL - 26);
  const myOf = (v: number) => mB - ((v - yMin) / (yMax - yMin)) * (mB - mT);

  const mNormalPath = QUALITY_MEANS.slice(0, 15)
    .map((v, i) => `${i === 0 ? "M" : "L"}${r1(mxOf(i))},${r1(myOf(v))}`)
    .join(" ");
  const mDriftPath = QUALITY_MEANS.slice(14)
    .map((v, i) => `${i === 0 ? "M" : "L"}${r1(mxOf(i + 14))},${r1(myOf(v))}`)
    .join(" ");

  return (
    <figure className="m-0">
      {/* Desktop SVG */}
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="hidden h-auto w-full select-none sm:block"
        role="img"
        aria-label={`${cfg.headerLeft}: ${annotation}`}
      >
        {/* Subtle ±1σ normal band around CL 61.0 */}
        <rect
          x={L}
          y={yOf(61.5)}
          width={R - L}
          height={yOf(60.5) - yOf(61.5)}
          fill={SURFACE}
        />

        {/* Horizontal minor gridlines */}
        {[59.5, 60.0, 60.5, 61.5, 62.0, 62.5].map((v) => (
          <line key={`hg-${v}`} x1={L} y1={yOf(v)} x2={R} y2={yOf(v)} stroke={RULE} strokeWidth={0.55} />
        ))}

        {/* Spec & control limits */}
        <line x1={L} y1={uslY} x2={R} y2={uslY} stroke={INK} strokeWidth={1.05} strokeDasharray="5 4" />
        <line x1={L} y1={clY} x2={R} y2={clY} stroke={GREY_LIGHT} strokeWidth={1} />
        <line x1={L} y1={lslY} x2={R} y2={lslY} stroke={GREY_MID} strokeWidth={1} strokeDasharray="5 4" />

        {/* Limit labels */}
        <text x={L + 10} y={uslY - 8} fontFamily={SANS} fontSize={13.5} fontWeight={500} fill={INK}>
          {`${cfg.uslLabel} ${cfg.unit}`}
        </text>
        <text x={R - 8} y={clY - 8} textAnchor="end" fontFamily={SANS} fontSize={13} fill={GREY}>
          {cfg.clLabel}
        </text>
        <text x={L + 10} y={lslY - 8} fontFamily={SANS} fontSize={13} fill={GREY}>
          {cfg.lslLabel}
        </text>

        {/* Per-part measurements texture around each lot mean */}
        {QUALITY_PARTS.map((p, i) => (
          <circle
            key={`qp-${i}`}
            cx={xOf(p.lot) + p.jitter * 14}
            cy={yOf(p.val)}
            r={2}
            fill={INK}
            fillOpacity={p.flagged ? 0.3 : 0.16}
          />
        ))}

        {/* Trend line + lot means */}
        <path d={normalPath} fill="none" stroke={INK} strokeWidth={1.5} />
        <path d={driftPath} fill="none" stroke={ORANGE} strokeWidth={2} />
        {QUALITY_MEANS.map((v, i) => {
          const flagged = i >= 14;
          return (
            <circle
              key={`qm-${i}`}
              cx={xOf(i)}
              cy={yOf(v)}
              r={flagged ? 4.3 : 3.3}
              fill={flagged ? ORANGE : INK}
              stroke={WHITE}
              strokeWidth={1.2}
            />
          );
        })}

        {/* Gap dimension from flagged lot L-18 to USL 63.0 (from A) */}
        <line x1={lastLotX + 6} y1={lastLotY} x2={gapX + 6} y2={lastLotY} stroke={GREY_LIGHT} strokeWidth={0.75} />
        <line x1={gapX} y1={uslY + 2} x2={gapX} y2={lastLotY - 2} stroke={GREY} strokeWidth={0.95} />
        <path
          d={`M ${r1(gapX - 3.5)} ${r1(uslY + 7)} L ${r1(gapX)} ${r1(uslY + 1)} L ${r1(gapX + 3.5)} ${r1(uslY + 7)}`}
          fill="none"
          stroke={GREY}
          strokeWidth={0.95}
        />
        <path
          d={`M ${r1(gapX - 3.5)} ${r1(lastLotY - 7)} L ${r1(gapX)} ${r1(lastLotY - 1)} L ${r1(gapX + 3.5)} ${r1(lastLotY - 7)}`}
          fill="none"
          stroke={GREY}
          strokeWidth={0.95}
        />

        {/* Plain ink sentence annotation on thin grey leader */}
        <path
          d={`M ${r1(xOf(16))} ${r1(yOf(QUALITY_MEANS[16]) - 10)} L ${r1(xOf(15.2))} 38 L ${r1(xOf(12.2))} 38`}
          fill="none"
          stroke={GREY_MID}
          strokeWidth={0.9}
        />
        <text
          x={xOf(12.2) - 10}
          y={43}
          textAnchor="end"
          fontFamily={SANS}
          fontSize={15.5}
          fontWeight={500}
          fill={INK}
        >
          {annotation}
        </text>

        {/* Axes (1.25px) + major/minor ticks + lot rugs */}
        <line x1={L} y1={T} x2={L} y2={B} stroke={INK} strokeWidth={1.25} />
        <line x1={L} y1={B} x2={R} y2={B} stroke={INK} strokeWidth={1.25} />

        {[59.0, 59.5, 60.0, 60.5, 61.0, 61.5, 62.0, 62.5, 63.0].map((v) => {
          const major = Math.abs(v - Math.round(v)) < 0.01;
          const y = yOf(v);
          return (
            <g key={`qyt-${v}`}>
              <line
                x1={L}
                y1={y}
                x2={L - (major ? 7 : 4)}
                y2={y}
                stroke={major ? INK : GREY_MID}
                strokeWidth={major ? 1 : 0.6}
              />
              {major && (
                <text x={L - 12} y={y + 4.5} textAnchor="end" fontFamily={MONO} fontSize={13} fill={GREY}>
                  {v.toFixed(1)}
                </text>
              )}
            </g>
          );
        })}

        {QUALITY_MEANS.map((_, i) => {
          const x = xOf(i);
          const major = i === 0 || i === 5 || i === 11 || i === 17;
          const flagged = i >= 14;
          return (
            <g key={`qxt-${i}`}>
              {/* Inner rug tick */}
              <line
                x1={x}
                y1={B}
                x2={x}
                y2={B - 5}
                stroke={flagged ? ORANGE : GREY_MID}
                strokeWidth={flagged ? 0.9 : 0.65}
              />
              {/* Outer tick */}
              <line
                x1={x}
                y1={B}
                x2={x}
                y2={B + (major ? 7 : 4)}
                stroke={major ? INK : GREY_MID}
                strokeWidth={major ? 1 : 0.6}
              />
              {major && (
                <text x={x} y={B + 24} textAnchor="middle" fontFamily={MONO} fontSize={13} fill={GREY}>
                  {`L-${String(i + 1).padStart(2, "0")}`}
                </text>
              )}
            </g>
          );
        })}

        {/* Y axis label */}
        <text
          x={20}
          y={(T + B) / 2}
          textAnchor="middle"
          transform={`rotate(-90 20 ${r1((T + B) / 2)})`}
          fontFamily={SANS}
          fontSize={14}
          fill={GREY}
        >
          {`Surface hardness (${cfg.unit})`}
        </text>

        {/* Lot spread beeswarm panel on exact same HRC scale */}
        <line x1={swarmSepX} y1={T} x2={swarmSepX} y2={B} stroke={RULE} strokeWidth={1} />
        <line x1={swarmSepX} y1={uslY} x2={876} y2={uslY} stroke={RULE} strokeWidth={0.75} strokeDasharray="4 4" />
        <line x1={swarmSepX} y1={lslY} x2={876} y2={lslY} stroke={RULE} strokeWidth={0.75} strokeDasharray="4 4" />
        {swarmPts.map((p, i) => (
          <circle
            key={`sw-${i}`}
            cx={swarmCx + p.x}
            cy={p.y}
            r={2.2}
            fill={p.flagged ? GREY : "#C6C9CE"}
          />
        ))}
        <text x={swarmCx} y={B + 24} textAnchor="middle" fontFamily={SANS} fontSize={13.5} fill={GREY}>
          {cfg.histLabel}
        </text>
      </svg>

      {/* Dedicated Mobile SVG (350x290, all labels >= 12px) */}
      <svg
        viewBox={`0 0 ${mW} ${mH}`}
        className="block h-auto w-full select-none sm:hidden"
        role="img"
        aria-label={`${cfg.headerLeft}: ${annotation}`}
      >
        <rect
          x={mL}
          y={myOf(61.5)}
          width={mR - mL}
          height={myOf(60.5) - myOf(61.5)}
          fill={SURFACE}
        />
        <line x1={mL} y1={myOf(63.0)} x2={mR} y2={myOf(63.0)} stroke={INK} strokeWidth={1} strokeDasharray="4 3" />
        <line x1={mL} y1={myOf(61.0)} x2={mR} y2={myOf(61.0)} stroke={GREY_LIGHT} strokeWidth={0.9} />
        <line x1={mL} y1={myOf(59.0)} x2={mR} y2={myOf(59.0)} stroke={GREY_MID} strokeWidth={0.9} strokeDasharray="4 3" />

        <text x={mL + 6} y={myOf(63.0) - 6} fontFamily={SANS} fontSize={12} fontWeight={500} fill={INK}>
          {`${cfg.uslLabel} ${cfg.unit}`}
        </text>
        <text x={mL + 6} y={myOf(59.0) - 5} fontFamily={SANS} fontSize={12} fill={GREY}>
          {cfg.lslLabel}
        </text>

        {QUALITY_PARTS.filter((_, i) => i % 2 === 0).map((p, i) => (
          <circle
            key={`mqp-${i}`}
            cx={mxOf(p.lot) + p.jitter * 6}
            cy={myOf(p.val)}
            r={1.4}
            fill={INK}
            fillOpacity={p.flagged ? 0.3 : 0.16}
          />
        ))}
        <path d={mNormalPath} fill="none" stroke={INK} strokeWidth={1.4} />
        <path d={mDriftPath} fill="none" stroke={ORANGE} strokeWidth={1.9} />
        {QUALITY_MEANS.map((v, i) => (
          <circle
            key={`mqm-${i}`}
            cx={mxOf(i)}
            cy={myOf(v)}
            r={i >= 14 ? 3.4 : 2.5}
            fill={i >= 14 ? ORANGE : INK}
          />
        ))}

        <line x1={mL} y1={mT} x2={mL} y2={mB} stroke={INK} strokeWidth={1.2} />
        <line x1={mL} y1={mB} x2={mR} y2={mB} stroke={INK} strokeWidth={1.2} />
        {[59.0, 61.0, 63.0].map((v) => (
          <g key={`mqyt-${v}`}>
            <line x1={mL} y1={myOf(v)} x2={mL - 5} y2={myOf(v)} stroke={INK} strokeWidth={0.9} />
            <text x={mL - 8} y={myOf(v) + 4} textAnchor="end" fontFamily={MONO} fontSize={12} fill={GREY}>
              {v.toFixed(1)}
            </text>
          </g>
        ))}
        {[0, 5, 11, 17].map((i) => (
          <g key={`mqxt-${i}`}>
            <line x1={mxOf(i)} y1={mB} x2={mxOf(i)} y2={mB + 5} stroke={INK} strokeWidth={0.9} />
            <text
              x={mxOf(i)}
              y={mB + 19}
              textAnchor={i === 0 ? "start" : i === 17 ? "end" : "middle"}
              fontFamily={MONO}
              fontSize={12}
              fill={GREY}
            >
              {`L-${String(i + 1).padStart(2, "0")}`}
            </text>
          </g>
        ))}
      </svg>

      <figcaption className="mt-3 block text-[0.9rem] font-medium leading-[1.4] text-[#0B0E11] sm:hidden">
        {annotation}
      </figcaption>
    </figure>
  );
}

/* ══════════════════════════════════════════════════════════════════════════════
 * 3. PLANNING SHIFT SCHEDULE (Desktop 900x540 + Mobile 350x290)
 * ══════════════════════════════════════════════════════════════════════════════ */
function PlanningInstrument({ cfg }: { cfg: PlanningChartConfig }) {
  const annotation = cfg.annotation ?? DEFAULT_PLANNING.annotation!;
  const peakRange = cfg.peakRange ?? "14:00 to 17:00";

  // Desktop geometry (900x540)
  const W = 900;
  const H = 540;
  const L = 86;
  const R = 868;
  const T = 76;
  const B = 434;
  const tStart = 6;
  const tEnd = 18;
  const xOf = (hr: number) => L + ((hr - tStart) / (tEnd - tStart)) * (R - L);

  const laneH = (B - T) / 4;
  const laneY = (idx: number) => T + idx * laneH + laneH / 2;
  const barH = 38;
  const nowHr = 9.75; // 09:45 press trip moment
  const nowX = xOf(nowHr);

  const peakX1 = xOf(14);
  const peakX2 = xOf(17);

  // Jobs (hr start, hr end)
  const ghostStart = 12.6;
  const ghostEnd = 15.8;
  const movedStart = 10.35;
  const movedEnd = 13.55;

  // Elbow connector from ghost Q-142 bottom center to moved Q-142 right edge
  const ghostCx = xOf((ghostStart + ghostEnd) / 2);
  const ghostBottom = laneY(1) + barH / 2;
  const movedRight = xOf(movedEnd);
  const movedMidY = laneY(2);

  // Top rail transition rugs
  const transitionHrs = [6.2, 6.8, 9.4, 9.75, 10.35, 11.1, 11.5, 11.8, 13.55, 14.0, 15.2, 17.0];

  // Mobile geometry (350x290)
  const mW = 350;
  const mH = 290;
  const mL = 54;
  const mR = 336;
  const mT = 32;
  const mB = 240;
  const mxOf = (hr: number) => mL + ((hr - tStart) / (tEnd - tStart)) * (mR - mL);
  const mLaneH = (mB - mT) / 4;
  const mLaneY = (idx: number) => mT + idx * mLaneH + mLaneH / 2;
  const mBarH = 26;

  return (
    <figure className="m-0">
      {/* Desktop SVG */}
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="hidden h-auto w-full select-none sm:block"
        role="img"
        aria-label={`${cfg.headerLeft}: ${annotation}`}
      >
        <defs>
          <pattern id="plan-co-hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <line x1="0" y1="0" x2="0" y2="6" stroke={GREY_LIGHT} strokeWidth={1.2} />
          </pattern>
        </defs>

        {/* Peak tariff band (14:00 to 17:00) */}
        <rect x={peakX1} y={T} width={peakX2 - peakX1} height={B - T} fill={SURFACE} />

        {/* Peak tariff span dimension (from A) */}
        <line x1={peakX1} y1={T} x2={peakX1} y2={42} stroke={GREY_LIGHT} strokeWidth={0.75} />
        <line x1={peakX2} y1={T} x2={peakX2} y2={42} stroke={GREY_LIGHT} strokeWidth={0.75} />
        <line x1={peakX1 + 2} y1={50} x2={peakX2 - 2} y2={50} stroke={GREY} strokeWidth={0.95} />
        <path
          d={`M ${r1(peakX1 + 7)} 46.5 L ${r1(peakX1 + 1)} 50 L ${r1(peakX1 + 7)} 53.5`}
          fill="none"
          stroke={GREY}
          strokeWidth={0.95}
        />
        <path
          d={`M ${r1(peakX2 - 7)} 46.5 L ${r1(peakX2 - 1)} 50 L ${r1(peakX2 - 7)} 53.5`}
          fill="none"
          stroke={GREY}
          strokeWidth={0.95}
        />
        <text
          x={(peakX1 + peakX2) / 2}
          y={33}
          textAnchor="middle"
          fontFamily={SANS}
          fontSize={13.5}
          fontWeight={500}
          fill={GREY}
        >
          {`${cfg.peakLabel}, ${peakRange}`}
        </text>

        {/* Subtle completed-shift tint left of Now (09:45) + vertical hourly gridlines */}
        <rect x={L} y={T} width={nowX - L} height={B - T} fill="#FAFAFB" />
        {Array.from({ length: 13 }, (_, i) => {
          const hr = 6 + i;
          return (
            <line key={`pg-${hr}`} x1={xOf(hr)} y1={T} x2={xOf(hr)} y2={B} stroke={RULE} strokeWidth={0.6} />
          );
        })}

        {/* Horizontal lane dividers */}
        {[1, 2, 3].map((i) => (
          <line key={`ld-${i}`} x1={L} y1={T + i * laneH} x2={R} y2={T + i * laneH} stroke={RULE} strokeWidth={0.75} />
        ))}

        {/* Top transition rugs (subtle shift schedule density) */}
        {transitionHrs.map((hr, i) => (
          <line key={`tr-${i}`} x1={xOf(hr)} y1={T} x2={xOf(hr)} y2={T + 5} stroke={GREY_LIGHT} strokeWidth={0.75} />
        ))}

        {/* Lane labels */}
        {cfg.lines.map((line, i) => (
          <text
            key={line}
            x={L - 14}
            y={laneY(i) + 5}
            textAnchor="end"
            fontFamily={MONO}
            fontSize={13.5}
            fontWeight={500}
            fill={INK}
          >
            {line}
          </text>
        ))}

        {/* Lane 0 (IH-1): Q-138, changeover, Q-144 */}
        <rect x={xOf(6.2)} y={laneY(0) - barH / 2} width={xOf(11.1) - xOf(6.2)} height={barH} rx={3} fill={SURFACE_ALT} />
        <text x={xOf(6.2) + 12} y={laneY(0) + 5} fontFamily={MONO} fontSize={13} fill={INK}>
          {cfg.otherJobs[0]}
        </text>
        <rect x={xOf(11.25)} y={laneY(0) - 9} width={xOf(11.75) - xOf(11.25)} height={18} rx={2} fill="url(#plan-co-hatch)" stroke={HAIR} strokeWidth={0.75} />
        <rect x={xOf(11.9)} y={laneY(0) - barH / 2} width={xOf(15.2) - xOf(11.9)} height={barH} rx={3} fill={SURFACE_ALT} />
        <text x={xOf(11.9) + 12} y={laneY(0) + 5} fontFamily={MONO} fontSize={13} fill={INK}>
          {cfg.otherJobs[2]}
        </text>

        {/* Lane 1 (FP-1): Q-139, Stop, Ghost Q-142 */}
        <rect x={xOf(6.2)} y={laneY(1) - barH / 2} width={xOf(9.45) - xOf(6.2)} height={barH} rx={3} fill={SURFACE_ALT} />
        <text x={xOf(6.2) + 12} y={laneY(1) + 5} fontFamily={MONO} fontSize={13} fill={INK}>
          {cfg.otherJobs[1]}
        </text>
        <rect x={xOf(9.75)} y={laneY(1) - barH / 2} width={xOf(11.35) - xOf(9.75)} height={barH} rx={3} fill={INK} />
        <text
          x={xOf(10.55)}
          y={laneY(1) + 5}
          textAnchor="middle"
          fontFamily={SANS}
          fontSize={13.5}
          fontWeight={500}
          fill={WHITE}
        >
          {cfg.stopLabel}
        </text>
        <rect
          x={xOf(ghostStart)}
          y={laneY(1) - barH / 2}
          width={xOf(ghostEnd) - xOf(ghostStart)}
          height={barH}
          rx={3}
          fill={WHITE}
          stroke={GREY_MID}
          strokeWidth={1}
          strokeDasharray="4 3"
        />
        <text
          x={ghostCx}
          y={laneY(1) + 5}
          textAnchor="middle"
          fontFamily={MONO}
          fontSize={13}
          fill={GREY}
        >
          {cfg.movedJob}
        </text>

        {/* Lane 2 (FP-2): Q-141, changeover, Moved Q-142 (the single orange mark) */}
        <rect x={xOf(6.2)} y={laneY(2) - barH / 2} width={xOf(9.7) - xOf(6.2)} height={barH} rx={3} fill={SURFACE_ALT} />
        <text x={xOf(6.2) + 12} y={laneY(2) + 5} fontFamily={MONO} fontSize={13} fill={INK}>
          {cfg.otherJobs[3]}
        </text>
        <rect x={xOf(9.82)} y={laneY(2) - 9} width={xOf(10.22) - xOf(9.82)} height={18} rx={2} fill="url(#plan-co-hatch)" stroke={HAIR} strokeWidth={0.75} />
        <rect
          x={xOf(movedStart)}
          y={laneY(2) - barH / 2}
          width={movedRight - xOf(movedStart)}
          height={barH}
          rx={3}
          fill={ORANGE}
        />
        <text
          x={xOf(movedStart) + 14}
          y={laneY(2) + 5}
          fontFamily={MONO}
          fontSize={13.5}
          fontWeight={500}
          fill={WHITE}
        >
          {cfg.movedJob}
        </text>

        {/* Lane 3 (CNC-4): Q-146 */}
        <rect x={xOf(6.8)} y={laneY(3) - barH / 2} width={xOf(11.45) - xOf(6.8)} height={barH} rx={3} fill={SURFACE_ALT} />
        <text x={xOf(6.8) + 12} y={laneY(3) + 5} fontFamily={MONO} fontSize={13} fill={INK}>
          {cfg.otherJobs[4]}
        </text>

        {/* Now hairline at 09:45 (real shift texture, zero scratch marks) */}
        <line x1={nowX} y1={T - 6} x2={nowX} y2={B} stroke={GREY_MID} strokeWidth={0.9} strokeDasharray="3 3" />
        <text x={nowX} y={T - 13} textAnchor="middle" fontFamily={MONO} fontSize={13} fill={GREY}>
          09:45
        </text>

        {/* Crisp 90-degree elbow connector from ghost Q-142 to moved Q-142 (from A) */}
        <path
          d={`M ${r1(ghostCx)} ${r1(ghostBottom)} L ${r1(ghostCx)} ${r1(movedMidY)} L ${r1(movedRight + 4)} ${r1(movedMidY)}`}
          fill="none"
          stroke={GREY}
          strokeWidth={1.1}
        />
        <path
          d={`M ${r1(movedRight + 10)} ${r1(movedMidY - 3.8)} L ${r1(movedRight + 3)} ${r1(movedMidY)} L ${r1(movedRight + 10)} ${r1(movedMidY + 3.8)}`}
          fill="none"
          stroke={GREY}
          strokeWidth={1.1}
        />

        {/* Margin-before-peak witness + plain ink sentence */}
        <line x1={movedRight} y1={laneY(2) + barH / 2 + 4} x2={movedRight} y2={494} stroke={GREY_MID} strokeWidth={0.9} />
        <line x1={peakX1} y1={B + 32} x2={peakX1} y2={494} stroke={GREY_LIGHT} strokeWidth={0.75} />
        <line x1={movedRight} y1={488} x2={peakX1} y2={488} stroke={GREY} strokeWidth={1} />
        <line x1={movedRight} y1={484} x2={movedRight} y2={492} stroke={GREY} strokeWidth={1} />
        <line x1={peakX1} y1={484} x2={peakX1} y2={492} stroke={GREY} strokeWidth={1} />
        <path
          d={`M ${r1(movedRight)} 494 L ${r1(movedRight)} 512 L ${r1(movedRight - 14)} 512`}
          fill="none"
          stroke={GREY_MID}
          strokeWidth={0.9}
        />
        <text
          x={movedRight - 22}
          y={517}
          textAnchor="end"
          fontFamily={SANS}
          fontSize={15.5}
          fontWeight={500}
          fill={INK}
        >
          {annotation}
        </text>

        {/* Axes (1.25px) + hourly major & 30-min minor ticks */}
        <line x1={L} y1={T} x2={L} y2={B} stroke={INK} strokeWidth={1.25} />
        <line x1={L} y1={B} x2={R} y2={B} stroke={INK} strokeWidth={1.25} />
        {Array.from({ length: 25 }, (_, i) => {
          const hr = 6 + i * 0.5;
          const major = i % 4 === 0;
          const hourTick = i % 2 === 0;
          const x = xOf(hr);
          return (
            <g key={`pxt-${hr}`}>
              <line
                x1={x}
                y1={B}
                x2={x}
                y2={B + (major ? 7 : hourTick ? 4.5 : 3)}
                stroke={major ? INK : GREY_MID}
                strokeWidth={major ? 1 : 0.6}
              />
              {major && (
                <text x={x} y={B + 24} textAnchor="middle" fontFamily={MONO} fontSize={13} fill={GREY}>
                  {`${String(hr).padStart(2, "0")}:00`}
                </text>
              )}
            </g>
          );
        })}
      </svg>

      {/* Dedicated Mobile SVG (350x290, all labels >= 12px) */}
      <svg
        viewBox={`0 0 ${mW} ${mH}`}
        className="block h-auto w-full select-none sm:hidden"
        role="img"
        aria-label={`${cfg.headerLeft}: ${annotation}`}
      >
        <rect x={mxOf(14)} y={mT} width={mxOf(17) - mxOf(14)} height={mB - mT} fill={SURFACE} />
        <text x={(mxOf(14) + mxOf(17)) / 2} y={20} textAnchor="middle" fontFamily={SANS} fontSize={12} fontWeight={500} fill={GREY}>
          {cfg.peakLabel}
        </text>
        {[1, 2, 3].map((i) => (
          <line key={`mld-${i}`} x1={mL} y1={mT + i * mLaneH} x2={mR} y2={mT + i * mLaneH} stroke={RULE} strokeWidth={0.7} />
        ))}
        {cfg.lines.map((line, i) => (
          <text key={`ml-${line}`} x={mL - 7} y={mLaneY(i) + 4} textAnchor="end" fontFamily={MONO} fontSize={12} fontWeight={500} fill={INK}>
            {line}
          </text>
        ))}

        {/* Bars */}
        <rect x={mxOf(6.2)} y={mLaneY(0) - mBarH / 2} width={mxOf(11.1) - mxOf(6.2)} height={mBarH} rx={2.5} fill={SURFACE_ALT} />
        <rect x={mxOf(11.9)} y={mLaneY(0) - mBarH / 2} width={mxOf(15.2) - mxOf(11.9)} height={mBarH} rx={2.5} fill={SURFACE_ALT} />

        <rect x={mxOf(6.2)} y={mLaneY(1) - mBarH / 2} width={mxOf(9.45) - mxOf(6.2)} height={mBarH} rx={2.5} fill={SURFACE_ALT} />
        <rect x={mxOf(9.65)} y={mLaneY(1) - mBarH / 2} width={mxOf(11.35) - mxOf(9.65)} height={mBarH} rx={2.5} fill={INK} />
        <text x={mxOf(10.5)} y={mLaneY(1) + 4} textAnchor="middle" fontFamily={SANS} fontSize={12} fontWeight={500} fill={WHITE}>
          {cfg.stopLabel}
        </text>
        <rect
          x={mxOf(ghostStart)}
          y={mLaneY(1) - mBarH / 2}
          width={mxOf(ghostEnd) - mxOf(ghostStart)}
          height={mBarH}
          rx={2.5}
          fill={WHITE}
          stroke={GREY_MID}
          strokeWidth={0.9}
          strokeDasharray="3 2.5"
        />

        <rect x={mxOf(6.2)} y={mLaneY(2) - mBarH / 2} width={mxOf(9.7) - mxOf(6.2)} height={mBarH} rx={2.5} fill={SURFACE_ALT} />
        <rect
          x={mxOf(movedStart)}
          y={mLaneY(2) - mBarH / 2}
          width={mxOf(movedEnd) - mxOf(movedStart)}
          height={mBarH}
          rx={2.5}
          fill={ORANGE}
        />
        <text x={(mxOf(movedStart) + mxOf(movedEnd)) / 2} y={mLaneY(2) + 4} textAnchor="middle" fontFamily={MONO} fontSize={12} fontWeight={500} fill={WHITE}>
          {cfg.movedJob}
        </text>

        <rect x={mxOf(6.8)} y={mLaneY(3) - mBarH / 2} width={mxOf(11.45) - mxOf(6.8)} height={mBarH} rx={2.5} fill={SURFACE_ALT} />

        {/* Mobile elbow */}
        <path
          d={`M ${r1(mxOf((ghostStart + ghostEnd) / 2))} ${r1(mLaneY(1) + mBarH / 2)} L ${r1(mxOf((ghostStart + ghostEnd) / 2))} ${r1(mLaneY(2))} L ${r1(mxOf(movedEnd) + 3)} ${r1(mLaneY(2))}`}
          fill="none"
          stroke={GREY}
          strokeWidth={1}
        />

        <line x1={mL} y1={mT} x2={mL} y2={mB} stroke={INK} strokeWidth={1.2} />
        <line x1={mL} y1={mB} x2={mR} y2={mB} stroke={INK} strokeWidth={1.2} />
        {[6, 10, 14, 18].map((hr, i) => (
          <g key={`mpxt-${hr}`}>
            <line x1={mxOf(hr)} y1={mB} x2={mxOf(hr)} y2={mB + 5} stroke={INK} strokeWidth={0.9} />
            <text
              x={mxOf(hr)}
              y={mB + 19}
              textAnchor={i === 0 ? "start" : i === 3 ? "end" : "middle"}
              fontFamily={MONO}
              fontSize={12}
              fill={GREY}
            >
              {`${String(hr).padStart(2, "0")}:00`}
            </text>
          </g>
        ))}
      </svg>

      <figcaption className="mt-3 block text-[0.9rem] font-medium leading-[1.4] text-[#0B0E11] sm:hidden">
        {annotation}
      </figcaption>
    </figure>
  );
}

/* ══════════════════════════════════════════════════════════════════════════════
 * 4. MAINTENANCE WEAR + FORECAST FAN (Desktop 900x540 + Mobile 350x290)
 * ══════════════════════════════════════════════════════════════════════════════ */
function MaintenanceInstrument({ cfg }: { cfg: MaintenanceChartConfig }) {
  const annotation = cfg.annotation ?? DEFAULT_MAINTENANCE.annotation!;

  // Desktop geometry (900x540)
  const W = 900;
  const H = 540;
  const L = 82;
  const R = 868;
  const T = 56;
  const B = 434;
  const dMin = -14;
  const dMax = 6;
  const yMin = 426;
  const yMax = 558;

  const xOf = (day: number) => L + ((day - dMin) / (dMax - dMin)) * (R - L);
  const yOf = (t: number) => B - ((t - yMin) / (yMax - yMin)) * (B - T);

  const histPath = MAINT_HISTORY_PTS.map(
    ([d, v], i) => `${i === 0 ? "M" : "L"}${r1(xOf(d))},${r1(yOf(v))}`
  ).join(" ");

  const todayX = xOf(0);
  const todayY = yOf(497);
  const limitY = yOf(525);
  const winX1 = xOf(1.75);
  const winX2 = xOf(2.55);
  const winMidX = (winX1 + winX2) / 2;

  const fanPoly = `${r1(todayX)},${r1(todayY)} ${r1(xOf(6))},${r1(yOf(552))} ${r1(xOf(6))},${r1(yOf(518))}`;
  const medianEndY = yOf(539);
  const headroomX = todayX - 24;

  // Mobile geometry (350x290)
  const mW = 350;
  const mH = 290;
  const mL = 46;
  const mR = 336;
  const mT = 24;
  const mB = 240;
  const mxOf = (day: number) => mL + ((day - dMin) / (dMax - dMin)) * (mR - mL);
  const myOf = (t: number) => mB - ((t - yMin) / (yMax - yMin)) * (mB - mT);
  const mHistPath = MAINT_HISTORY_PTS.map(
    ([d, v], i) => `${i === 0 ? "M" : "L"}${r1(mxOf(d))},${r1(myOf(v))}`
  ).join(" ");

  return (
    <figure className="m-0">
      {/* Desktop SVG */}
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="hidden h-auto w-full select-none sm:block"
        role="img"
        aria-label={`${cfg.headerLeft}: ${annotation}`}
      >
        {/* Horizontal gridlines */}
        {[460, 490, 520, 550].map((v) => (
          <line key={`mg-${v}`} x1={L} y1={yOf(v)} x2={R} y2={yOf(v)} stroke={RULE} strokeWidth={0.55} />
        ))}

        {/* Planned window vertical soft orange tint */}
        <rect x={winX1} y={T} width={winX2 - winX1} height={B - T} fill={ORANGE} fillOpacity={0.08} />

        {/* Today divider */}
        <line x1={todayX} y1={T} x2={todayX} y2={B} stroke={HAIR} strokeWidth={1} />
        <text x={todayX - 10} y={T + 14} textAnchor="end" fontFamily={SANS} fontSize={13.5} fill={GREY}>
          Today
        </text>
        <text x={R} y={T + 14} textAnchor="end" fontFamily={SANS} fontSize={13.5} fill={GREY}>
          Forecast
        </text>

        {/* Forecast fan cone + 14 stochastic sample paths (from C) */}
        <polygon points={fanPoly} fill={SURFACE} />
        {MAINT_SAMPLE_PATHS.map((pts, i) => (
          <path
            key={`sp-${i}`}
            d={pts.map(([d, v], j) => `${j === 0 ? "M" : "L"}${r1(xOf(d))},${r1(yOf(v))}`).join(" ")}
            fill="none"
            stroke={GREY_MID}
            strokeWidth={0.7}
            strokeOpacity={0.36}
          />
        ))}
        <line x1={todayX} y1={todayY} x2={xOf(6)} y2={yOf(552)} stroke={GREY_LIGHT} strokeWidth={0.8} />
        <line x1={todayX} y1={todayY} x2={xOf(6)} y2={yOf(518)} stroke={GREY_LIGHT} strokeWidth={0.8} />

        {/* Watch limit 525 t */}
        <line x1={L} y1={limitY} x2={R} y2={limitY} stroke={INK} strokeWidth={1.05} strokeDasharray="5 4" />
        <text x={L + 12} y={limitY - 10} fontFamily={SANS} fontSize={13.5} fontWeight={500} fill={INK}>
          {cfg.limitLabel}
        </text>

        {/* Headroom dimension at Today (from A) */}
        <line x1={headroomX - 6} y1={todayY} x2={todayX - 8} y2={todayY} stroke={GREY_LIGHT} strokeWidth={0.75} />
        <line x1={headroomX} y1={limitY + 2} x2={headroomX} y2={todayY - 2} stroke={GREY} strokeWidth={0.95} />
        <path
          d={`M ${r1(headroomX - 3.5)} ${r1(limitY + 7)} L ${r1(headroomX)} ${r1(limitY + 1)} L ${r1(headroomX + 3.5)} ${r1(limitY + 7)}`}
          fill="none"
          stroke={GREY}
          strokeWidth={0.95}
        />
        <path
          d={`M ${r1(headroomX - 3.5)} ${r1(todayY - 7)} L ${r1(headroomX)} ${r1(todayY - 1)} L ${r1(headroomX + 3.5)} ${r1(todayY - 7)}`}
          fill="none"
          stroke={GREY}
          strokeWidth={0.95}
        />

        {/* Daily / within-day sensor readings texture (from C) */}
        {MAINT_READINGS.map(([d, v], i) => (
          <circle key={`mr-${i}`} cx={xOf(d)} cy={yOf(v)} r={1.8} fill={INK} fillOpacity={0.16} />
        ))}

        {/* Smooth history curve + median forecast */}
        <path d={histPath} fill="none" stroke={INK} strokeWidth={1.75} strokeLinecap="round" />
        <line
          x1={todayX}
          y1={todayY}
          x2={xOf(6)}
          y2={medianEndY}
          stroke={INK}
          strokeWidth={1.5}
          strokeDasharray="5 4"
        />
        <circle cx={todayX} cy={todayY} r={5} fill={INK} stroke={WHITE} strokeWidth={1.4} />

        {/* Axes (1.25px) + major/minor ticks + daily rugs */}
        <line x1={L} y1={T} x2={L} y2={B} stroke={INK} strokeWidth={1.25} />
        <line x1={L} y1={B} x2={R} y2={B} stroke={INK} strokeWidth={1.25} />

        {/* Planned window orange mark anchored on x-axis (the single orange mark) */}
        <rect x={winX1} y={B - 4} width={winX2 - winX1} height={4.5} rx={1} fill={ORANGE} />

        {/* Plain ink sentence annotation on thin grey leader */}
        <path
          d={`M ${r1(winMidX)} ${B + 4} L ${r1(winMidX)} 512 L ${r1(winMidX - 18)} 512`}
          fill="none"
          stroke={GREY_MID}
          strokeWidth={0.9}
        />
        <text
          x={winMidX - 26}
          y={517}
          textAnchor="end"
          fontFamily={SANS}
          fontSize={15.5}
          fontWeight={500}
          fill={INK}
        >
          {annotation}
        </text>

        {/* Y major + minor ticks */}
        {[430, 445, 460, 475, 490, 505, 520, 535, 550].map((v) => {
          const major = v === 430 || v === 460 || v === 490 || v === 520 || v === 550;
          const y = yOf(v);
          return (
            <g key={`myt-${v}`}>
              <line
                x1={L}
                y1={y}
                x2={L - (major ? 7 : 4)}
                y2={y}
                stroke={major ? INK : GREY_MID}
                strokeWidth={major ? 1 : 0.6}
              />
              {major && (
                <text x={L - 12} y={y + 4.5} textAnchor="end" fontFamily={MONO} fontSize={13} fill={GREY}>
                  {v}
                </text>
              )}
            </g>
          );
        })}

        {/* X daily ticks + major labels */}
        {Array.from({ length: 21 }, (_, i) => {
          const day = -14 + i;
          const x = xOf(day);
          const label =
            day === -14 ? "D-14" : day === -7 ? "D-7" : day === 0 ? "Today" : day === 3 ? "D+3" : day === 6 ? "D+6" : null;
          const major = label !== null;
          return (
            <g key={`mxt-${day}`}>
              {day <= 0 && (
                <line x1={x} y1={B} x2={x} y2={B - 4.5} stroke={GREY_MID} strokeWidth={0.65} />
              )}
              <line
                x1={x}
                y1={B}
                x2={x}
                y2={B + (major ? 7 : 4)}
                stroke={major ? INK : GREY_MID}
                strokeWidth={major ? 1 : 0.6}
              />
              {label && (
                <text
                  x={x}
                  y={B + 24}
                  textAnchor="middle"
                  fontFamily={label === "Today" ? SANS : MONO}
                  fontSize={13}
                  fontWeight={label === "Today" ? 500 : 400}
                  fill={label === "Today" ? INK : GREY}
                >
                  {label}
                </text>
              )}
            </g>
          );
        })}

        <text
          x={20}
          y={(T + B) / 2}
          textAnchor="middle"
          transform={`rotate(-90 20 ${r1((T + B) / 2)})`}
          fontFamily={SANS}
          fontSize={14}
          fill={GREY}
        >
          {`Press tonnage (${cfg.unit})`}
        </text>
      </svg>

      {/* Dedicated Mobile SVG (350x290, all labels >= 12px) */}
      <svg
        viewBox={`0 0 ${mW} ${mH}`}
        className="block h-auto w-full select-none sm:hidden"
        role="img"
        aria-label={`${cfg.headerLeft}: ${annotation}`}
      >
        <rect
          x={mxOf(1.75)}
          y={mT}
          width={mxOf(2.55) - mxOf(1.75)}
          height={mB - mT}
          fill={ORANGE}
          fillOpacity={0.09}
        />
        <line x1={mxOf(0)} y1={mT} x2={mxOf(0)} y2={mB} stroke={HAIR} strokeWidth={0.9} />
        <polygon
          points={`${r1(mxOf(0))},${r1(myOf(497))} ${r1(mxOf(6))},${r1(myOf(552))} ${r1(mxOf(6))},${r1(myOf(518))}`}
          fill={SURFACE}
        />
        {MAINT_SAMPLE_PATHS.filter((_, i) => i % 2 === 0).map((pts, i) => (
          <path
            key={`msp-${i}`}
            d={pts.map(([d, v], j) => `${j === 0 ? "M" : "L"}${r1(mxOf(d))},${r1(myOf(v))}`).join(" ")}
            fill="none"
            stroke={GREY_MID}
            strokeWidth={0.65}
            strokeOpacity={0.35}
          />
        ))}
        <line x1={mL} y1={myOf(525)} x2={mR} y2={myOf(525)} stroke={INK} strokeWidth={1} strokeDasharray="4 3" />
        <text x={mL + 6} y={myOf(525) - 6} fontFamily={SANS} fontSize={12} fontWeight={500} fill={INK}>
          {cfg.limitLabel}
        </text>

        {MAINT_READINGS.filter((_, i) => i % 2 === 0).map(([d, v], i) => (
          <circle key={`mmr-${i}`} cx={mxOf(d)} cy={myOf(v)} r={1.3} fill={INK} fillOpacity={0.16} />
        ))}
        <path d={mHistPath} fill="none" stroke={INK} strokeWidth={1.6} />
        <line x1={mxOf(0)} y1={myOf(497)} x2={mxOf(6)} y2={myOf(539)} stroke={INK} strokeWidth={1.3} strokeDasharray="4 3" />
        <circle cx={mxOf(0)} cy={myOf(497)} r={3.8} fill={INK} />

        <line x1={mL} y1={mT} x2={mL} y2={mB} stroke={INK} strokeWidth={1.2} />
        <line x1={mL} y1={mB} x2={mR} y2={mB} stroke={INK} strokeWidth={1.2} />
        <rect x={mxOf(1.75)} y={mB - 4} width={mxOf(2.55) - mxOf(1.75)} height={4.5} rx={1} fill={ORANGE} />

        {[430, 490, 550].map((v) => (
          <g key={`mmyt-${v}`}>
            <line x1={mL} y1={myOf(v)} x2={mL - 5} y2={myOf(v)} stroke={INK} strokeWidth={0.9} />
            <text x={mL - 8} y={myOf(v) + 4} textAnchor="end" fontFamily={MONO} fontSize={12} fill={GREY}>
              {v}
            </text>
          </g>
        ))}
        {[
          { d: -14, label: "D-14" },
          { d: -7, label: "D-7" },
          { d: 0, label: "Today" },
          { d: 6, label: "D+6" },
        ].map(({ d, label }, i) => (
          <g key={`mmxt-${d}`}>
            <line x1={mxOf(d)} y1={mB} x2={mxOf(d)} y2={mB + 5} stroke={INK} strokeWidth={0.9} />
            <text
              x={mxOf(d)}
              y={mB + 19}
              textAnchor={i === 0 ? "start" : i === 3 ? "end" : "middle"}
              fontFamily={label === "Today" ? SANS : MONO}
              fontSize={12}
              fill={label === "Today" ? INK : GREY}
            >
              {label}
            </text>
          </g>
        ))}
      </svg>

      <figcaption className="mt-3 block text-[0.9rem] font-medium leading-[1.4] text-[#0B0E11] sm:hidden">
        {annotation}
      </figcaption>
    </figure>
  );
}

/* ── Main Export ───────────────────────────────────────────────────────────── */
export function AgentMiniChart({
  agentId,
  chartConfig,
}: {
  agentId: IndustryAgentCell["id"];
  chartConfig?: AgentChartConfig;
}) {
  if (chartConfig?.kind === "process" || (!chartConfig && agentId === "process")) {
    return (
      <ProcessInstrument
        cfg={chartConfig?.kind === "process" ? chartConfig.data : DEFAULT_PROCESS}
      />
    );
  }
  if (chartConfig?.kind === "quality" || (!chartConfig && agentId === "quality")) {
    return (
      <QualityInstrument
        cfg={chartConfig?.kind === "quality" ? chartConfig.data : DEFAULT_QUALITY}
      />
    );
  }
  if (chartConfig?.kind === "planning" || (!chartConfig && agentId === "planning")) {
    return (
      <PlanningInstrument
        cfg={chartConfig?.kind === "planning" ? chartConfig.data : DEFAULT_PLANNING}
      />
    );
  }
  return (
    <MaintenanceInstrument
      cfg={chartConfig?.kind === "maintenance" ? chartConfig.data : DEFAULT_MAINTENANCE}
    />
  );
}
