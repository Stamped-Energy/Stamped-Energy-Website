import type {
  AgentChartConfig,
  MaintenanceChartConfig,
  PlanningChartConfig,
  ProcessChartConfig,
  QualityChartConfig,
} from "@/lib/content/industry-page-types";

type AgentId = "process" | "quality" | "planning" | "maintenance";

type AgentMiniChartProps = {
  agentId: AgentId;
  chartConfig?: AgentChartConfig;
};

const INK = "#0B0E11";
const HOT = "#F75440";
const HOT_DARK = "#C2361F";
const HOT_TINT = "#FFF2F0";
const HOT_MID = "#FBB4AB";
const GREY = "#5C6168";
const GREY_LIGHT = "#9CA3AF";
const GRID = "#ECEEF0";
const PLATE = "#F6F6F7";
const MONO = "var(--font-mono), ui-monospace, SFMono-Regular, monospace";
const SANS = "var(--font-sans), system-ui, sans-serif";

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
};

const DEFAULT_PLANNING: PlanningChartConfig = {
  headerLeft: "Shift schedule, four lines",
  headerRight: "Illustrative, 06:00 to 18:00",
  lines: ["IH-1", "FP-1", "FP-2", "CNC-4"],
  peakLabel: "Peak tariff",
  stopLabel: "Stop",
  movedJob: "Q-142",
  otherJobs: ["Q-138", "Q-139", "Q-144", "Q-141", "Q-146"],
};

const DEFAULT_MAINTENANCE: MaintenanceChartConfig = {
  headerLeft: "Wear trend, press tonnage",
  headerRight: "Illustrative, 20-day window",
  unit: "t",
  limitLabel: "Watch limit 525 t",
  yTicks: ["550", "490", "430"],
  windowLabel: "Planned window",
  windowSub: "Sun 02:00",
};

function InstrumentFrame({
  headerLeft,
  headerRight,
  children,
}: {
  headerLeft: string;
  headerRight: string;
  children: React.ReactNode;
}) {
  return (
    <div className="overflow-hidden rounded-xl border border-[#E6E8EB] bg-white">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#ECEEF0] bg-[#FAFAFB] px-4 py-2.5">
        <span className="font-sans text-[0.8rem] font-medium text-[#0B0E11]">{headerLeft}</span>
        <span className="font-mono text-[0.7rem] text-[#5C6168]">{headerRight}</span>
      </div>
      <div className="p-3 sm:p-4">{children}</div>
    </div>
  );
}

/**
 * 1. PROCESS: 2D Setting-Space Contour Map
 * Iso-efficiency contours across billet temperature and soak time, signed-limit boundary,
 * current operating point, tested candidates, and chosen optimal point.
 */
function ProcessInstrument({ cfg }: { cfg: ProcessChartConfig }) {
  const L = 58;
  const R = 516;
  const T = 18;
  const B = 204;
  const W = R - L;
  const H = B - T;

  // Tested candidates (illustrative): [cx, cy, insideLimits]
  const candidates: readonly [number, number, boolean][] = [
    [130, 152, false],
    [152, 82, false],
    [186, 134, true],
    [238, 158, true],
    [252, 128, true],
    [282, 150, true],
    [324, 136, true],
    [364, 118, true],
    [396, 86, true],
    [438, 124, false],
    [456, 74, false],
  ];

  const now = { x: 202, y: 146 };
  const chosen = { x: 332, y: 92 };

  return (
    <InstrumentFrame headerLeft={cfg.headerLeft} headerRight={cfg.headerRight}>
      <svg
        viewBox="0 0 540 248"
        className="block h-auto w-full"
        role="img"
        aria-label="Process setting-space contour map showing signed limits, current point, tested candidates and chosen optimal setting"
      >
        <defs>
          <clipPath id="proc-plot-clip">
            <rect x={L} y={T} width={W} height={H} />
          </clipPath>
        </defs>

        {/* Fine hairline grid */}
        {[0, 0.25, 0.5, 0.75, 1].map((f, i) => {
          const x = L + W * f;
          return <line key={`gx-${i}`} x1={x} y1={T} x2={x} y2={B} stroke={GRID} strokeWidth={1} />;
        })}
        {[0, 0.5, 1].map((f, i) => {
          const y = T + H * f;
          return <line key={`gy-${i}`} x1={L} y1={y} x2={R} y2={y} stroke={GRID} strokeWidth={1} />;
        })}

        {/* Concentric iso-efficiency contour ellipses centered around optimal basin */}
        <g clipPath="url(#proc-plot-clip)">
          <ellipse cx={336} cy={92} rx={220} ry={116} transform="rotate(-14 336 92)" fill="#F9FAFB" stroke="#E5E7EB" strokeWidth={1} />
          <ellipse cx={336} cy={92} rx={170} ry={88} transform="rotate(-14 336 92)" fill="#F3F4F6" stroke="#DFE2E6" strokeWidth={1} />
          <ellipse cx={336} cy={92} rx={122} ry={62} transform="rotate(-14 336 92)" fill="#FFF7F5" stroke="#F6CBC4" strokeWidth={1.1} />
          <ellipse cx={336} cy={92} rx={76} ry={38} transform="rotate(-14 336 92)" fill="#FFF2F0" stroke="#F2A499" strokeWidth={1.2} />
          <ellipse cx={336} cy={92} rx={36} ry={18} transform="rotate(-14 336 92)" fill="#FFE4DF" stroke={HOT} strokeWidth={1.3} strokeOpacity={0.65} />

          {/* Signed limits operating envelope */}
          <rect
            x={168}
            y={46}
            width={248}
            height={128}
            rx={6}
            fill="none"
            stroke={INK}
            strokeWidth={1.35}
            strokeDasharray="5 4"
          />
        </g>

        {/* Signed limits label */}
        <rect x={176} y={36} width={96} height={18} rx={3} fill="#FFFFFF" />
        <text x={182} y={49} fontFamily={SANS} fontSize={11.5} fontWeight={500} fill={INK}>
          {cfg.limitLabel}
        </text>

        {/* Contour value tag */}
        <text x={346} y={156} textAnchor="middle" fontFamily={MONO} fontSize={10.5} fill={GREY}>
          Lower kWh/t
        </text>

        {/* Tested candidate dots */}
        {candidates.map(([cx, cy, inside], idx) => (
          <circle
            key={idx}
            cx={cx}
            cy={cy}
            r={inside ? 3.2 : 3}
            fill={inside ? "#9CA3AF" : "#FFFFFF"}
            stroke={inside ? "#5C6168" : "#9CA3AF"}
            strokeWidth={1.2}
          />
        ))}

        {/* Move trajectory from Current -> Chosen */}
        <line
          x1={now.x + 6}
          y1={now.y - 3}
          x2={chosen.x - 10}
          y2={chosen.y + 4}
          stroke={HOT}
          strokeWidth={1.7}
          strokeDasharray="4 3"
        />
        <polygon
          points={`${chosen.x - 8},${chosen.y + 3} ${chosen.x - 17},${chosen.y + 2} ${chosen.x - 13},${chosen.y + 9}`}
          fill={HOT}
        />

        {/* Current point */}
        <circle cx={now.x} cy={now.y} r={5.5} fill={INK} stroke="#FFFFFF" strokeWidth={2} />
        <text x={now.x} y={now.y + 19} textAnchor="middle" fontFamily={SANS} fontSize={11.5} fontWeight={500} fill={INK}>
          {cfg.nowLabel}
        </text>

        {/* Chosen optimal point with crosshair */}
        <line x1={chosen.x - 12} y1={chosen.y} x2={chosen.x + 12} y2={chosen.y} stroke={HOT} strokeWidth={1.2} opacity={0.7} />
        <line x1={chosen.x} y1={chosen.y - 12} x2={chosen.x} y2={chosen.y + 12} stroke={HOT} strokeWidth={1.2} opacity={0.7} />
        <circle cx={chosen.x} cy={chosen.y} r={6} fill={HOT} stroke="#FFFFFF" strokeWidth={2} />
        <rect x={chosen.x + 10} y={chosen.y - 11} width={58} height={20} rx={4} fill={HOT_TINT} stroke={HOT_MID} strokeWidth={1} />
        <text x={chosen.x + 39} y={chosen.y + 3} textAnchor="middle" fontFamily={SANS} fontSize={11.5} fontWeight={600} fill={HOT_DARK}>
          {cfg.chosenLabel}
        </text>

        {/* Axes */}
        <line x1={L} y1={T} x2={L} y2={B} stroke={INK} strokeWidth={1.1} />
        <line x1={L} y1={B} x2={R} y2={B} stroke={INK} strokeWidth={1.1} />

        {/* Y ticks */}
        {cfg.yTicks.map((t, i) => {
          const y = T + 12 + i * ((H - 24) / 2);
          return (
            <text key={t} x={L - 8} y={y + 4} textAnchor="end" fontFamily={MONO} fontSize={11} fill={GREY}>
              {t}
            </text>
          );
        })}
        <text
          x={15}
          y={T + H / 2}
          textAnchor="middle"
          transform={`rotate(-90 15 ${T + H / 2})`}
          fontFamily={SANS}
          fontSize={11}
          fill={GREY}
        >
          {cfg.yLabel}
        </text>

        {/* X ticks */}
        {cfg.xTicks.map((t, i) => {
          const x = L + 22 + i * ((W - 44) / 3);
          return (
            <text key={t} x={x} y={B + 16} textAnchor="middle" fontFamily={MONO} fontSize={11} fill={GREY}>
              {t}
            </text>
          );
        })}
        <text x={L + W / 2} y={240} textAnchor="middle" fontFamily={SANS} fontSize={11} fill={GREY}>
          {cfg.xLabel}
        </text>
      </svg>
    </InstrumentFrame>
  );
}

/**
 * 2. QUALITY: SPC Control Chart + Edge Lot Distribution Histogram
 * Grounded in Stamped UI spc-control-chart.tsx (USL/UCL/CL/LCL/LSL + drifting run flagged before breach).
 */
function QualityInstrument({ cfg }: { cfg: QualityChartConfig }) {
  const L = 52;
  const R = 418;
  const T = 20;
  const B = 202;
  const W = R - L;
  const H = B - T;

  const yOf = (v: number) => B - ((v - 58.2) / (63.8 - 58.2)) * H;
  const uslY = yOf(63.0);
  const uclY = yOf(62.2);
  const clY = yOf(61.0);
  const lclY = yOf(59.8);
  const lslY = yOf(59.0);

  // 18 lots: stable around 61.0, then last 4 drift upward past UCL toward USL
  const lots = [
    60.9, 61.2, 60.7, 61.1, 60.8, 61.3, 60.9, 61.0, 61.2, 60.8, 61.1, 61.0, 61.3, 61.5,
    61.85, 62.15, 62.45, 62.78,
  ];
  const driftStart = 14;
  const pts = lots.map((v, i) => ({
    x: L + 12 + (i * (W - 24)) / (lots.length - 1),
    y: yOf(v),
    v,
    drift: i >= driftStart,
  }));

  const stablePath = pts
    .slice(0, driftStart + 1)
    .map((p, i) => `${i === 0 ? "M" : "L"} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
    .join(" ");
  const driftPath = pts
    .slice(driftStart)
    .map((p, i) => `${i === 0 ? "M" : "L"} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
    .join(" ");

  // Right-edge horizontal lot histogram bins (aligned to Y axis)
  const histX = 434;
  const histMaxW = 84;
  const bins: readonly [number, number, boolean][] = [
    [62.75, 18, true],
    [62.35, 28, true],
    [61.95, 36, false],
    [61.55, 52, false],
    [61.15, 78, false],
    [60.75, 72, false],
    [60.35, 42, false],
    [59.95, 20, false],
    [59.55, 10, false],
  ];

  return (
    <InstrumentFrame headerLeft={cfg.headerLeft} headerRight={cfg.headerRight}>
      <svg
        viewBox="0 0 540 248"
        className="block h-auto w-full"
        role="img"
        aria-label="Quality SPC control chart with spec and control limits, lot drift flagged before USL, and edge lot distribution histogram"
      >
        {/* Out-of-control watch zone between UCL and USL */}
        <rect x={L} y={uslY} width={W} height={uclY - uslY} fill={HOT_TINT} />
        {/* Normal control band between LCL and UCL */}
        <rect x={L} y={uclY} width={W} height={lclY - uclY} fill={PLATE} opacity={0.75} />

        {/* Vertical hairline grid every 4 lots */}
        {[0, 5, 10, 15].map((idx) => (
          <line key={idx} x1={pts[idx].x} y1={T} x2={pts[idx].x} y2={B} stroke={GRID} strokeWidth={1} />
        ))}

        {/* Spec & control lines */}
        <line x1={L} y1={uslY} x2={R} y2={uslY} stroke={HOT} strokeWidth={1.3} strokeDasharray="4 3" />
        <line x1={L} y1={uclY} x2={R} y2={uclY} stroke={GREY_LIGHT} strokeWidth={1} strokeDasharray="3 3" />
        <line x1={L} y1={clY} x2={R} y2={clY} stroke={INK} strokeWidth={1} opacity={0.35} />
        <line x1={L} y1={lclY} x2={R} y2={lclY} stroke={GREY_LIGHT} strokeWidth={1} strokeDasharray="3 3" />
        <line x1={L} y1={lslY} x2={R} y2={lslY} stroke={GREY} strokeWidth={1.1} strokeDasharray="4 3" />

        {/* Left Y-axis labels */}
        <text x={L - 7} y={uslY + 4} textAnchor="end" fontFamily={MONO} fontSize={10.5} fill={HOT_DARK}>
          63.0
        </text>
        <text x={L - 7} y={clY + 4} textAnchor="end" fontFamily={MONO} fontSize={10.5} fill={INK}>
          61.0
        </text>
        <text x={L - 7} y={lslY + 4} textAnchor="end" fontFamily={MONO} fontSize={10.5} fill={GREY}>
          59.0
        </text>
        <text x={L + 6} y={uslY - 5} fontFamily={MONO} fontSize={10.5} fill={HOT_DARK}>
          {cfg.uslLabel} {cfg.unit}
        </text>
        <text x={L + 6} y={clY + 26} fontFamily={MONO} fontSize={10} fill={GREY}>
          {cfg.clLabel}
        </text>
        <text x={L + 6} y={lslY + 13} fontFamily={MONO} fontSize={10} fill={GREY}>
          {cfg.lslLabel}
        </text>

        {/* Series paths */}
        <path d={stablePath} fill="none" stroke={INK} strokeWidth={1.8} strokeLinejoin="round" />
        <path d={driftPath} fill="none" stroke={HOT} strokeWidth={2.2} strokeLinejoin="round" />

        {/* Lot points */}
        {pts.map((p, i) => (
          <circle
            key={i}
            cx={p.x}
            cy={p.y}
            r={p.drift ? 3.8 : 2.8}
            fill={p.drift ? HOT : INK}
            stroke="#FFFFFF"
            strokeWidth={1.1}
          />
        ))}

        {/* Drift flagged badge pointing to last lot before USL */}
        <rect x={286} y={40} width={96} height={22} rx={4} fill={HOT_TINT} stroke={HOT_MID} strokeWidth={1} />
        <text x={334} y={55} textAnchor="middle" fontFamily={SANS} fontSize={11} fontWeight={600} fill={HOT_DARK}>
          {cfg.flagLabel}
        </text>

        {/* Axes */}
        <line x1={L} y1={T} x2={L} y2={B} stroke={INK} strokeWidth={1.1} />
        <line x1={L} y1={B} x2={R} y2={B} stroke={INK} strokeWidth={1.1} />

        {/* X ticks */}
        {[
          [0, "L-01"],
          [5, "L-06"],
          [11, "L-12"],
          [17, "L-18"],
        ].map(([idx, lbl]) => (
          <text
            key={lbl as string}
            x={pts[idx as number].x}
            y={B + 17}
            textAnchor="middle"
            fontFamily={MONO}
            fontSize={10.5}
            fill={GREY}
          >
            {lbl}
          </text>
        ))}

        {/* Right-edge lot distribution histogram */}
        <line x1={histX} y1={T} x2={histX} y2={B} stroke="#D6D8DC" strokeWidth={1} />
        <line x1={histX} y1={uslY} x2={histX + histMaxW} y2={uslY} stroke={HOT} strokeWidth={1} strokeDasharray="3 3" opacity={0.7} />
        {bins.map(([val, w, isTail], i) => {
          const cy = yOf(val);
          return (
            <rect
              key={i}
              x={histX + 2}
              y={cy - 4.5}
              width={w}
              height={9}
              rx={1.5}
              fill={isTail ? HOT : "#D1D5DB"}
            />
          );
        })}
        <text x={histX + 2} y={B + 17} fontFamily={SANS} fontSize={10.5} fill={GREY}>
          {cfg.histLabel}
        </text>
      </svg>
    </InstrumentFrame>
  );
}

/**
 * 3. PLANNING: Multi-Line Shift Schedule with Time Ruler, Peak-Tariff Band, Stop & Moved Job
 * Grounded in Stamped UI SchedulePage.tsx (IH-1, FP-1, HT-2, CNC-4).
 */
function PlanningInstrument({ cfg }: { cfg: PlanningChartConfig }) {
  const L = 66;
  const R = 520;
  const T = 30;
  const B = 198;
  const W = R - L;
  // Hours 06:00 -> 18:00 (12h)
  const xOf = (hr: number) => L + ((hr - 6) / 12) * W;
  const rowY = (idx: number) => T + 14 + idx * 41;
  const rowH = 26;

  return (
    <InstrumentFrame headerLeft={cfg.headerLeft} headerRight={cfg.headerRight}>
      <svg
        viewBox="0 0 540 248"
        className="block h-auto w-full"
        role="img"
        aria-label="Planning shift schedule across four lines showing peak tariff band, press stop, and moved job avoiding peak power"
      >
        <defs>
          <pattern id="plan-hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <line x1="0" y1="0" x2="0" y2="6" stroke="#D1D5DB" strokeWidth="1.5" />
          </pattern>
        </defs>

        {/* Peak tariff vertical band: 14:00 to 17:00 */}
        <rect x={xOf(14)} y={T} width={xOf(17) - xOf(14)} height={B - T} fill={HOT_TINT} />
        <line x1={xOf(14)} y1={T} x2={xOf(14)} y2={B} stroke={HOT_MID} strokeWidth={1} strokeDasharray="3 3" />
        <line x1={xOf(17)} y1={T} x2={xOf(17)} y2={B} stroke={HOT_MID} strokeWidth={1} strokeDasharray="3 3" />
        <text
          x={(xOf(14) + xOf(17)) / 2}
          y={T - 9}
          textAnchor="middle"
          fontFamily={MONO}
          fontSize={10.5}
          fontWeight={500}
          fill={HOT_DARK}
        >
          {cfg.peakLabel}
        </text>

        {/* Time gridlines */}
        {[6, 8, 10, 12, 14, 16, 18].map((hr) => (
          <g key={hr}>
            <line x1={xOf(hr)} y1={T} x2={xOf(hr)} y2={B} stroke={GRID} strokeWidth={1} />
            <text
              x={xOf(hr)}
              y={B + 17}
              textAnchor="middle"
              fontFamily={MONO}
              fontSize={10.5}
              fill={GREY}
            >
              {String(hr).padStart(2, "0")}:00
            </text>
          </g>
        ))}

        {/* Horizontal lane dividers + line labels */}
        {cfg.lines.map((line, i) => (
          <g key={line}>
            <line x1={L} y1={rowY(i) + rowH + 7} x2={R} y2={rowY(i) + rowH + 7} stroke={GRID} strokeWidth={1} />
            <text
              x={L - 10}
              y={rowY(i) + rowH / 2 + 4}
              textAnchor="end"
              fontFamily={MONO}
              fontSize={11.5}
              fontWeight={500}
              fill={INK}
            >
              {line}
            </text>
          </g>
        ))}

        {/* Row 0 (IH-1): Q-138 + changeover + Q-144 */}
        <rect x={xOf(6.2)} y={rowY(0)} width={xOf(10.8) - xOf(6.2)} height={rowH} rx={4} fill="#E5E7EB" />
        <text x={xOf(6.5)} y={rowY(0) + 17} fontFamily={MONO} fontSize={10.5} fill={INK}>{cfg.otherJobs[0]}</text>
        <rect x={xOf(10.9)} y={rowY(0)} width={xOf(11.6) - xOf(10.9)} height={rowH} rx={3} fill="url(#plan-hatch)" stroke="#D1D5DB" strokeWidth={1} />
        <rect x={xOf(11.7)} y={rowY(0)} width={xOf(15.2) - xOf(11.7)} height={rowH} rx={4} fill="#E5E7EB" />
        <text x={xOf(12.0)} y={rowY(0) + 17} fontFamily={MONO} fontSize={10.5} fill={INK}>{cfg.otherJobs[2]}</text>

        {/* Row 1 (FP-1): Q-139, then Press Stop, then ghost of Q-142 that would have hit peak tariff */}
        <rect x={xOf(6.2)} y={rowY(1)} width={xOf(9.4) - xOf(6.2)} height={rowH} rx={4} fill="#E5E7EB" />
        <text x={xOf(6.5)} y={rowY(1) + 17} fontFamily={MONO} fontSize={10.5} fill={INK}>{cfg.otherJobs[1]}</text>
        <rect x={xOf(9.6)} y={rowY(1)} width={xOf(11.4) - xOf(9.6)} height={rowH} rx={4} fill={INK} />
        <text x={xOf(10.5)} y={rowY(1) + 17} textAnchor="middle" fontFamily={SANS} fontSize={11} fontWeight={500} fill="#FFFFFF">
          {cfg.stopLabel}
        </text>
        {/* Ghost block where Q-142 was queued */}
        <rect
          x={xOf(12.2)}
          y={rowY(1)}
          width={xOf(15.4) - xOf(12.2)}
          height={rowH}
          rx={4}
          fill="#FFFFFF"
          stroke="#9CA3AF"
          strokeWidth={1.2}
          strokeDasharray="4 3"
        />
        <text x={xOf(13.8)} y={rowY(1) + 17} textAnchor="middle" fontFamily={MONO} fontSize={10.5} fill={GREY_LIGHT}>
          {cfg.movedJob}
        </text>

        {/* Row 2 (FP-2, sister press): Q-141 + MOVED Q-142 shifted cleanly before peak tariff */}
        <rect x={xOf(6.2)} y={rowY(2)} width={xOf(9.8) - xOf(6.2)} height={rowH} rx={4} fill="#E5E7EB" />
        <text x={xOf(6.5)} y={rowY(2) + 17} fontFamily={MONO} fontSize={10.5} fill={INK}>{cfg.otherJobs[3]}</text>
        <rect
          x={xOf(10.3)}
          y={rowY(2)}
          width={xOf(13.7) - xOf(10.3)}
          height={rowH}
          rx={4}
          fill={HOT_TINT}
          stroke={HOT}
          strokeWidth={1.6}
        />
        <text x={xOf(12.0)} y={rowY(2) + 17} textAnchor="middle" fontFamily={MONO} fontSize={11} fontWeight={600} fill={HOT_DARK}>
          {cfg.movedJob} moved
        </text>

        {/* Curved connector from ghost block -> moved block */}
        <path
          d={`M ${xOf(12.9)} ${rowY(1) + rowH} C ${xOf(12.9)} ${rowY(2) - 4}, ${xOf(12.1)} ${rowY(1) + rowH + 6}, ${xOf(12.1)} ${rowY(2) - 2}`}
          fill="none"
          stroke={HOT}
          strokeWidth={1.4}
        />

        {/* Row 3 (CNC-4): Q-146 continuous finish run */}
        <rect x={xOf(7.0)} y={rowY(3)} width={xOf(12.4) - xOf(7.0)} height={rowH} rx={4} fill="#E5E7EB" />
        <text x={xOf(7.3)} y={rowY(3) + 17} fontFamily={MONO} fontSize={10.5} fill={INK}>{cfg.otherJobs[4]}</text>
        <rect x={xOf(12.6)} y={rowY(3)} width={xOf(13.2) - xOf(12.6)} height={rowH} rx={3} fill="url(#plan-hatch)" stroke="#D1D5DB" strokeWidth={1} />
        <rect x={xOf(13.4)} y={rowY(3)} width={xOf(17.4) - xOf(13.4)} height={rowH} rx={4} fill="#E5E7EB" />

        {/* Axes */}
        <line x1={L} y1={T} x2={L} y2={B} stroke={INK} strokeWidth={1.1} />
        <line x1={L} y1={B} x2={R} y2={B} stroke={INK} strokeWidth={1.1} />

        {/* Bottom legend strip */}
        <rect x={L} y={226} width={12} height={8} rx={2} fill="url(#plan-hatch)" stroke="#D1D5DB" />
        <text x={L + 18} y={234} fontFamily={SANS} fontSize={10.5} fill={GREY}>Changeover</text>
        <rect x={L + 104} y={226} width={12} height={8} rx={2} fill={HOT_TINT} stroke={HOT} />
        <text x={L + 122} y={234} fontFamily={SANS} fontSize={10.5} fill={HOT_DARK}>Moved ahead of peak</text>
        <text x={R} y={234} textAnchor="end" fontFamily={MONO} fontSize={10.5} fill={INK}>
          Dispatch on time
        </text>
      </svg>
    </InstrumentFrame>
  );
}

/**
 * 4. MAINTENANCE: Wear Trend, Confidence Forecast Cone & Planned Window
 * Grounded in Stamped UI narrative-trend.tsx.
 */
function MaintenanceInstrument({ cfg }: { cfg: MaintenanceChartConfig }) {
  const L = 54;
  const R = 516;
  const T = 22;
  const B = 198;
  const W = R - L;
  const H = B - T;

  const yOf = (v: number) => B - ((v - 420) / (560 - 420)) * H;
  const xOf = (d: number) => L + ((d + 14) / 20) * W; // D-14 to D+6

  const limitY = yOf(525);
  const todayX = xOf(0);

  // Historical readings D-14 .. D0
  const hist: readonly [number, number][] = [
    [-14, 446], [-13, 449], [-12, 447], [-11, 452], [-10, 454],
    [-9, 453], [-8, 458], [-7, 461], [-6, 465], [-5, 468],
    [-4, 474], [-3, 479], [-2, 486], [-1, 493], [0, 501],
  ];

  // Forecast median + upper/lower confidence cone D0 .. D+6
  const fcMed: readonly [number, number][] = [
    [0, 501], [1, 508], [2, 515], [3, 521], [4, 528], [5, 536], [6, 544],
  ];
  const fcHi: readonly [number, number][] = [
    [0, 501], [1, 512], [2, 522], [3, 531], [4, 541], [5, 550], [6, 558],
  ];
  const fcLo: readonly [number, number][] = [
    [0, 501], [1, 504], [2, 508], [3, 512], [4, 516], [5, 521], [6, 526],
  ];

  const histPath = hist
    .map(([d, v], i) => `${i === 0 ? "M" : "L"} ${xOf(d).toFixed(1)} ${yOf(v).toFixed(1)}`)
    .join(" ");
  const histArea =
    histPath + ` L ${xOf(0).toFixed(1)} ${B} L ${xOf(-14).toFixed(1)} ${B} Z`;

  const medPath = fcMed
    .map(([d, v], i) => `${i === 0 ? "M" : "L"} ${xOf(d).toFixed(1)} ${yOf(v).toFixed(1)}`)
    .join(" ");
  const conePath =
    fcHi.map(([d, v], i) => `${i === 0 ? "M" : "L"} ${xOf(d).toFixed(1)} ${yOf(v).toFixed(1)}`).join(" ") +
    " " +
    [...fcLo]
      .reverse()
      .map(([d, v]) => `L ${xOf(d).toFixed(1)} ${yOf(v).toFixed(1)}`)
      .join(" ") +
    " Z";

  const winX0 = xOf(1.6);
  const winX1 = xOf(2.8);

  return (
    <InstrumentFrame headerLeft={cfg.headerLeft} headerRight={cfg.headerRight}>
      <svg
        viewBox="0 0 540 248"
        className="block h-auto w-full"
        role="img"
        aria-label="Maintenance wear trend with historical curve, model forecast cone toward watch limit, and planned maintenance window"
      >
        {/* Horizontal grid */}
        {[550, 490, 430].map((val, i) => (
          <g key={val}>
            <line x1={L} y1={yOf(val)} x2={R} y2={yOf(val)} stroke={GRID} strokeWidth={1} />
            <text x={L - 8} y={yOf(val) + 4} textAnchor="end" fontFamily={MONO} fontSize={10.5} fill={GREY}>
              {cfg.yTicks[i]}
            </text>
          </g>
        ))}

        {/* Planned maintenance window band */}
        <rect x={winX0} y={T} width={winX1 - winX0} height={B - T} fill={HOT_TINT} />
        <line x1={winX0} y1={T} x2={winX0} y2={B} stroke={HOT} strokeWidth={1.2} />
        <line x1={winX1} y1={T} x2={winX1} y2={B} stroke={HOT} strokeWidth={1.2} />

        {/* Historical subtle wash & line */}
        <path d={histArea} fill="#F3F4F6" opacity={0.8} />
        <path d={histPath} fill="none" stroke={INK} strokeWidth={2} strokeLinejoin="round" />

        {/* Forecast confidence cone & median */}
        <path d={conePath} fill={HOT} opacity={0.14} />
        <path d={medPath} fill="none" stroke={HOT} strokeWidth={2} strokeDasharray="5 3" strokeLinecap="round" />

        {/* Watch limit line */}
        <line x1={L} y1={limitY} x2={R} y2={limitY} stroke={HOT} strokeWidth={1.3} strokeDasharray="4 3" />
        <text x={L + 8} y={limitY - 6} fontFamily={MONO} fontSize={10.5} fontWeight={500} fill={HOT_DARK}>
          {cfg.limitLabel}
        </text>

        {/* Today vertical cursor */}
        <line x1={todayX} y1={T} x2={todayX} y2={B} stroke={INK} strokeWidth={1.1} strokeDasharray="2 3" opacity={0.5} />
        <circle cx={todayX} cy={yOf(501)} r={4.5} fill={INK} stroke="#FFFFFF" strokeWidth={1.8} />
        <text x={todayX - 6} y={T + 12} textAnchor="end" fontFamily={MONO} fontSize={10.5} fill={INK}>
          Today
        </text>

        {/* Planned window callout pill */}
        <rect x={winX0 - 46} y={142} width={118} height={34} rx={5} fill="#FFFFFF" stroke={HOT_MID} strokeWidth={1.1} />
        <text x={winX0 + 13} y={156} textAnchor="middle" fontFamily={SANS} fontSize={11} fontWeight={600} fill={HOT_DARK}>
          {cfg.windowLabel}
        </text>
        <text x={winX0 + 13} y={170} textAnchor="middle" fontFamily={MONO} fontSize={10} fill={GREY}>
          {cfg.windowSub}
        </text>

        {/* Axes */}
        <line x1={L} y1={T} x2={L} y2={B} stroke={INK} strokeWidth={1.1} />
        <line x1={L} y1={B} x2={R} y2={B} stroke={INK} strokeWidth={1.1} />

        {/* X ticks */}
        {[-14, -7, 0, 3, 6].map((d) => (
          <text key={d} x={xOf(d)} y={B + 17} textAnchor="middle" fontFamily={MONO} fontSize={10.5} fill={GREY}>
            {d === 0 ? "Now" : d > 0 ? `D+${d}` : `D${d}`}
          </text>
        ))}

        {/* Bottom legend */}
        <line x1={L} y1={231} x2={L + 16} y2={231} stroke={INK} strokeWidth={2} />
        <text x={L + 22} y={235} fontFamily={SANS} fontSize={10.5} fill={GREY}>Recorded</text>
        <line x1={L + 90} y1={231} x2={L + 106} y2={231} stroke={HOT} strokeWidth={2} strokeDasharray="4 2" />
        <text x={L + 112} y={235} fontFamily={SANS} fontSize={10.5} fill={HOT_DARK}>Forecast cone</text>
        <text x={R} y={235} textAnchor="end" fontFamily={MONO} fontSize={10.5} fill={GREY}>
          Fixed before breach
        </text>
      </svg>
    </InstrumentFrame>
  );
}

export function AgentMiniChart({ agentId, chartConfig }: AgentMiniChartProps) {
  if (agentId === "process") {
    const cfg = chartConfig?.kind === "process" ? chartConfig.data : DEFAULT_PROCESS;
    return <ProcessInstrument cfg={cfg} />;
  }
  if (agentId === "quality") {
    const cfg = chartConfig?.kind === "quality" ? chartConfig.data : DEFAULT_QUALITY;
    return <QualityInstrument cfg={cfg} />;
  }
  if (agentId === "planning") {
    const cfg = chartConfig?.kind === "planning" ? chartConfig.data : DEFAULT_PLANNING;
    return <PlanningInstrument cfg={cfg} />;
  }
  const cfg = chartConfig?.kind === "maintenance" ? chartConfig.data : DEFAULT_MAINTENANCE;
  return <MaintenanceInstrument cfg={cfg} />;
}
