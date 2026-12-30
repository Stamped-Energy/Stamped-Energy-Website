import type { ReactNode } from "react";

import type {
  AgentChartConfig,
  IndustryAgentCell,
  MaintenanceChartConfig,
  PlanningChartConfig,
  ProcessChartConfig,
  QualityChartConfig,
} from "@/lib/content/industry-page-types";

const INK = "#0B0E11";
const ORANGE = "#F75440";
const GREY = "#5C6168";
const GREY_MID = "#8C8F94";
const CONTOUR = "#CDCFD2";
const RULE = "#E6E8EB";
const BAR = "#DFE1E4";
const SURFACE = "#F4F4F5";
const WHITE = "#FFFFFF";

const SANS = "var(--font-sans), system-ui, sans-serif";
const MONO = "var(--font-mono), ui-monospace, monospace";

/* ── Defaults ──────────────────────────────────────────────────────────────── */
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
  contourLabel: "kWh per good tonne",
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
  stopTime: "09:45",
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

/* ── Small maths ───────────────────────────────────────────────────────────── */
type Pt = [number, number];

const r1 = (n: number) => Math.round(n * 10) / 10;

/** Seeded, so the server draws the same marks on every render. */
function createRng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function gauss(r: () => number) {
  let u = 0;
  while (u === 0) u = r();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * r());
}

const pathOf = (pts: readonly Pt[], x: (v: number) => number, y: (v: number) => number) =>
  pts.map(([a, b], i) => `${i === 0 ? "M" : "L"}${r1(x(a))},${r1(y(b))}`).join("");

/** Splits "USL 63.0" into its name and its value. */
function splitLimit(label: string) {
  const match = label.match(/^(.*?)\s*(-?\d+(?:\.\d+)?)\s*$/);
  return match ? { name: match[1] || label, value: match[2] } : { name: label, value: "" };
}

/** The label halfway between two axis labels, or nothing when it would need extra decimals. */
function midLabel(a: string, b: string) {
  if (a === "" || b === "") return "";
  const mid = (Number(a) + Number(b)) / 2;
  if (!Number.isFinite(mid)) return "";
  const decimals = Math.max(...[a, b].map((s) => s.split(".")[1]?.length ?? 0));
  const text = mid.toFixed(decimals);
  return Number(text) === mid ? text : "";
}

/* ── Frames: every chart shares the same plot box, so the four rows line up ── */
type Frame = {
  id: "d" | "m";
  W: number;
  H: number;
  L: number;
  R: number;
  T: number;
  B: number;
  /** Type sizes. The smallest stays at 12px or more at every width the frame is shown. */
  tick: number;
  label: number;
  line: number;
};

const DESKTOP: Frame = { id: "d", W: 900, H: 528, L: 66, R: 872, T: 92, B: 492, tick: 14, label: 14.5, line: 1.25 };
const MOBILE: Frame = { id: "m", W: 350, H: 318, L: 54, R: 326, T: 26, B: 288, tick: 13.2, label: 13.2, line: 1.1 };

const TITLE_Y = 20;
const SUBTITLE_Y = 43;

/* ── Drawing primitives ────────────────────────────────────────────────────── */
function Label({
  x,
  y,
  size,
  children,
  anchor = "start",
  color = GREY,
  weight = 400,
  mono = false,
  halo = 0,
}: {
  x: number;
  y: number;
  size: number;
  children: ReactNode;
  anchor?: "start" | "middle" | "end";
  color?: string;
  weight?: number;
  mono?: boolean;
  halo?: number;
}) {
  return (
    <text
      x={r1(x)}
      y={r1(y)}
      textAnchor={anchor}
      fontFamily={mono ? MONO : SANS}
      fontSize={size}
      fontWeight={weight}
      fill={color}
      {...(halo ? { stroke: WHITE, strokeWidth: halo, strokeLinejoin: "round" as const, paintOrder: "stroke" } : {})}
    >
      {children}
    </text>
  );
}

type Tick = { at: number; label?: string; sans?: boolean };

function Axes({ f, x, y, right = f.R }: { f: Frame; x: readonly Tick[]; y?: readonly Tick[]; right?: number }) {
  return (
    <g>
      <path d={`M${f.L},${f.T}V${f.B}H${right}`} fill="none" stroke={INK} strokeWidth={f.line} />
      {x.map(({ at, label, sans }) => (
        <g key={at}>
          <line
            x1={r1(at)}
            x2={r1(at)}
            y1={f.B}
            y2={f.B + (label ? 7 : 4)}
            stroke={label ? INK : GREY_MID}
            strokeWidth={label ? 1 : 0.75}
          />
          {label ? (
            <Label
              x={at}
              y={f.B + (f.id === "d" ? 26 : 22)}
              size={f.tick}
              anchor="middle"
              mono={!sans}
              color={sans ? INK : GREY}
              weight={sans ? 500 : 400}
            >
              {label}
            </Label>
          ) : null}
        </g>
      ))}
      {y?.map(({ at, label }) => (
        <g key={at}>
          <line
            x1={f.L}
            x2={f.L - (label ? 7 : 4)}
            y1={r1(at)}
            y2={r1(at)}
            stroke={label ? INK : GREY_MID}
            strokeWidth={label ? 1 : 0.75}
          />
          {label ? (
            <Label x={f.L - (f.id === "d" ? 11 : 9)} y={at + f.tick * 0.35} size={f.tick} anchor="end" mono>
              {label}
            </Label>
          ) : null}
        </g>
      ))}
    </g>
  );
}

/**
 * The finding, then what is plotted. With `to`, a hairline runs from the end of the
 * sentence and drops onto the key mark. The line starts under the sentence and the
 * halo hides that part, so it meets the last word whatever the sentence length.
 */
function Headline({ title, subtitle, to }: { title: string; subtitle: string; to?: Pt }) {
  return (
    <g>
      {to ? (
        <path
          d={`M200,${TITLE_Y - 6}H${r1(to[0])}V${r1(to[1])}`}
          fill="none"
          stroke={GREY_MID}
          strokeWidth={1}
        />
      ) : null}
      <text
        x={0}
        y={TITLE_Y}
        fontFamily={SANS}
        fontSize={18}
        fontWeight={500}
        fill={INK}
        stroke={WHITE}
        strokeWidth={20}
        strokeLinejoin="round"
        paintOrder="stroke"
      >
        {title}
      </text>
      <Label x={0} y={SUBTITLE_Y} size={15}>
        {subtitle}
      </Label>
    </g>
  );
}

/** Desktop drawing with its sentence inside, phone drawing with the sentence set as text above it. */
function ChartFigure({
  title,
  subtitle,
  draw,
}: {
  title: string;
  subtitle: string;
  draw: (f: Frame) => ReactNode;
}) {
  return (
    <figure className="m-0">
      <figcaption className="mb-4 max-w-[30rem] min-[51.25rem]:sr-only">
        <span className="block text-[1.05rem] font-medium leading-[1.35] text-balance text-[#0B0E11]">
          {title.split(" ").map((word, i) => (
            <span key={i} className={word.includes("-") ? "whitespace-nowrap" : undefined}>
              {i > 0 ? ` ${word}` : word}
            </span>
          ))}
        </span>
        <span className="mt-1 block text-[0.9rem] leading-[1.4] text-[#5C6168]">{subtitle}</span>
      </figcaption>
      {[DESKTOP, MOBILE].map((f) => (
        <svg
          key={f.id}
          viewBox={`0 0 ${f.W} ${f.H}`}
          className={
            f.id === "d"
              ? "hidden h-auto w-full select-none min-[51.25rem]:block"
              : "block h-auto w-full max-w-[30rem] select-none min-[51.25rem]:hidden"
          }
          role="img"
          aria-label={`${subtitle}: ${title}`}
        >
          {draw(f)}
        </svg>
      ))}
    </figure>
  );
}

/* ══ 1. Process: energy over temperature and soak ════════════════════════════ */
const P_X: Pt = [1140, 1245];
const P_Y: Pt = [45, 85];
const P_LIMITS = { x0: 1160, x1: 1220, y0: 50, y1: 80 };
const P_NOW: Pt = [1172, 56];
const P_CHOSEN: Pt = [1204, 69];

/**
 * Energy per good tonne. The valley runs from cool with a long soak to hot with a
 * short one, because either can bring the billet core up to heat, and it bends the way a
 * time and temperature trade does. Falling short costs scrap, which climbs faster than the
 * extra power and scale from going over.
 */
function processEnergy(t: number, s: number) {
  const px = (t - P_CHOSEN[0]) * 7.68;
  const py = (s - P_CHOSEN[1]) * 10;
  const along = px * 0.788 - py * 0.616;
  const off = px * 0.616 + py * 0.788 - 0.0009 * along ** 2;
  const across = off * (off < 0 ? 1.12 : 1);
  return 482 + (10 / 36) * (Math.sqrt((along / 1.75) ** 2 + across ** 2 + 4900) - 70);
}

/** Marching squares over the plot box, joined into continuous lines. */
function contour(level: number): Pt[][] {
  const nx = 84;
  const ny = 64;
  const gx = (i: number) => P_X[0] + (i / nx) * (P_X[1] - P_X[0]);
  const gy = (j: number) => P_Y[0] + (j / ny) * (P_Y[1] - P_Y[0]);
  const cut = (a: Pt, b: Pt): Pt | null => {
    const va = processEnergy(...a);
    const vb = processEnergy(...b);
    if (va < level === vb < level) return null;
    const k = (level - va) / (vb - va);
    return [a[0] + k * (b[0] - a[0]), a[1] + k * (b[1] - a[1])];
  };
  const key = (p: Pt) => `${p[0].toFixed(3)},${p[1].toFixed(3)}`;
  const open = new Map<string, Pt[]>();
  const done: Pt[][] = [];

  const add = (a: Pt, b: Pt) => {
    let line: Pt[] = [a, b];
    for (const end of [a, b]) {
      const other = open.get(key(end));
      if (!other || other === line) continue;
      open.delete(key(other[0]));
      open.delete(key(other[other.length - 1]));
      const head = key(line[0]) === key(end) ? [...line].reverse() : line;
      const tail = key(other[0]) === key(end) ? other : [...other].reverse();
      line = [...head, ...tail.slice(1)];
    }
    if (key(line[0]) === key(line[line.length - 1])) done.push(line);
    else {
      open.set(key(line[0]), line);
      open.set(key(line[line.length - 1]), line);
    }
  };

  for (let j = 0; j < ny; j++) {
    for (let i = 0; i < nx; i++) {
      const c: Pt[] = [
        [gx(i), gy(j)],
        [gx(i + 1), gy(j)],
        [gx(i + 1), gy(j + 1)],
        [gx(i), gy(j + 1)],
      ];
      const hits = c.map((p, k) => cut(p, c[(k + 1) % 4])).filter((p): p is Pt => p !== null);
      if (hits.length === 2) add(hits[0], hits[1]);
    }
  }
  return [...done, ...new Set(open.values())];
}

const P_CONTOURS = Array.from({ length: 13 }, (_, i) => 490 + i * 10).map((level) => ({
  level,
  lines: contour(level),
}));

/** Where a level crosses a ray to the right of the chosen setting. `rise` is seconds gained per °C. */
function contourLabelAt(level: number, rise: number): Pt {
  let t = P_CHOSEN[0];
  const s = () => P_CHOSEN[1] + rise * (t - P_CHOSEN[0]);
  while (processEnergy(t, s()) < level) t += 0.1;
  return [t, s()];
}

/** Level and ray. Each one must cross its contour inside the plot. */
const P_LEVEL_LABELS: Record<Frame["id"], readonly Pt[]> = {
  d: [
    [490, 0],
    [500, 0],
    [510, 0],
  ],
  m: [
    [510, 0],
    [530, 0.3],
  ],
};

const P_PAST: Pt[] = (() => {
  const r = createRng(4109);
  const pts: Pt[] = [];
  while (pts.length < 90) {
    const t = P_NOW[0] + gauss(r) * 5.2;
    const s = P_NOW[1] + gauss(r) * 2.4;
    const inside = t > P_LIMITS.x0 + 0.8 && t < P_LIMITS.x1 && s > P_LIMITS.y0 + 0.6 && s < P_LIMITS.y1;
    if (inside) pts.push([r1(t), r1(s)]);
  }
  return pts;
})();

const P_TESTED: Pt[] = [
  [1167, 72.5],
  [1180, 67.5],
  [1184, 75],
  [1187, 53],
  [1197, 58.5],
  [1197, 76.5],
  [1202, 53.5],
  [1208, 62.5],
  [1213, 75.5],
  [1215, 57],
];

const P_OUTSIDE: Pt[] = [
  [1146, 62],
  [1151, 71],
  [1154, 78],
  [1192, 47.6],
  [1227, 77.5],
  [1229, 57],
  [1236, 64],
];

function ProcessChart({ cfg }: { cfg: ProcessChartConfig }) {
  const title = cfg.annotation ?? DEFAULT_PROCESS.annotation!;

  return (
    <ChartFigure
      title={title}
      subtitle={cfg.headerLeft}
      draw={(f) => {
        const d = f.id === "d";
        const x = (t: number) => f.L + ((t - P_X[0]) / (P_X[1] - P_X[0])) * (f.R - f.L);
        const y = (s: number) => f.B - ((s - P_Y[0]) / (P_Y[1] - P_Y[0])) * (f.B - f.T);
        const now: Pt = [x(P_NOW[0]), y(P_NOW[1])];
        const chosen: Pt = [x(P_CHOSEN[0]), y(P_CHOSEN[1])];
        const len = Math.hypot(chosen[0] - now[0], chosen[1] - now[1]);
        const ux = (chosen[0] - now[0]) / len;
        const uy = (chosen[1] - now[1]) / len;
        const dot = d ? 7.5 : 6;
        const head = d ? 11 : 8;
        const tip: Pt = [chosen[0] - ux * (dot + 4), chosen[1] - uy * (dot + 4)];
        const neck: Pt = [tip[0] - ux * head, tip[1] - uy * head];

        const [yTop, yMid, yLow] = cfg.yTicks;
        const yTicks: Tick[] = [
          { at: y(85), label: yTop },
          { at: y(75), label: d ? midLabel(yTop, yMid) : undefined },
          { at: y(65), label: yMid },
          { at: y(55), label: d ? midLabel(yMid, yLow) : undefined },
          { at: y(45), label: yLow },
        ];
        const xTicks: Tick[] = Array.from({ length: 7 }, (_, i) => ({
          at: x(P_X[0] + i * 17.5),
          label: i % 2 === 0 ? cfg.xTicks[i / 2] : undefined,
        }));

        return (
          <>
            {P_CONTOURS.map(({ level, lines }) =>
              lines.map((line, i) => (
                <path
                  key={`${level}-${i}`}
                  d={pathOf(line, x, y)}
                  fill={level === 490 ? SURFACE : "none"}
                  stroke={CONTOUR}
                  strokeWidth={d ? 1 : 0.8}
                />
              ))
            )}

            {d ? (
              <Headline title={title} subtitle={cfg.headerLeft} to={[chosen[0], chosen[1] - dot - 5]} />
            ) : null}

            {P_LEVEL_LABELS[f.id].map(([level, rise]) => {
              const [t, s] = contourLabelAt(level, rise);
              return (
                <Label key={level} x={x(t)} y={y(s) + f.tick * 0.35} size={f.tick} anchor="middle" mono halo={6}>
                  {cfg.contourLevelLabels?.[level] ?? level}
                </Label>
              );
            })}
            <Label x={f.R} y={f.T + f.label} size={f.label} anchor="end" halo={6}>
              {cfg.contourLabel ?? "kWh/t"}
            </Label>

            <rect
              x={r1(x(P_LIMITS.x0))}
              y={r1(y(P_LIMITS.y1))}
              width={r1(x(P_LIMITS.x1) - x(P_LIMITS.x0))}
              height={r1(y(P_LIMITS.y0) - y(P_LIMITS.y1))}
              fill="none"
              stroke={INK}
              strokeWidth={f.line}
              strokeDasharray={d ? "7 5" : "5 4"}
            />
            <Label
              x={x(P_LIMITS.x0) + (d ? 12 : 7)}
              y={y(P_LIMITS.y1) + f.label + (d ? 9 : 5)}
              size={f.label}
              weight={500}
              color={INK}
              halo={6}
            >
              {cfg.limitLabel}
            </Label>

            {(d ? P_PAST : P_PAST.slice(0, 45)).map(([t, s], i) => (
              <circle key={i} cx={r1(x(t))} cy={r1(y(s))} r={d ? 2.2 : 1.6} fill={INK} fillOpacity={0.2} />
            ))}
            {P_TESTED.map(([t, s]) => (
              <circle key={t} cx={r1(x(t))} cy={r1(y(s))} r={d ? 4 : 3} fill={GREY} />
            ))}
            {P_OUTSIDE.map(([t, s]) => (
              <circle
                key={t}
                cx={r1(x(t))}
                cy={r1(y(s))}
                r={d ? 4 : 3}
                fill={WHITE}
                stroke={GREY_MID}
                strokeWidth={1.25}
              />
            ))}

            {d ? (
              <>
                <Label x={x(1161.6)} y={y(62.6)} size={f.label} halo={6}>
                  {cfg.pastLabel ?? "Past runs"}
                </Label>
                <Label x={x(1202) + 10} y={y(53.5) + 5} size={f.label} halo={6}>
                  {cfg.testedLabel ?? "Tested"}
                </Label>
                <Label x={x(1229) + 10} y={y(57) + 5} size={f.label} halo={6}>
                  {cfg.outsideLabel ?? "Outside limits"}
                </Label>
              </>
            ) : null}

            <line
              x1={r1(now[0] + ux * 10)}
              y1={r1(now[1] + uy * 10)}
              x2={r1(neck[0])}
              y2={r1(neck[1])}
              stroke={ORANGE}
              strokeWidth={d ? 2.5 : 2}
            />
            <path
              d={`M${r1(tip[0])},${r1(tip[1])}L${r1(neck[0] - uy * head * 0.45)},${r1(neck[1] + ux * head * 0.45)}L${r1(neck[0] + uy * head * 0.45)},${r1(neck[1] - ux * head * 0.45)}Z`}
              fill={ORANGE}
            />
            <circle cx={r1(chosen[0])} cy={r1(chosen[1])} r={dot} fill={ORANGE} />
            <circle cx={r1(now[0])} cy={r1(now[1])} r={d ? 6 : 4.5} fill={INK} />
            <Label
              x={now[0]}
              y={now[1] + f.label + (d ? 10 : 6)}
              size={f.label}
              anchor="middle"
              weight={500}
              color={INK}
              halo={5}
            >
              {cfg.nowLabel}
            </Label>
            {d ? null : (
              <Label x={chosen[0]} y={chosen[1] - 12} size={f.label} anchor="middle" weight={500} color={INK} halo={5}>
                {cfg.chosenLabel}
              </Label>
            )}

            <Label x={f.L + (d ? 12 : 7)} y={f.T + f.label} size={f.label} halo={6}>
              {cfg.yLabel}
            </Label>
            <Label x={f.R} y={f.B - (d ? 12 : 9)} size={f.label} anchor="end" halo={6}>
              {cfg.xLabel}
            </Label>
            <Axes f={f} x={xTicks} y={yTicks} />
          </>
        );
      }}
    />
  );
}

/* ══ 2. Quality: lot means, parts and spread against the limits ══════════════ */
/** The last four lots each sit above the one before. The lot before them falls. */
const Q_MEANS = [
  60.92, 61.18, 60.76, 61.08, 60.82, 61.24, 60.9, 61.02, 61.2, 60.8, 61.1, 60.94, 61.16, 60.98, 61.5, 61.84, 62.16,
  62.44,
];
const Q_DRIFT = 14;
const Q_USUAL: Pt = [Math.min(...Q_MEANS.slice(0, Q_DRIFT)), Math.max(...Q_MEANS.slice(0, Q_DRIFT))];
const Q_RANGE: Pt = [58.6, 63.4];

const Q_PARTS = (() => {
  const r = createRng(7721);
  return Q_MEANS.flatMap((mean, lot) =>
    Array.from({ length: 10 }, () => ({
      lot,
      value: Math.round((mean + Math.max(-2, Math.min(2, gauss(r))) * (lot >= Q_DRIFT ? 0.21 : 0.4)) * 100) / 100,
      jitter: r() - 0.5,
    }))
  );
})();

/** Every part on the same scale, pushed sideways only as far as it needs to clear its neighbours. */
function swarm(y: (v: number) => number, radius: number) {
  const placed: { x: number; y: number; drift: boolean }[] = [];
  const gap = radius * 2.2;
  [...Q_PARTS]
    .sort((a, b) => a.value - b.value)
    .forEach((p, n) => {
      const py = y(p.value);
      const side = n % 2 === 0 ? 1 : -1;
      const free = (px: number) => placed.every((q) => (px - q.x) ** 2 + (py - q.y) ** 2 >= gap ** 2);
      let step = 0;
      let px = 0;
      while (!free(px) && step < 80) {
        step += 1;
        px = Math.ceil(step / 2) * radius * 0.7 * (step % 2 === 0 ? -side : side);
      }
      placed.push({ x: px, y: py, drift: p.lot >= Q_DRIFT });
    });
  return placed;
}

const lotName = (i: number) => `L-${String(i + 1).padStart(2, "0")}`;

function QualityChart({ cfg }: { cfg: QualityChartConfig }) {
  const title = cfg.annotation ?? DEFAULT_QUALITY.annotation!;
  const subtitle = `${cfg.headerLeft} (${cfg.unit})`;
  const usl = splitLimit(cfg.uslLabel);
  const cl = splitLimit(cfg.clLabel);
  const lsl = splitLimit(cfg.lslLabel);

  return (
    <ChartFigure
      title={title}
      subtitle={subtitle}
      draw={(f) => {
        const d = f.id === "d";
        const right = d ? 678 : f.R;
        const swarmX = 772;
        const x = (lot: number) => f.L + (d ? 24 : 12) + (lot / 17) * (right - f.L - (d ? 54 : 26));
        const y = (v: number) => f.B - ((v - Q_RANGE[0]) / (Q_RANGE[1] - Q_RANGE[0])) * (f.B - f.T);
        const means = Q_MEANS.map((v, i): Pt => [i, v]);
        const last: Pt = [x(17), y(Q_MEANS[17])];
        const dash = d ? "7 5" : "5 4";
        const inset = d ? 12 : 7;

        const yTicks: Tick[] = [
          { at: y(63), label: usl.value },
          { at: y(62), label: d ? midLabel(usl.value, cl.value) : undefined },
          { at: y(61), label: cl.value },
          { at: y(60), label: d ? midLabel(cl.value, lsl.value) : undefined },
          { at: y(59), label: lsl.value },
        ];
        const xTicks: Tick[] = Q_MEANS.map((_, i) => ({
          at: x(i),
          label: [0, 5, 11, 17].includes(i) ? lotName(i) : undefined,
        }));

        return (
          <>
            {d ? <Headline title={title} subtitle={subtitle} to={[last[0], last[1] - 11]} /> : null}

            <rect
              x={f.L}
              y={r1(y(Q_USUAL[1]))}
              width={right - f.L}
              height={r1(y(Q_USUAL[0]) - y(Q_USUAL[1]))}
              fill={SURFACE}
            />
            {d
              ? [60, 62].map((v) => (
                  <line key={v} x1={f.L} x2={right} y1={r1(y(v))} y2={r1(y(v))} stroke={RULE} strokeWidth={1} />
                ))
              : null}
            <line x1={f.L} x2={d ? f.R : right} y1={r1(y(61))} y2={r1(y(61))} stroke={CONTOUR} strokeWidth={1} />
            {[63, 59].map((v) => (
              <line
                key={v}
                x1={f.L}
                x2={d ? f.R : right}
                y1={r1(y(v))}
                y2={r1(y(v))}
                stroke={v === 63 ? INK : GREY_MID}
                strokeWidth={f.line}
                strokeDasharray={dash}
              />
            ))}

            {(d ? Q_PARTS : Q_PARTS.filter((_, i) => i % 2 === 0)).map((p, i) => (
              <circle
                key={i}
                cx={r1(x(p.lot) + p.jitter * (d ? 12 : 6))}
                cy={r1(y(p.value))}
                r={d ? 2.2 : 1.5}
                fill={INK}
                fillOpacity={p.lot >= Q_DRIFT ? 0.34 : 0.18}
              />
            ))}

            <path
              d={pathOf(means.slice(0, Q_DRIFT), x, y)}
              fill="none"
              stroke={INK}
              strokeWidth={d ? 1.75 : 1.5}
              strokeLinejoin="round"
            />
            <path
              d={pathOf(means.slice(Q_DRIFT - 1), x, y)}
              fill="none"
              stroke={ORANGE}
              strokeWidth={d ? 2.5 : 2}
              strokeLinejoin="round"
            />
            {means.map(([lot, v]) => {
              const drift = lot >= Q_DRIFT;
              return (
                <circle
                  key={lot}
                  cx={r1(x(lot))}
                  cy={r1(y(v))}
                  r={(drift ? 5.5 : 3.8) * (d ? 1 : 0.78)}
                  fill={drift ? ORANGE : INK}
                  stroke={WHITE}
                  strokeWidth={d ? 1.5 : 1}
                />
              );
            })}

            <Label x={f.L + inset} y={y(63) - 9} size={f.label} weight={500} color={INK}>
              {usl.name}
            </Label>
            <Label x={f.L + inset} y={y(59) - 9} size={f.label}>
              {lsl.name}
            </Label>
            {d ? (
              <>
                <Label x={right - 8} y={y(61) - 5} size={f.label} anchor="end">
                  {cl.name}
                </Label>
                <Label x={right - 8} y={y(Q_USUAL[0]) + f.label + 4} size={f.label} anchor="end">
                  {cfg.rangeLabel ?? "Usual range"}
                </Label>
              </>
            ) : (
              <Label x={last[0] - 9} y={last[1] - 5} size={f.label} anchor="end" weight={500} color={INK} halo={5}>
                {cfg.flagLabel}
              </Label>
            )}
            <Axes f={f} x={xTicks} y={yTicks} right={right} />

            {d ? (
              <g>
                {swarm(y, 2.7).map((p, i) => (
                  <circle key={i} cx={r1(swarmX + p.x)} cy={r1(p.y)} r={2.7} fill={p.drift ? GREY : CONTOUR} />
                ))}
                <Label x={swarmX + 27} y={y(62.45) + 5} size={f.label}>
                  {`${lotName(Q_DRIFT)} to ${lotName(17)}`}
                </Label>
                <Label x={swarmX} y={f.B + 26} size={f.label} anchor="middle">
                  {cfg.histLabel}
                </Label>
              </g>
            ) : null}
          </>
        );
      }}
    />
  );
}

/* ══ 3. Planning: one stop, one job moved, the peak left clear ═══════════════ */
/**
 * Hours on the clock. FP-1 trips at 09:45 as Q-139 ends. Left on FP-1, Q-142 would wait
 * for the restart and run into the peak. FP-2 has a die change after Q-141, then takes it.
 * The heater clears its last job before 14:00. Machining is a light load and runs through.
 */
const S_STOP: Pt = [9.75, 12.25];
const S_LEFT: Pt = [12.5, 15.7];
const S_MOVED: Pt = [10.35, 13.55];
const S_PEAK: Pt = [14, 17];
const S_JOBS: readonly { lane: number; job: number; span: Pt }[] = [
  { lane: 0, job: 0, span: [6.25, 10.9] },
  { lane: 0, job: 2, span: [11.3, 13.75] },
  { lane: 1, job: 1, span: [6.25, 9.75] },
  { lane: 2, job: 3, span: [6.25, 9.7] },
  { lane: 3, job: 4, span: [9, 15.25] },
];

function PlanningChart({ cfg }: { cfg: PlanningChartConfig }) {
  const title = cfg.annotation ?? DEFAULT_PLANNING.annotation!;

  return (
    <ChartFigure
      title={title}
      subtitle={cfg.headerLeft}
      draw={(frame) => {
        // Mobile gutter is sized for short line names (IH-1, Mill-A). Longer names
        // such as Press-A get a wider left gutter so the label is not clipped.
        const longLines = frame.id === "m" && cfg.lines.some((line) => line.length > 6);
        const f = longLines ? { ...frame, L: frame.L + 16 } : frame;
        const d = f.id === "d";
        const x = (hr: number) => f.L + ((hr - 6) / 12) * (f.R - f.L);
        const laneH = (f.B - f.T) / 4;
        const barH = d ? 46 : 32;
        const top = (lane: number) => f.T + laneH * (lane + 0.5) - barH / 2;
        const textY = (lane: number) => top(lane) + barH / 2 + f.tick * 0.35;
        const inset = d ? 13 : 7;
        const bar = (lane: number, [a, b]: Pt) => ({
          x: r1(x(a)),
          y: r1(top(lane)),
          width: r1(x(b) - x(a)),
          height: barH,
        });
        const drop = x((S_LEFT[0] + S_MOVED[1]) / 2);
        const from = top(1) + barH;
        const to = top(2) - 3;

        const every = d ? 2 : 4;
        const ticks: Tick[] = Array.from({ length: 13 }, (_, i) => ({
          at: x(6 + i),
          label: i % every === 0 ? `${String(6 + i).padStart(2, "0")}:00` : undefined,
        }));

        return (
          <>
            {d ? <Headline title={title} subtitle={cfg.headerLeft} /> : null}

            <rect x={r1(x(S_PEAK[0]))} y={f.T} width={r1(x(S_PEAK[1]) - x(S_PEAK[0]))} height={f.B - f.T} fill={SURFACE} />
            <Label
              x={(x(S_PEAK[0]) + x(S_PEAK[1])) / 2}
              y={f.T - (d ? 12 : 9)}
              size={f.label}
              anchor="middle"
              color={GREY}
            >
              {d && cfg.peakRange ? `${cfg.peakLabel}, ${cfg.peakRange}` : cfg.peakLabel}
            </Label>

            {[1, 2, 3].map((i) => (
              <line
                key={i}
                x1={f.L}
                x2={f.R}
                y1={r1(f.T + i * laneH)}
                y2={r1(f.T + i * laneH)}
                stroke={RULE}
                strokeWidth={1}
              />
            ))}
            {cfg.lines.map((line, i) => (
              <Label key={line} x={f.L - (d ? 11 : 8)} y={textY(i)} size={f.label} anchor="end" weight={500} color={INK}>
                {line}
              </Label>
            ))}

            {S_JOBS.map(({ lane, job, span }) => (
              <g key={job}>
                <rect {...bar(lane, span)} fill={BAR} />
                <Label x={x(span[0]) + inset} y={textY(lane)} size={f.tick} mono color={INK}>
                  {cfg.otherJobs[job]}
                </Label>
              </g>
            ))}

            <rect {...bar(1, S_STOP)} fill={INK} />
            <Label x={x(S_STOP[0]) + inset} y={textY(1)} size={f.label} weight={500} color={WHITE}>
              {cfg.stopLabel}
              {d && cfg.stopTime ? (
                <tspan dx={9} fontFamily={MONO} fontSize={f.tick} fontWeight={400}>
                  {cfg.stopTime}
                </tspan>
              ) : null}
            </Label>

            <rect {...bar(1, S_LEFT)} fill={WHITE} stroke={GREY_MID} strokeWidth={1} />
            <Label x={x(S_LEFT[0]) + inset} y={textY(1)} size={f.tick} mono>
              {cfg.movedJob}
            </Label>

            <rect {...bar(2, S_MOVED)} fill={ORANGE} />
            <Label x={x(S_MOVED[0]) + inset} y={textY(2)} size={d ? 15.5 : 14.2} mono weight={600} color={WHITE}>
              {cfg.movedJob}
            </Label>

            <path
              d={`M${r1(drop)},${r1(from)}V${r1(to)}M${r1(drop - 4.5)},${r1(to - 6)}L${r1(drop)},${r1(to)}L${r1(drop + 4.5)},${r1(to - 6)}`}
              fill="none"
              stroke={INK}
              strokeWidth={d ? 1.5 : 1.25}
            />
            <Axes f={f} x={ticks} />
          </>
        );
      }}
    />
  );
}

/* ══ 4. Maintenance: daily tonnage, forecast and the planned stop ════════════ */
const M_DAYS: Pt = [-14, 6];
const M_RANGE: Pt = [426, 558];
const M_LIMIT = 525;
const M_TODAY = 497;
const M_RATE = 7;
/** Day 0 is Friday 00:00, so Sunday 02:00 is two days and two hours on. One eight-hour shift. */
const M_WINDOW: Pt = [2 + 2 / 24, 2 + 10 / 24];

/** Meets today's value at today's rate, so the forecast carries on from the trend. */
const maintTrend = (day: number) => {
  const u = (day + 14) / 14;
  return 442 + 12 * u + 43 * u * u;
};
const maintMedian = (day: number) => M_TODAY + M_RATE * day;
const maintSpread = (day: number) => 17 * (day / 6) ** 0.85;

const M_HISTORY: Pt[] = Array.from({ length: 29 }, (_, i) => [-14 + i / 2, maintTrend(-14 + i / 2)]);
const M_AHEAD = Array.from({ length: 13 }, (_, i) => i / 2);
const M_FAN: Pt[] = [
  ...M_AHEAD.map((day): Pt => [day, maintMedian(day) + maintSpread(day)]),
  ...[...M_AHEAD].reverse().map((day): Pt => [day, maintMedian(day) - maintSpread(day)]),
];

/** One mark a day: the mean, with the lowest and highest stroke behind it. */
const M_READINGS = (() => {
  const r = createRng(9317);
  return Array.from({ length: 14 }, (_, i) => {
    const day = i - 14;
    const mean = maintTrend(day) + Math.max(-1.6, Math.min(1.6, gauss(r))) * 2.4;
    return { day, mean, low: mean - 3 - r() * 4, high: mean + 3 + r() * 4 };
  });
})();

/** Paths keep to the fan, so none of them reaches the limit before the planned window ends. */
const M_PATHS: Pt[][] = (() => {
  const r = createRng(5581);
  return Array.from({ length: 12 }, (_, k) => {
    const lean = -0.78 + (k / 11) * 1.56;
    let wander = 0;
    return M_AHEAD.map((day): Pt => {
      wander = wander * 0.6 + gauss(r) * 0.16;
      const share = Math.max(-0.96, Math.min(0.96, lean + wander));
      return [day, maintMedian(day) + share * maintSpread(day)];
    });
  });
})();

function MaintenanceChart({ cfg }: { cfg: MaintenanceChartConfig }) {
  const title = cfg.annotation ?? DEFAULT_MAINTENANCE.annotation!;
  const subtitle = `${cfg.headerLeft} (${cfg.unit})`;

  return (
    <ChartFigure
      title={title}
      subtitle={subtitle}
      draw={(f) => {
        const d = f.id === "d";
        const inset = d ? 18 : 8;
        const x = (day: number) =>
          f.L + inset + ((day - M_DAYS[0]) / (M_DAYS[1] - M_DAYS[0])) * (f.R - f.L - inset);
        const y = (v: number) => f.B - ((v - M_RANGE[0]) / (M_RANGE[1] - M_RANGE[0])) * (f.B - f.T);
        const winX = x(M_WINDOW[0]);
        const winW = Math.max(x(M_WINDOW[1]) - winX, 6);
        const reach = (M_LIMIT - M_TODAY) / M_RATE;

        const [yTop, yMid, yLow] = cfg.yTicks;
        const yTicks: Tick[] = [
          { at: y(550), label: yTop },
          { at: y(520), label: d ? midLabel(yTop, yMid) : undefined },
          { at: y(490), label: yMid },
          { at: y(460), label: d ? midLabel(yMid, yLow) : undefined },
          { at: y(430), label: yLow },
        ];
        const dayLabels: Record<number, string> = d
          ? { [-14]: "D-14", [-7]: "D-7", 0: "Today", 3: "D+3", 6: "D+6" }
          : { [-14]: "D-14", [-7]: "D-7", 0: "Today", 6: "D+6" };
        const xTicks: Tick[] = Array.from({ length: 21 }, (_, i) => ({
          at: x(i - 14),
          label: dayLabels[i - 14],
          sans: i === 14,
        }));

        return (
          <>
            {d ? <Headline title={title} subtitle={subtitle} to={[winX + winW / 2, f.T]} /> : null}

            {(d ? [460, 490, 520, 550] : [490, 550]).map((v) => (
              <line key={v} x1={f.L} x2={f.R} y1={r1(y(v))} y2={r1(y(v))} stroke={RULE} strokeWidth={1} />
            ))}

            <path d={`${pathOf(M_FAN, x, y)}Z`} fill={SURFACE} />
            {(d ? M_PATHS : M_PATHS.filter((_, i) => i % 2 === 0)).map((pts, i) => (
              <path key={i} d={pathOf(pts, x, y)} fill="none" stroke="#BDBFC3" strokeWidth={d ? 0.9 : 0.75} />
            ))}
            <line x1={r1(x(0))} x2={r1(x(0))} y1={f.T} y2={f.B} stroke={CONTOUR} strokeWidth={1} />

            <rect x={r1(winX)} y={f.T} width={r1(winW)} height={f.B - f.T} fill={ORANGE} fillOpacity={0.24} />

            <line
              x1={f.L}
              x2={f.R}
              y1={r1(y(M_LIMIT))}
              y2={r1(y(M_LIMIT))}
              stroke={INK}
              strokeWidth={f.line}
              strokeDasharray={d ? "7 5" : "5 4"}
            />
            <Label x={f.L + (d ? 12 : 7)} y={y(M_LIMIT) - 9} size={f.label} weight={500} color={INK} halo={4}>
              {cfg.limitLabel}
            </Label>

            {M_READINGS.map(({ day, mean, low, high }) => (
              <g key={day}>
                <line x1={r1(x(day))} x2={r1(x(day))} y1={r1(y(low))} y2={r1(y(high))} stroke="#BDBFC3" strokeWidth={d ? 2 : 1.5} />
                <circle cx={r1(x(day))} cy={r1(y(mean))} r={d ? 3.4 : 2.3} fill={GREY} />
              </g>
            ))}
            <path d={pathOf(M_HISTORY, x, y)} fill="none" stroke={INK} strokeWidth={d ? 2 : 1.7} />
            <line
              x1={r1(x(0))}
              y1={r1(y(M_TODAY))}
              x2={r1(x(6))}
              y2={r1(y(maintMedian(6)))}
              stroke={INK}
              strokeWidth={d ? 2.2 : 1.9}
              strokeDasharray={d ? "0.1 5.5" : "0.1 4.5"}
              strokeLinecap="round"
            />
            <circle cx={r1(x(0))} cy={r1(y(M_TODAY))} r={d ? 6 : 4.5} fill={INK} />
            <circle
              cx={r1(x(reach))}
              cy={r1(y(M_LIMIT))}
              r={d ? 5.5 : 4}
              fill={WHITE}
              stroke={INK}
              strokeWidth={d ? 1.75 : 1.4}
            />

            {d ? (
              <Label x={f.R} y={y(maintMedian(6) - maintSpread(6)) + 42} size={f.label} anchor="end">
                Forecast
              </Label>
            ) : (
              <>
                <Label x={winX - 7} y={f.B - 28} size={f.label} anchor="end" weight={500} color={INK} halo={5}>
                  {cfg.windowLabel}
                </Label>
                <Label x={winX - 7} y={f.B - 11} size={f.label} anchor="end" halo={5}>
                  {cfg.windowSub}
                </Label>
              </>
            )}

            <Axes f={f} x={xTicks} y={yTicks} />
            <rect x={r1(winX)} y={f.B - (d ? 12 : 8)} width={r1(winW)} height={d ? 12 : 8} fill={ORANGE} />
          </>
        );
      }}
    />
  );
}

export function AgentMiniChart({
  agentId,
  chartConfig,
}: {
  agentId: IndustryAgentCell["id"];
  chartConfig?: AgentChartConfig;
}) {
  switch (chartConfig?.kind ?? agentId) {
    case "process":
      return <ProcessChart cfg={chartConfig?.kind === "process" ? chartConfig.data : DEFAULT_PROCESS} />;
    case "quality":
      return <QualityChart cfg={chartConfig?.kind === "quality" ? chartConfig.data : DEFAULT_QUALITY} />;
    case "planning":
      return <PlanningChart cfg={chartConfig?.kind === "planning" ? chartConfig.data : DEFAULT_PLANNING} />;
    default:
      return <MaintenanceChart cfg={chartConfig?.kind === "maintenance" ? chartConfig.data : DEFAULT_MAINTENANCE} />;
  }
}
