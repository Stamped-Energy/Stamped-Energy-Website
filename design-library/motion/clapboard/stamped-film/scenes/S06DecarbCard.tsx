import { useCurrentFrame } from "remotion";
import { BlankCardShell } from "../components/BlankCardShell";
import { drawLinear, expoOut, progress } from "../motion";
import { colours, fonts, type } from "../tokens";

/**
 * Forge decarb card under the S06 kicker.
 * Three columns fill the height above a prominent calibration strip.
 */
const ROWS = [
  { lot: "3305", temp: "1072", decarb: "0.70", bold: false },
  { lot: "3306", temp: "1076", decarb: "0.74", bold: false },
  { lot: "3307", temp: "1080", decarb: "pending", bold: true },
] as const;

const FEEDS = ["PLC 1 Hz", "Induction kW", "Soak t", "Lab CSV", "Registers"] as const;

const LINES_FOOTER = [
  { name: "Press line 1 · Forging", model: "Fick diffusion + thermal", sigma: "σ 0.018 mm" },
  { name: "Heat treat 2 · Quench", model: "Newton cooling + hardness", sigma: "σ 0.6 HRC" },
  { name: "Moulding cell 4 · Polymer", model: "PVT shrinkage + shear", sigma: "σ 0.012 mm" },
] as const;

const LAB = [0.625, 0.648, 0.662, 0.708, 0.7, 0.74, 0.758];
const PRED = [0.632, 0.652, 0.674, 0.696, 0.718, 0.748, 0.78];
const BAND = 0.02;

const T = {
  head: 10,
  cols: 16,
  rows: [24, 42, 58] as const,
  feeds: 70,
  arrow: 64,
  formula: 66,
  arrhenius: 78,
  residual: 90,
  limit: 86,
  chartHead: 94,
  limitLine: 100,
  lab: 104,
  pred: 114,
  callout: 128,
  legend: 120,
  footer: 108,
} as const;

const enter = (frame: number, start: number, dur = 10): React.CSSProperties => {
  const p = progress(frame, start, dur, expoOut);
  return { opacity: p, transform: `translateY(${(1 - p) * 10}px)` };
};

const mono: React.CSSProperties = {
  fontFamily: fonts.mono,
  fontSize: 14,
  letterSpacing: type.mono.tracking,
  textTransform: "uppercase",
  color: colours.muted,
  margin: 0,
};

export const S06DecarbCard: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <BlankCardShell width={1720} height={740} embedded settleStart={0}>
      <div
        style={{
          width: "100%",
          height: "100%",
          padding: "20px 28px 16px",
          boxSizing: "border-box",
          display: "flex",
          flexDirection: "column",
          gap: 14,
        }}
      >
        <div style={{ flex: 1, display: "grid", gridTemplateColumns: "400px 1fr 680px", gap: 20, minHeight: 0 }}>
          <Records frame={f} />
          <Physics frame={f} />
          <Chart frame={f} />
        </div>
        <Footer frame={f} />
      </div>
    </BlankCardShell>
  );
};

const Records: React.FC<{ frame: number }> = ({ frame }) => (
  <div style={{ display: "flex", flexDirection: "column", minHeight: 0 }}>
    <p style={{ ...mono, ...enter(frame, T.head) }}>Plant records · Forge line</p>
    <div
      style={{
        ...enter(frame, T.cols),
        display: "grid",
        gridTemplateColumns: "100px 110px 1fr",
        marginTop: 14,
        paddingBottom: 8,
        borderBottom: `1px solid ${colours.border}`,
        ...mono,
        fontSize: 12,
      }}
    >
      <span>Lot</span>
      <span>Billet °C</span>
      <span>Decarb mm</span>
    </div>
    {ROWS.map((row, i) => (
      <div
        key={row.lot}
        style={{
          ...enter(frame, T.rows[i]),
          display: "grid",
          gridTemplateColumns: "100px 110px 1fr",
          alignItems: "center",
          minHeight: 64,
          borderBottom: `1px solid ${colours.border}`,
          fontFamily: fonts.display,
          fontSize: 28,
          fontWeight: row.bold ? 600 : 500,
          letterSpacing: "-0.02em",
          color: colours.ink,
          background: row.bold ? colours.coral100 : "transparent",
          margin: row.bold ? "0 -8px" : 0,
          padding: row.bold ? "0 8px" : 0,
          borderRadius: row.bold ? 4 : 0,
        }}
      >
        <span>{row.lot}</span>
        <span style={{ fontVariantNumeric: "tabular-nums" }}>{row.temp}</span>
        <span style={{ fontVariantNumeric: "tabular-nums" }}>{row.decarb}</span>
      </div>
    ))}
    <div style={{ ...enter(frame, T.feeds), display: "flex", flexWrap: "wrap", gap: 8, marginTop: "auto", paddingTop: 12 }}>
      {FEEDS.map((label) => (
        <span
          key={label}
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 6,
            padding: "7px 11px",
            borderRadius: 999,
            border: `1px solid ${colours.border}`,
            fontFamily: fonts.body,
            fontSize: 15,
            color: colours.ink2,
          }}
        >
          <i style={{ width: 7, height: 7, borderRadius: "50%", background: colours.success, display: "inline-block" }} />
          {label}
        </span>
      ))}
    </div>
  </div>
);

const Physics: React.FC<{ frame: number }> = ({ frame }) => (
  <div style={{ display: "flex", flexDirection: "column", minHeight: 0 }}>
    <p style={{ ...mono, ...enter(frame, T.formula - 6) }}>Hybrid physics + data</p>
    <div style={{ display: "flex", alignItems: "stretch", gap: 10, marginTop: 14, flex: 1 }}>
      <Arrow frame={frame} start={T.arrow} />
      <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 12 }}>
        <Box frame={frame} start={T.formula} kicker="Decarb diffusion" body="d = k · √(D(T) · t)" />
        <Box frame={frame} start={T.arrhenius} kicker="Arrhenius" body={"D(T) = D₀ · exp(-Q / R·T)"} />
        <Box frame={frame} start={T.residual} kicker="Thermal + residual" body="ŷ = f_phys(x; θ) + δ_data(x)" note="Calibrated on 1,420 shift runs · RMSE 0.018 mm" />
        <Box frame={frame} start={T.limit} kicker="Plant limit" body="Decarb ≤ 0.80 mm" />
      </div>
    </div>
  </div>
);

const Box: React.FC<{ frame: number; start: number; kicker: string; body: string; note?: string }> = ({
  frame,
  start,
  kicker,
  body,
  note,
}) => (
  <div
    style={{
      ...enter(frame, start, 12),
      padding: "14px 16px",
      borderRadius: 6,
      border: `1px solid ${colours.border}`,
      background: colours.surface,
      flex: 1,
    }}
  >
    <p style={{ ...mono, fontSize: 12, marginBottom: 8 }}>{kicker}</p>
    <p style={{ margin: 0, fontFamily: fonts.display, fontSize: 22, fontWeight: 500, letterSpacing: "-0.02em", color: colours.ink }}>
      {body}
    </p>
    {note ? (
      <p style={{ margin: "8px 0 0", fontFamily: fonts.body, fontSize: 14, color: colours.ink2 }}>{note}</p>
    ) : null}
  </div>
);

const Arrow: React.FC<{ frame: number; start: number }> = ({ frame, start }) => {
  const p = progress(frame, start, 12, drawLinear);
  return (
    <svg width={28} height={16} style={{ flexShrink: 0, marginTop: 36, opacity: p > 0 ? 1 : 0 }}>
      <circle cx={5} cy={8} r={4} fill={colours.coral} />
      <line x1={10} y1={8} x2={10 + 12 * p} y2={8} stroke={colours.ink} strokeWidth={1.5} />
      <polygon points="26,8 20,4 20,12" fill={colours.ink} opacity={p > 0.85 ? 1 : 0} />
    </svg>
  );
};

const PLOT_L = 44;
const PLOT_B = 32;
const yOf = (v: number, h: number) => 16 + ((0.82 - v) / 0.24) * (h - 16 - PLOT_B);
const xOf = (i: number, w: number) => PLOT_L + (i / 6) * (w - PLOT_L - 20);

const linePath = (values: number[], w: number, h: number) =>
  values.map((v, i) => `${i === 0 ? "M" : "L"}${xOf(i, w).toFixed(1)},${yOf(v, h).toFixed(1)}`).join(" ");

const bandPath = (values: number[], w: number, h: number) => {
  const up = values.map((v, i) => `${i === 0 ? "M" : "L"}${xOf(i, w).toFixed(1)},${yOf(v + BAND, h).toFixed(1)}`).join(" ");
  const down = [...values]
    .reverse()
    .map((v, i) => {
      const idx = values.length - 1 - i;
      return `L${xOf(idx, w).toFixed(1)},${yOf(v - BAND, h).toFixed(1)}`;
    })
    .join(" ");
  return `${up} ${down} Z`;
};

const Chart: React.FC<{ frame: number }> = ({ frame }) => {
  const w = 670;
  const h = 335;
  const lab = linePath(LAB, w, h);
  const pred = linePath(PRED, w, h);
  const band = bandPath(PRED, w, h);
  const labP = progress(frame, T.lab, 22, drawLinear);
  const predP = progress(frame, T.pred, 22, drawLinear);
  const limitP = progress(frame, T.limitLine, 14, drawLinear);
  const axis = progress(frame, T.chartHead, 8);
  const len = 720;
  const endX = xOf(6, w);
  const endY = yOf(0.78, h);
  const limitY = yOf(0.8, h);
  return (
    <div style={{ width: w, display: "flex", flexDirection: "column", minHeight: 0 }}>
      <p style={{ ...mono, ...enter(frame, T.chartHead) }}>Model · Press line 1</p>
      <p style={{ ...enter(frame, T.chartHead + 4), margin: "8px 0 6px", fontFamily: fonts.display, fontSize: 24, fontWeight: 500, letterSpacing: "-0.02em", color: colours.ink }}>
        Decarb depth by lot, mm
      </p>
      <svg width={w} height={h} style={{ display: "block", overflow: "visible", flex: 1 }}>
        {[0.8, 0.7, 0.6].map((v) => (
          <text key={v} x={0} y={yOf(v, h) + 5} fill={colours.muted} fontFamily={fonts.body} fontSize={15} opacity={axis}>
            {v.toFixed(1)}
          </text>
        ))}
        <path d={band} fill={colours.coral} opacity={0.22 * predP} />
        <line x1={PLOT_L} y1={limitY} x2={PLOT_L + (w - PLOT_L - 20) * limitP} y2={limitY} stroke={colours.ink} strokeWidth={2.5} strokeDasharray="7 6" opacity={0.6} />
        <text x={w - 8} y={limitY - 10} textAnchor="end" fill={colours.ink} fontFamily={fonts.mono} fontSize={15} letterSpacing="0.08em" opacity={limitP}>
          0.80 LIMIT
        </text>
        <path d={lab} fill="none" stroke={colours.ink} strokeWidth={3.5} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={len} strokeDashoffset={len * (1 - labP)} />
        <path d={pred} fill="none" stroke={colours.coral} strokeWidth={3.5} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={len} strokeDashoffset={len * (1 - predP)} />
        <circle cx={endX} cy={endY} r={8} fill={colours.coral} opacity={predP > 0.92 ? 1 : 0} />
        <text x={endX - 14} y={Math.min(endY + 34, h - 28)} textAnchor="end" fill={colours.ink} fontFamily={fonts.display} fontSize={20} fontWeight={600} opacity={progress(frame, T.callout, 10)}>
          3307 · 0.78 ± 0.02 mm
        </text>
        {["3301", "3304", "3307"].map((lot, i) => (
          <text key={lot} x={xOf(i * 3, w)} y={h - 4} textAnchor="middle" fill={colours.muted} fontFamily={fonts.body} fontSize={15} opacity={axis}>
            {lot}
          </text>
        ))}
      </svg>
      <div style={{ ...enter(frame, T.legend), display: "flex", gap: 18, marginTop: 4, fontFamily: fonts.body, fontSize: 15, color: colours.ink2 }}>
        <span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
          <i style={{ width: 20, height: 3, background: colours.ink, display: "inline-block" }} />
          Lab result
        </span>
        <span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
          <i style={{ width: 20, height: 3, background: colours.coral, display: "inline-block" }} />
          Predicted
        </span>
      </div>
    </div>
  );
};

const Footer: React.FC<{ frame: number }> = ({ frame }) => (
  <div
    style={{
      ...enter(frame, T.footer, 14),
      paddingTop: 14,
      borderTop: `1px solid ${colours.border}`,
      display: "grid",
      gridTemplateColumns: "repeat(3, 1fr) auto",
      gap: 12,
      alignItems: "stretch",
      flexShrink: 0,
    }}
  >
    {LINES_FOOTER.map((line, i) => (
      <div
        key={line.name}
        style={{
          ...enter(frame, T.footer + i * 6, 10),
          padding: "14px 16px",
          borderRadius: 6,
          border: `1px solid ${colours.border}`,
          background: colours.canvas,
          minWidth: 0,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6 }}>
          <i style={{ width: 9, height: 9, borderRadius: "50%", background: colours.success, display: "inline-block", flexShrink: 0 }} />
          <span style={{ fontFamily: fonts.body, fontSize: 16, fontWeight: 600, color: colours.ink }}>{line.name}</span>
        </div>
        <p style={{ margin: 0, fontFamily: fonts.body, fontSize: 15, color: colours.ink2, lineHeight: 1.35 }}>
          {line.model}
        </p>
        <p style={{ margin: "4px 0 0", fontFamily: fonts.mono, fontSize: 13, color: colours.ink, letterSpacing: "0.04em" }}>
          {line.sigma} · Calibrated
        </p>
      </div>
    ))}
    <div
      style={{
        ...enter(frame, T.footer + 18, 10),
        padding: "14px 16px",
        borderRadius: 6,
        border: `1.5px solid ${colours.coral}`,
        background: colours.coral100,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontFamily: fonts.body,
        fontSize: 15,
        fontWeight: 600,
        color: colours.ink,
        textAlign: "center",
        maxWidth: 160,
      }}
    >
      Recalibrates every shift
    </div>
  </div>
);
