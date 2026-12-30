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
const ORANGE_TEXT = "#C2361F";
const GREY = "#5C6168";
const GREY_LIGHT = "#9CA3AF";
const RULE = "#E5E7EB";
const CONTOUR = "#D4D7DC";
const SURFACE_SUBTLE = "#F4F4F5";
const WHITE = "#FFFFFF";

const SANS = "var(--font-dm-sans), 'DM Sans', system-ui, sans-serif";
const MONO = "var(--font-azeret-mono), 'Azeret Mono', ui-monospace, monospace";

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

/**
 * 1. Process — Topographic setting-space iso-lines (no pink ellipses, no card chrome).
 *    Fine monochrome kWh/t contours with inline numeric labels, solid ink signed-limits box,
 *    and one solid orange vector from Current to Chosen.
 */
function ProcessInstrument({ cfg }: { cfg: ProcessChartConfig }) {
  const L = 76;
  const R = 696;
  const T = 26;
  const B = 216;
  const W = R - L;
  const H = B - T;

  const cx = 446;
  const cy = 104;
  const rot = -13;

  // Tested candidates: [x, y, insideLimits]
  const candidates: Array<[number, number, boolean]> = [
    [166, 174, false],
    [194, 96, false],
    [248, 152, true],
    [296, 176, true],
    [338, 138, true],
    [378, 168, true],
    [438, 148, true],
    [484, 152, true],
    [572, 144, false],
    [608, 86, false],
  ];

  const nowX = 262;
  const nowY = 160;
  const chosenX = cx;
  const chosenY = cy;

  return (
    <svg
      viewBox="0 0 720 264"
      className="block h-auto w-full"
      role="img"
      aria-label="Setting space contour plot showing signed operating limits, tested candidates, and the chosen lower-energy setting"
    >
      <defs>
        <clipPath id="proc-topo-clip">
          <rect x={L} y={T} width={W} height={H} />
        </clipPath>
        <marker
          id="proc-solid-arrow"
          viewBox="0 0 10 10"
          refX="8"
          refY="5"
          markerWidth="6.5"
          markerHeight="6.5"
          orient="auto"
        >
          <path d="M 1 1.5 L 8.5 5 L 1 8.5 z" fill={ORANGE} />
        </marker>
      </defs>

      {/* Subtle horizontal grid hairlines */}
      {[T, T + H / 2, B].map((y, idx) => (
        <line key={idx} x1={L} y1={y} x2={R} y2={y} stroke={RULE} strokeWidth={1} />
      ))}

      {/* Topographic kWh/t iso-lines (pure monochrome hairlines, zero pink fill) */}
      <g clipPath="url(#proc-topo-clip)">
        <g transform={`rotate(${rot} ${cx} ${cy})`}>
          <ellipse cx={cx} cy={cy} rx={296} ry={134} fill="none" stroke={CONTOUR} strokeWidth={1} />
          <ellipse cx={cx} cy={cy} rx={226} ry={102} fill="none" stroke={CONTOUR} strokeWidth={1} />
          <ellipse cx={cx} cy={cy} rx={158} ry={70} fill="none" stroke="#BFC4CC" strokeWidth={1} />
          <ellipse cx={cx} cy={cy} rx={96} ry={42} fill="none" stroke="#A6ACB5" strokeWidth={1.1} />
          <ellipse cx={cx} cy={cy} rx={44} ry={20} fill={SURFACE_SUBTLE} stroke="#9CA3AF" strokeWidth={1.1} />
        </g>

        {/* Inline topographic contour numbers with crisp white knockout */}
        {[
          { x: 632, y: 174, txt: "540" },
          { x: 584, y: 158, txt: "520" },
          { x: 530, y: 142, txt: "500" },
          { x: 472, y: 128, txt: "485 kWh/t" },
        ].map((lbl) => (
          <g key={lbl.txt}>
            <rect
              x={lbl.x - 4}
              y={lbl.y - 10}
              width={lbl.txt.length * 6.8 + 8}
              height={14}
              fill={WHITE}
            />
            <text x={lbl.x} y={lbl.y} fontFamily={MONO} fontSize={10.5} fill={GREY_LIGHT}>
              {lbl.txt}
            </text>
          </g>
        ))}

        {/* Signed limits boundary — single clean dashed limit line (dashes reserved strictly for limits) */}
        <rect
          x={216}
          y={54}
          width={328}
          height={138}
          rx={4}
          fill="none"
          stroke={INK}
          strokeWidth={1.25}
          strokeDasharray="4 4"
        />
        <rect x={226} y={44} width={96} height={18} fill={WHITE} />
        <text x={230} y={57} fontFamily={SANS} fontSize={12} fontWeight={500} fill={INK}>
          {cfg.limitLabel}
        </text>

        {/* Evaluated candidates */}
        {candidates.map(([x, y, inside], i) => (
          <circle
            key={i}
            cx={x}
            cy={y}
            r={inside ? 3.2 : 2.8}
            fill={inside ? "#9CA3AF" : WHITE}
            stroke={inside ? WHITE : "#B8BDC5"}
            strokeWidth={1.2}
          />
        ))}

        {/* Solid orange move vector from Current to Chosen */}
        <line
          x1={nowX + 7}
          y1={nowY - 2}
          x2={chosenX - 11}
          y2={chosenY + 4}
          stroke={ORANGE}
          strokeWidth={2}
          markerEnd="url(#proc-solid-arrow)"
        />

        {/* Current point */}
        <circle cx={nowX} cy={nowY} r={4.5} fill={INK} />
        <text x={nowX - 4} y={nowY + 19} textAnchor="middle" fontFamily={SANS} fontSize={12} fontWeight={500} fill={INK}>
          {cfg.nowLabel}
        </text>

        {/* Chosen optimum */}
        <circle cx={chosenX} cy={chosenY} r={11} fill="none" stroke={ORANGE} strokeOpacity={0.32} strokeWidth={1.25} />
        <circle cx={chosenX} cy={chosenY} r={5} fill={ORANGE} />
      </g>

      {/* Single focal annotation: thin leader line to plain text (zero pill box) */}
      <polyline
        points={`${chosenX + 8},${chosenY - 9} ${chosenX + 30},36 ${chosenX + 52},36`}
        fill="none"
        stroke={ORANGE}
        strokeWidth={1.25}
      />
      <text x={chosenX + 58} y={40} fontFamily={SANS} fontSize={12.5} fontWeight={600} fill={ORANGE_TEXT}>
        {cfg.chosenLabel} setting
      </text>

      {/* Axes */}
      <line x1={L} y1={T} x2={L} y2={B} stroke={INK} strokeWidth={1.25} />
      <line x1={L} y1={B} x2={R} y2={B} stroke={INK} strokeWidth={1.25} />

      {/* Y ticks (Azeret Mono for numbers only) */}
      {cfg.yTicks.map((tick, i) => {
        const y = T + (i * H) / (cfg.yTicks.length - 1);
        return (
          <text key={tick} x={L - 12} y={y + 4} textAnchor="end" fontFamily={MONO} fontSize={11.5} fill={GREY}>
            {tick}
          </text>
        );
      })}
      <text
        x={22}
        y={T + H / 2}
        textAnchor="middle"
        transform={`rotate(-90 22 ${T + H / 2})`}
        fontFamily={SANS}
        fontSize={12}
        fill={GREY}
      >
        {cfg.yLabel}
      </text>

      {/* X ticks */}
      {cfg.xTicks.map((tick, i) => {
        const x = L + 18 + (i * (W - 36)) / (cfg.xTicks.length - 1);
        return (
          <text key={tick} x={x} y={B + 20} textAnchor="middle" fontFamily={MONO} fontSize={11.5} fill={GREY}>
            {tick}
          </text>
        );
      })}
      <text x={L + W / 2} y={256} textAnchor="middle" fontFamily={SANS} fontSize={12} fill={GREY}>
        {cfg.xLabel}
      </text>
    </svg>
  );
}

/**
 * 2. Quality — Editorial SPC control chart + quiet right-edge lot distribution.
 *    Fine points, dashed hairlines strictly for spec limits, orange strictly on the drift run,
 *    and one thin leader line to plain text.
 */
function QualityInstrument({ cfg }: { cfg: QualityChartConfig }) {
  const L = 72;
  const R = 564;
  const T = 36;
  const B = 216;
  const W = R - L;
  const H = B - T;

  const minV = 58.5;
  const maxV = 63.6;
  const yOf = (v: number) => B - ((v - minV) / (maxV - minV)) * H;

  const values = [
    60.9, 61.2, 60.7, 61.1, 60.8, 61.3, 60.9, 61.0, 61.2, 60.8, 61.1, 61.0,
    61.3, 61.5, 61.85, 62.15, 62.45, 62.78,
  ];
  const driftStart = 14;
  const xOf = (i: number) => L + 14 + (i * (W - 28)) / (values.length - 1);

  const uslY = yOf(63.0);
  const clY = yOf(61.0);
  const lslY = yOf(59.0);

  const normalPts = values.slice(0, driftStart + 1).map((v, i) => `${xOf(i)},${yOf(v)}`).join(" ");
  const driftPts = values.slice(driftStart).map((v, i) => `${xOf(i + driftStart)},${yOf(v)}`).join(" ");

  // Right-edge lot distribution bars
  const histX = 592;
  const histMaxW = 104;
  const bins = [
    { v: 62.75, n: 2, hot: true },
    { v: 62.25, n: 3, hot: true },
    { v: 61.75, n: 4, hot: false },
    { v: 61.35, n: 6, hot: false },
    { v: 61.0, n: 9, hot: false },
    { v: 60.65, n: 8, hot: false },
    { v: 60.25, n: 5, hot: false },
    { v: 59.8, n: 2, hot: false },
  ];

  const flagIdx = 16;
  const flagX = xOf(flagIdx);
  const flagY = yOf(values[flagIdx]);

  return (
    <svg
      viewBox="0 0 720 264"
      className="block h-auto w-full"
      role="img"
      aria-label="Statistical process control chart showing 18 lots with a 4-lot upward drift flagged before the upper spec limit"
    >
      {/* Subtle vertical reference rules */}
      {[5, 11, 17].map((idx) => (
        <line key={idx} x1={xOf(idx)} y1={T} x2={xOf(idx)} y2={B} stroke={RULE} strokeWidth={1} />
      ))}

      {/* Centre line (solid hairline) */}
      <line x1={L} y1={clY} x2={R} y2={clY} stroke="#D4D7DC" strokeWidth={1} />

      {/* Spec limits (dashed — dashes strictly for limits) */}
      <line x1={L} y1={uslY} x2={R} y2={uslY} stroke={INK} strokeWidth={1.15} strokeDasharray="4 4" />
      <line x1={L} y1={lslY} x2={R} y2={lslY} stroke="#9CA3AF" strokeWidth={1} strokeDasharray="4 4" />

      {/* Inline limit labels */}
      <text x={L + 8} y={uslY - 8} fontFamily={SANS} fontSize={12} fontWeight={500} fill={INK}>
        {cfg.uslLabel} {cfg.unit}
      </text>
      <text x={L + 8} y={clY + 26} fontFamily={SANS} fontSize={11.5} fill={GREY_LIGHT}>
        {cfg.clLabel}
      </text>
      <text x={L + 8} y={lslY + 15} fontFamily={SANS} fontSize={11.5} fill={GREY_LIGHT}>
        {cfg.lslLabel}
      </text>

      {/* Passing lots trajectory */}
      <polyline fill="none" stroke={INK} strokeWidth={1.6} strokeLinejoin="round" points={normalPts} />
      {values.slice(0, driftStart).map((v, i) => (
        <circle key={i} cx={xOf(i)} cy={yOf(v)} r={3.2} fill={INK} stroke={WHITE} strokeWidth={1.2} />
      ))}

      {/* Drift run — the single orange signal */}
      <polyline fill="none" stroke={ORANGE} strokeWidth={2.2} strokeLinejoin="round" points={driftPts} />
      {values.slice(driftStart).map((v, i) => (
        <circle key={i} cx={xOf(i + driftStart)} cy={yOf(v)} r={4.2} fill={ORANGE} stroke={WHITE} strokeWidth={1.4} />
      ))}

      {/* Single focal annotation: thin leader line to plain text */}
      <polyline
        points={`${flagX - 4},${flagY - 8} ${flagX - 24},${flagY - 46} ${flagX - 44},${flagY - 46}`}
        fill="none"
        stroke={ORANGE}
        strokeWidth={1.25}
      />
      <text x={flagX - 50} y={flagY - 42} textAnchor="end" fontFamily={SANS} fontSize={12.5} fontWeight={600} fill={ORANGE_TEXT}>
        {cfg.flagLabel} before USL
      </text>

      {/* Axes */}
      <line x1={L} y1={T} x2={L} y2={B} stroke={INK} strokeWidth={1.25} />
      <line x1={L} y1={B} x2={R} y2={B} stroke={INK} strokeWidth={1.25} />

      {/* Y-axis numbers (Azeret Mono) */}
      <text x={L - 12} y={uslY + 4} textAnchor="end" fontFamily={MONO} fontSize={11.5} fill={INK}>
        63.0
      </text>
      <text x={L - 12} y={clY + 4} textAnchor="end" fontFamily={MONO} fontSize={11.5} fill={GREY}>
        61.0
      </text>
      <text x={L - 12} y={lslY + 4} textAnchor="end" fontFamily={MONO} fontSize={11.5} fill={GREY}>
        59.0
      </text>

      {/* X-axis lot ticks */}
      {[
        { i: 0, lbl: "L-01" },
        { i: 5, lbl: "L-06" },
        { i: 11, lbl: "L-12" },
        { i: 17, lbl: "L-18" },
      ].map((t) => (
        <text key={t.lbl} x={xOf(t.i)} y={B + 22} textAnchor="middle" fontFamily={MONO} fontSize={11.5} fill={GREY}>
          {t.lbl}
        </text>
      ))}

      {/* Subtle right-edge lot distribution */}
      <line x1={histX} y1={T} x2={histX} y2={B} stroke={RULE} strokeWidth={1} />
      <line x1={histX} y1={uslY} x2={histX + histMaxW} y2={uslY} stroke={RULE} strokeWidth={1} strokeDasharray="4 4" />
      {bins.map((b, i) => {
        const bw = (b.n / 9) * (histMaxW - 8);
        return (
          <rect
            key={i}
            x={histX + 4}
            y={yOf(b.v) - 5}
            width={bw}
            height={10}
            rx={2}
            fill={b.hot ? ORANGE : "#E2E5E9"}
            fillOpacity={b.hot ? 0.85 : 1}
          />
        );
      })}
      <text x={histX} y={B + 22} fontFamily={SANS} fontSize={12} fill={GREY}>
        {cfg.histLabel}
      </text>
    </svg>
  );
}

/**
 * 3. Planning — Editorial 4-line shift schedule (keeps FP-1 -> FP-2 sister-press move).
 *    Refined thin bars, quiet neutral peak-tariff region, one orange moved job + clean connector.
 */
function PlanningInstrument({ cfg }: { cfg: PlanningChartConfig }) {
  const L = 76;
  const R = 696;
  const T = 34;
  const B = 202;
  const W = R - L;
  const rowH = (B - T) / 4;
  const barH = 22;

  const xOf = (h: number) => L + ((h - 6) / 12) * W;
  const yOfRow = (idx: number) => T + idx * rowH + (rowH - barH) / 2;

  const peakX1 = xOf(14);
  const peakX2 = xOf(17);

  // Ghost Q-142 on FP-1 (12.6 to 15.8) -> Moved Q-142 on sister press FP-2 (10.3 to 13.5)
  const ghostX = xOf(12.6);
  const ghostW = xOf(15.8) - ghostX;
  const movedX = xOf(10.3);
  const movedW = xOf(13.5) - movedX;

  return (
    <svg
      viewBox="0 0 720 264"
      className="block h-auto w-full"
      role="img"
      aria-label="Four-line shift schedule showing a press stop on FP-1 and job Q-142 moved onto sister press FP-2 ahead of the peak power tariff window"
    >
      {/* Quiet neutral peak-tariff region (no pink wash) */}
      <rect x={peakX1} y={T} width={peakX2 - peakX1} height={B - T} rx={4} fill={SURFACE_SUBTLE} />
      <text x={(peakX1 + peakX2) / 2} y={T - 10} textAnchor="middle" fontFamily={SANS} fontSize={12} fontWeight={500} fill={GREY}>
        {cfg.peakLabel}
      </text>

      {/* Vertical time grid hairlines */}
      {[6, 8, 10, 12, 14, 16, 18].map((h) => (
        <g key={h}>
          <line x1={xOf(h)} y1={T} x2={xOf(h)} y2={B} stroke={RULE} strokeWidth={1} />
          <text x={xOf(h)} y={B + 20} textAnchor="middle" fontFamily={MONO} fontSize={11.5} fill={GREY}>
            {String(h).padStart(2, "0")}:00
          </text>
        </g>
      ))}

      {/* Row hairlines & line names */}
      {cfg.lines.map((line, i) => {
        const yMid = T + i * rowH + rowH / 2;
        return (
          <g key={line}>
            {i > 0 && <line x1={L} y1={T + i * rowH} x2={R} y2={T + i * rowH} stroke={RULE} strokeWidth={1} />}
            <text x={L - 14} y={yMid + 4} textAnchor="end" fontFamily={MONO} fontSize={12} fontWeight={500} fill={INK}>
              {line}
            </text>
          </g>
        );
      })}

      {/* Row 0 (IH-1) */}
      <rect x={xOf(6.2)} y={yOfRow(0)} width={xOf(11.1) - xOf(6.2)} height={barH} rx={3} fill="#E5E7EB" />
      <text x={xOf(6.45)} y={yOfRow(0) + 15} fontFamily={MONO} fontSize={11} fill={INK}>
        {cfg.otherJobs[0]}
      </text>
      <rect x={xOf(11.2)} y={yOfRow(0) + 4} width={xOf(11.75) - xOf(11.2)} height={barH - 8} rx={2} fill="#D1D5DB" />
      <rect x={xOf(11.85)} y={yOfRow(0)} width={xOf(15.2) - xOf(11.85)} height={barH} rx={3} fill="#E5E7EB" />
      <text x={xOf(12.1)} y={yOfRow(0) + 15} fontFamily={MONO} fontSize={11} fill={INK}>
        {cfg.otherJobs[2]}
      </text>

      {/* Row 1 (FP-1): Q-139 -> Stop -> Ghost Q-142 */}
      <rect x={xOf(6.2)} y={yOfRow(1)} width={xOf(9.4) - xOf(6.2)} height={barH} rx={3} fill="#E5E7EB" />
      <text x={xOf(6.45)} y={yOfRow(1) + 15} fontFamily={MONO} fontSize={11} fill={INK}>
        {cfg.otherJobs[1]}
      </text>
      <rect x={xOf(9.6)} y={yOfRow(1)} width={xOf(11.3) - xOf(9.6)} height={barH} rx={3} fill={INK} />
      <text x={xOf(10.45)} y={yOfRow(1) + 15} textAnchor="middle" fontFamily={SANS} fontSize={11.5} fontWeight={500} fill={WHITE}>
        {cfg.stopLabel}
      </text>
      <rect
        x={ghostX}
        y={yOfRow(1)}
        width={ghostW}
        height={barH}
        rx={3}
        fill={WHITE}
        stroke="#B8BDC5"
        strokeWidth={1.15}
      />
      <text x={ghostX + ghostW / 2} y={yOfRow(1) + 15} textAnchor="middle" fontFamily={MONO} fontSize={11} fill={GREY_LIGHT}>
        {cfg.movedJob}
      </text>

      {/* Row 2 (FP-2): Q-141 -> Moved Q-142 (THE ONLY ORANGE ELEMENT) */}
      <rect x={xOf(6.2)} y={yOfRow(2)} width={xOf(9.7) - xOf(6.2)} height={barH} rx={3} fill="#E5E7EB" />
      <text x={xOf(6.45)} y={yOfRow(2) + 15} fontFamily={MONO} fontSize={11} fill={INK}>
        {cfg.otherJobs[3]}
      </text>
      <rect x={xOf(9.8)} y={yOfRow(2) + 4} width={xOf(10.2) - xOf(9.8)} height={barH - 8} rx={2} fill="#D1D5DB" />

      {/* Solid fine curved connector from original FP-1 slot to moved FP-2 slot */}
      <path
        d={`M ${ghostX + 18} ${yOfRow(1) + barH} C ${ghostX + 18} ${yOfRow(2) - 4}, ${movedX + movedW - 18} ${yOfRow(1) + barH + 6}, ${movedX + movedW - 18} ${yOfRow(2)}`}
        fill="none"
        stroke={ORANGE}
        strokeWidth={1.4}
      />
      <rect x={movedX} y={yOfRow(2)} width={movedW} height={barH} rx={3} fill={ORANGE} />
      <text x={movedX + movedW / 2} y={yOfRow(2) + 15} textAnchor="middle" fontFamily={MONO} fontSize={11.5} fontWeight={600} fill={WHITE}>
        {cfg.movedJob}
      </text>

      {/* Row 3 (CNC-4) */}
      <rect x={xOf(6.8)} y={yOfRow(3)} width={xOf(11.4) - xOf(6.8)} height={barH} rx={3} fill="#E5E7EB" />
      <text x={xOf(7.05)} y={yOfRow(3) + 15} fontFamily={MONO} fontSize={11} fill={INK}>
        {cfg.otherJobs[4]}
      </text>

      {/* Single focal annotation: thin leader line to plain text */}
      <polyline
        points={`${movedX + movedW - 18},${yOfRow(2) + barH + 2} ${movedX + movedW - 18},${B + 42} ${movedX + movedW + 2},${B + 42}`}
        fill="none"
        stroke={ORANGE}
        strokeWidth={1.25}
      />
      <text
        x={movedX + movedW + 8}
        y={B + 46}
        fontFamily={SANS}
        fontSize={12.5}
        fontWeight={600}
        fill={ORANGE_TEXT}
      >
        Moved to {cfg.lines[2]}, ahead of peak
      </text>

      {/* Axes */}
      <line x1={L} y1={T} x2={L} y2={B} stroke={INK} strokeWidth={1.25} />
      <line x1={L} y1={B} x2={R} y2={B} stroke={INK} strokeWidth={1.25} />
    </svg>
  );
}

/**
 * 4. Maintenance — Editorial wear trend + delicate multi-line forecast fan (no pink cone).
 *    Hairline dashed watch limit, clean ink history, thin forecast trajectories, and
 *    one orange planned-window mark on the time axis.
 */
function MaintenanceInstrument({ cfg }: { cfg: MaintenanceChartConfig }) {
  const L = 76;
  const R = 696;
  const T = 30;
  const B = 212;
  const W = R - L;
  const H = B - T;

  const minV = 425;
  const maxV = 555;
  const yOf = (v: number) => B - ((v - minV) / (maxV - minV)) * H;
  const xOf = (d: number) => L + ((d + 14) / 20) * W; // -14 to +6

  const hist: Array<[number, number]> = [
    [-14, 444], [-12, 447], [-10, 449], [-8, 454], [-6, 461],
    [-4, 470], [-2, 482], [0, 497],
  ];
  const histPts = hist.map(([d, v]) => `${xOf(d)},${yOf(v)}`).join(" ");

  const limitY = yOf(525);
  const nowX = xOf(0);
  const nowY = yOf(497);
  const endX = xOf(6);

  // Subtle multi-line forecast fan (neutral ink + thin upper/lower bounds, zero pink fill)
  const fanMidY = yOf(539);
  const fanHiY = yOf(551);
  const fanLoY = yOf(526);

  // Planned maintenance window on time axis before watch limit breach (D+1.8 to D+2.6)
  const winX1 = xOf(1.7);
  const winX2 = xOf(2.5);
  const winMidX = (winX1 + winX2) / 2;

  return (
    <svg
      viewBox="0 0 720 264"
      className="block h-auto w-full"
      role="img"
      aria-label="Press tonnage wear trend with forecast fan approaching the 525 tonne watch limit and a planned maintenance window staged ahead of breach"
    >
      {/* Subtle horizontal grid hairlines */}
      {[430, 490, 550].map((v) => (
        <line key={v} x1={L} y1={yOf(v)} x2={R} y2={yOf(v)} stroke={RULE} strokeWidth={1} />
      ))}

      {/* Subtle neutral forecast envelope */}
      <polygon
        points={`${nowX},${nowY} ${endX},${fanHiY} ${endX},${fanLoY}`}
        fill={SURFACE_SUBTLE}
        fillOpacity={0.85}
      />

      {/* Watch limit — dashed strictly for limit */}
      <line x1={L} y1={limitY} x2={R} y2={limitY} stroke={INK} strokeWidth={1.15} strokeDasharray="4 4" />
      <text x={L + 10} y={limitY - 8} fontFamily={SANS} fontSize={12} fontWeight={500} fill={INK}>
        {cfg.limitLabel}
      </text>

      {/* Today vertical hairline */}
      <line x1={nowX} y1={T} x2={nowX} y2={B} stroke={CONTOUR} strokeWidth={1} />
      <text x={nowX - 8} y={T + 10} textAnchor="end" fontFamily={SANS} fontSize={11.5} fill={GREY}>
        Today
      </text>

      {/* Multi-line forecast fan trajectories */}
      <line x1={nowX} y1={nowY} x2={endX} y2={fanHiY} stroke="#B8BDC5" strokeWidth={1} />
      <line x1={nowX} y1={nowY} x2={endX} y2={fanLoY} stroke="#B8BDC5" strokeWidth={1} />
      <line x1={nowX} y1={nowY} x2={endX} y2={fanMidY} stroke={INK} strokeWidth={1.5} />
      <text x={endX - 4} y={fanHiY - 6} textAnchor="end" fontFamily={SANS} fontSize={11.5} fill={GREY}>
        Forecast
      </text>

      {/* Historical recorded curve */}
      <polyline fill="none" stroke={INK} strokeWidth={2} strokeLinejoin="round" points={histPts} />
      <circle cx={nowX} cy={nowY} r={4} fill={INK} />

      {/* Planned maintenance window — THE ONLY ORANGE ELEMENT */}
      <rect x={winX1} y={T} width={winX2 - winX1} height={B - T} fill={ORANGE} fillOpacity={0.1} />
      <rect x={winX1} y={B - 4} width={winX2 - winX1} height={5} rx={1.5} fill={ORANGE} />
      <line x1={winMidX} y1={B + 1} x2={winMidX} y2={B + 40} stroke={ORANGE} strokeWidth={1.25} />
      <line x1={winMidX} y1={B + 40} x2={winMidX - 20} y2={B + 40} stroke={ORANGE} strokeWidth={1.25} />
      <text x={winMidX - 26} y={B + 44} textAnchor="end" fontFamily={SANS} fontSize={12.5} fontWeight={600} fill={ORANGE_TEXT}>
        {cfg.windowLabel}, {cfg.windowSub}
      </text>

      {/* Axes */}
      <line x1={L} y1={T} x2={L} y2={B} stroke={INK} strokeWidth={1.25} />
      <line x1={L} y1={B} x2={R} y2={B} stroke={INK} strokeWidth={1.25} />

      {/* Y ticks */}
      {[
        { v: 550, lbl: cfg.yTicks[0] },
        { v: 490, lbl: cfg.yTicks[1] },
        { v: 430, lbl: cfg.yTicks[2] },
      ].map((t) => (
        <text key={t.lbl} x={L - 12} y={yOf(t.v) + 4} textAnchor="end" fontFamily={MONO} fontSize={11.5} fill={GREY}>
          {t.lbl}
        </text>
      ))}
      <text
        x={22}
        y={T + H / 2}
        textAnchor="middle"
        transform={`rotate(-90 22 ${T + H / 2})`}
        fontFamily={SANS}
        fontSize={12}
        fill={GREY}
      >
        Press tonnage ({cfg.unit})
      </text>

      {/* X ticks */}
      {[
        { d: -14, lbl: "D-14" },
        { d: -7, lbl: "D-7" },
        { d: 0, lbl: "Today" },
        { d: 3, lbl: "D+3" },
        { d: 6, lbl: "D+6" },
      ].map((t) => (
        <text key={t.lbl} x={xOf(t.d)} y={B + 20} textAnchor="middle" fontFamily={MONO} fontSize={11.5} fill={GREY}>
          {t.lbl}
        </text>
      ))}
    </svg>
  );
}

export function AgentMiniChart({
  agentId,
  chartConfig,
}: {
  agentId: IndustryAgentCell["id"];
  chartConfig?: AgentChartConfig;
}) {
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
