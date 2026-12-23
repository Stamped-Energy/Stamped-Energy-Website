/**
 * S13. Ask: "Which lots are at risk today?"
 * Decarb handover answer. Band is the focal visual. Report fills as it opens.
 */
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { BlankCardShell } from "../components/BlankCardShell";
import { Cursor } from "../components/Cursor";
import { FrameMascot, type MascotCue } from "../components/FrameMascot";
import { ReactiveMargins } from "../components/ReactiveMargins";
import { keyTimes } from "../components/TypedInput";
import { expoOut, fadeUp, progress, sec } from "../motion";
import { colours, fonts } from "../tokens";

const CARD_CX = 960;
const INSET = 28;
const QUESTION = "Which lots are at risk today?";

const T = {
  shell: 0,
  typeStart: 8,
  clickAsk: 82,
  think: 96,
  answer: 116,
  table: 132,
  band: 160,
  evidence: 188,
  reportCard: 205,
  openClick: 282,
  note: 300,
  metrics: 308,
  next: 318,
  footer: 330,
} as const;

const SUGGESTIONS = [
  "Which lots are at risk today?",
  "What is waiting for my decision?",
  "How is the hold temperature trial doing?",
  "Why did Tuesday's batch drift on Forge line?",
] as const;

const ROWS = [
  { lot: "3307", line: "Forge line", pred: "0.76 to 0.82 mm", lim: "0.80 mm", note: "Billets waited hot in the coil", hot: true },
  { lot: "3296", line: "Forge line", pred: "0.70 to 0.76 mm", lim: "0.80 mm", note: "Same heater stop as 3307", hot: false },
  { lot: "7713", line: "Moulding cell 4", pred: "0.14 to 0.16 mm", lim: "0.15 mm", note: "Housing, cavity 2", hot: false },
  { lot: "7719", line: "Moulding cell 4", pred: "0.12 to 0.14 mm", lim: "0.15 mm", note: "Same tool as 7713", hot: false },
] as const;

const MASCOT_SCRIPT: MascotCue[] = [
  { frame: 0, mode: "ambient" },
  { frame: T.typeStart, mode: "listening", state: "listening" },
  { frame: T.think, mode: "thinking", state: "thinking" },
  { frame: T.answer, mode: "success", state: null },
  { frame: T.answer + 40, mode: "ambient", state: "idle" },
];

const mono: React.CSSProperties = {
  fontFamily: fonts.mono,
  fontSize: 15,
  letterSpacing: "0.05em",
  textTransform: "uppercase",
  color: colours.muted,
  margin: 0,
};

export const S13AskLotsAtRisk: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const stage = frame < T.think ? 1 : frame < T.note ? 2 : 3;
  const cardW = stage === 1 ? 1280 : stage === 2 ? 1720 : 1520;
  const cardH =
    stage === 1
      ? 480
      : stage === 2
        ? interpolate(frame, [T.think, T.reportCard], [520, 860], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })
        : 620;
  const cardTop = stage === 1 ? 300 : stage === 3 ? 230 : 100;
  const cardLeft = CARD_CX - cardW / 2;
  const keys = keyTimes(QUESTION, T.typeStart, fps);
  const typed = keys.filter((k) => k <= frame).length;

  return (
    <AbsoluteFill style={{ background: colours.coral }}>
      <ReactiveMargins inset={140} pulseFrame={T.clickAsk} corners />
      <BlankCardShell width={cardW} height={cardH} top={cardTop} ground="coral" settleStart={T.shell} clip>
        <div style={{ padding: INSET, fontFamily: fonts.body, color: colours.ink, boxSizing: "border-box", height: "100%", display: "flex", flexDirection: "column" }}>
          {stage === 1 ? <Composer frame={frame} typed={typed} /> : null}
          {stage === 2 ? <AnswerStage frame={frame} /> : null}
          {stage === 3 ? <NoteStage frame={frame} /> : null}
        </div>
      </BlankCardShell>

      {frame >= T.clickAsk - 20 && frame < T.clickAsk + 12 && stage === 1 ? (
        <Cursor
          keyframes={[
            { at: T.clickAsk - 18, x: cardLeft + cardW - 140, y: cardTop + 230 },
            { at: T.clickAsk, x: cardLeft + cardW - 90, y: cardTop + 250 },
          ]}
          clickFrame={T.clickAsk}
        />
      ) : null}
      {frame >= T.openClick - 24 && frame < T.openClick + 14 && stage === 2 ? (
        <Cursor
          keyframes={[
            { at: T.openClick - 22, x: cardLeft + cardW - 220, y: cardTop + cardH - 70 },
            { at: T.openClick, x: cardLeft + cardW - 100, y: cardTop + cardH - 56 },
          ]}
          clickFrame={T.openClick}
        />
      ) : null}
    </AbsoluteFill>
  );
};

const MascotDisc: React.FC<{ size: number }> = ({ size }) => (
  <div
    style={{
      width: size + 12,
      height: size + 12,
      borderRadius: "50%",
      background: "rgba(255,255,255,0.98)",
      boxShadow: "0 4px 16px rgba(32,32,32,.12)",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      flexShrink: 0,
    }}
  >
    <FrameMascot size={size} seed={3307} arrive script={MASCOT_SCRIPT} bodyColour={colours.coral} small={size < 80} />
  </div>
);

const Composer: React.FC<{ frame: number; typed: number }> = ({ frame, typed }) => (
  <div style={{ display: "flex", flexDirection: "column", height: "100%" }}>
    <div style={{ display: "flex", alignItems: "center", gap: 16, marginBottom: 18 }}>
      <MascotDisc size={88} />
      <div>
        <div style={{ ...fadeUp(frame, 4), fontFamily: fonts.display, fontSize: 40, fontWeight: 600 }}>Ask about your plant</div>
        <div style={{ ...fadeUp(frame, 8), marginTop: 6, fontSize: 22, color: colours.ink2 }}>
          Grounded in your plant's own records. Every figure cited.
        </div>
      </div>
    </div>
    <div
      style={{
        display: "flex",
        gap: 12,
        alignItems: "center",
        border: `1.5px solid ${colours.borderStrong}`,
        borderRadius: 6,
        padding: "16px 18px",
      }}
    >
      <div style={{ flex: 1, fontSize: 28, minHeight: 36, lineHeight: 1.35 }}>
        {frame >= T.typeStart ? QUESTION.slice(0, typed) : (
          <span style={{ display: "inline-block", width: 2, height: "1.1em", background: colours.ink, opacity: 0.45 }} />
        )}
        {frame >= T.typeStart && typed < QUESTION.length ? (
          <span style={{ display: "inline-block", width: 2, height: "1.1em", background: colours.ink, marginLeft: 2, verticalAlign: "text-bottom" }} />
        ) : null}
      </div>
      <span
        style={{
          padding: "14px 24px",
          borderRadius: 6,
          background: colours.coral,
          color: colours.ink,
          fontFamily: fonts.display,
          fontSize: 24,
          fontWeight: 600,
        }}
      >
        Ask
      </span>
    </div>
    <div style={{ marginTop: 18, display: "flex", flexWrap: "wrap", gap: 10 }}>
      {SUGGESTIONS.map((s, i) => (
        <span
          key={s}
          style={{
            ...fadeUp(frame, 22 + i * 5, sec(0.25)),
            padding: "10px 14px",
            borderRadius: 999,
            border: `1.5px solid ${i === 0 ? colours.coral : colours.border}`,
            background: i === 0 ? colours.coral100 : colours.surface,
            fontSize: 18,
            color: colours.ink,
          }}
        >
          {s}
        </span>
      ))}
    </div>
  </div>
);

const AnswerStage: React.FC<{ frame: number }> = ({ frame }) => {
  const bandDraw = progress(frame, T.band, 36, expoOut);
  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100%", minHeight: 0 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 20, marginBottom: 12 }}>
        <div style={{ display: "flex", gap: 16, alignItems: "flex-start", flex: 1, minWidth: 0 }}>
          <MascotDisc size={56} />
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ ...fadeUp(frame, T.answer, sec(0.3)), fontSize: 24, fontWeight: 600, lineHeight: 1.35 }}>
              Four lots are at risk, two per line. Lot 3307 on Forge line is the one to act on first.
            </div>
            <div style={{ ...fadeUp(frame, T.answer + 8, sec(0.25)), marginTop: 8, fontSize: 18, color: colours.ink2 }}>
              Modelled band · lot 3307 decarb 0.76 to 0.82 mm · limit 0.80 mm
            </div>
          </div>
        </div>
        <span
          style={{
            ...fadeUp(frame, T.think, sec(0.25)),
            padding: "10px 16px",
            borderRadius: 14,
            background: colours.ink,
            color: colours.onDark.wordmark,
            fontSize: 17,
            whiteSpace: "nowrap",
            flexShrink: 0,
          }}
        >
          {QUESTION}
        </span>
      </div>

      <table
        style={{
          ...fadeUp(frame, T.table, sec(0.3)),
          width: "100%",
          borderCollapse: "collapse",
          fontSize: 19,
          flexShrink: 0,
        }}
      >
        <thead>
          <tr style={{ textAlign: "left", color: colours.muted, fontFamily: fonts.mono, fontSize: 14, letterSpacing: "0.05em" }}>
            <th style={{ padding: "8px 12px" }}>LOT</th>
            <th style={{ padding: "8px 12px" }}>LINE</th>
            <th style={{ padding: "8px 12px" }}>PREDICTED</th>
            <th style={{ padding: "8px 12px" }}>LIMIT</th>
            <th style={{ padding: "8px 12px" }}>NOTE</th>
          </tr>
        </thead>
        <tbody>
          {ROWS.map((r, i) => (
            <tr
              key={r.lot}
              style={{
                background: r.hot ? colours.coral100 : i % 2 ? colours.surface : "transparent",
                opacity: progress(frame, T.table + i * 5, 10, expoOut),
              }}
            >
              <td style={{ padding: "10px 12px", fontWeight: 700, fontSize: 21 }}>{r.lot}</td>
              <td style={{ padding: "10px 12px" }}>{r.line}</td>
              <td style={{ padding: "10px 12px" }}>{r.pred}</td>
              <td style={{ padding: "10px 12px" }}>{r.lim}</td>
              <td style={{ padding: "10px 12px", color: colours.ink2 }}>{r.note}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <div style={{ ...fadeUp(frame, T.band, sec(0.3)), marginTop: 18, flexShrink: 0 }}>
        <p style={{ ...mono, marginBottom: 12, fontSize: 15 }}>Lot 3307 decarb, mm</p>
        <DecarbBand draw={bandDraw} />
      </div>

      <div style={{ ...fadeUp(frame, T.evidence, sec(0.25)), marginTop: 14, display: "flex", gap: 10, flexWrap: "wrap" }}>
        <Chip>Modelled · Decarb band, lot 3307</Chip>
        <Chip>Measured · Handover log, heater H1</Chip>
      </div>

      <div
        style={{
          ...fadeUp(frame, T.reportCard, sec(0.3)),
          marginTop: "auto",
          padding: "14px 18px",
          borderRadius: 6,
          border: `1px solid ${colours.border}`,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 16,
          background: colours.surface,
        }}
      >
        <div>
          <div style={mono}>Report</div>
          <div style={{ fontSize: 22, fontWeight: 600, marginTop: 4 }}>Lots at risk today · 4 lots · Forge line and Moulding cell 4</div>
        </div>
        <span style={{ padding: "14px 26px", borderRadius: 6, background: colours.coral, color: colours.ink, fontFamily: fonts.display, fontSize: 24, fontWeight: 600 }}>
          Open
        </span>
      </div>
    </div>
  );
};

/** Wide predicted-vs-limit track. Spec 0.70–0.80, predicted 0.76–0.82 crossing 0.80. */
const DecarbBand: React.FC<{ draw: number }> = ({ draw }) => {
  const min = 0.68;
  const max = 0.86;
  const span = max - min;
  const pct = (v: number) => ((v - min) / span) * 100;
  const limX = pct(0.8);
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      {[
        { label: "Spec", from: 0.7, to: 0.8, fill: colours.borderStrong },
        { label: "Predicted", from: 0.76, to: 0.82, fill: colours.coral },
      ].map((row) => (
        <div key={row.label} style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <span style={{ width: 108, fontSize: 18, color: colours.ink2, fontWeight: 500 }}>{row.label}</span>
          <div style={{ flex: 1, height: 56, borderRadius: 6, background: colours.canvas, border: `1px solid ${colours.border}`, position: "relative" }}>
            <div
              style={{
                position: "absolute",
                left: `${pct(row.from)}%`,
                width: `${((row.to - row.from) / span) * 100 * draw}%`,
                top: 10,
                bottom: 10,
                borderRadius: 4,
                background: row.fill,
              }}
            />
            <div style={{ position: "absolute", left: `${limX}%`, top: 0, bottom: 0, width: 2, background: colours.ink, opacity: draw }} />
            <span
              style={{
                position: "absolute",
                left: `${limX}%`,
                top: -18,
                transform: "translateX(-50%)",
                fontFamily: fonts.mono,
                fontSize: 13,
                letterSpacing: "0.04em",
                color: colours.ink,
                opacity: draw,
                whiteSpace: "nowrap",
              }}
            >
              0.80
            </span>
            <span style={{ position: "absolute", left: 8, bottom: 4, fontSize: 13, color: colours.muted, fontFamily: fonts.mono }}>0.68</span>
            <span style={{ position: "absolute", right: 8, bottom: 4, fontSize: 13, color: colours.muted, fontFamily: fonts.mono }}>0.86</span>
          </div>
        </div>
      ))}
    </div>
  );
};

const Chip: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <span
    style={{
      padding: "10px 14px",
      borderRadius: 999,
      border: `1px solid ${colours.border}`,
      background: colours.surface,
      fontSize: 17,
      color: colours.ink2,
    }}
  >
    {children}
  </span>
);

const NoteStage: React.FC<{ frame: number }> = ({ frame }) => (
  <div style={{ display: "flex", flexDirection: "column", height: "100%" }}>
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16, gap: 16 }}>
      <div style={{ ...fadeUp(frame, T.note, sec(0.25)), display: "flex", gap: 16, alignItems: "center" }}>
        <MascotDisc size={52} />
        <div>
          <div style={mono}>Lot risk note · Draft</div>
          <div style={{ fontFamily: fonts.display, fontSize: 36, fontWeight: 600, marginTop: 4 }}>Lots at risk today</div>
          <div style={{ fontSize: 20, color: colours.ink2, marginTop: 4 }}>Forge line and Moulding cell 4 · Every line cited</div>
        </div>
      </div>
      <div style={{ ...fadeUp(frame, T.note + 4, sec(0.25)), display: "flex", gap: 10, alignItems: "center" }}>
        <span style={{ fontSize: 18, color: colours.ink2 }}>PDF · Word</span>
        <span style={{ padding: "10px 14px", borderRadius: 999, border: `1.5px solid ${colours.success}`, color: colours.success, fontSize: 17, fontWeight: 600 }}>
          Ready for QA sign-off
        </span>
      </div>
    </div>
    <div style={{ ...fadeUp(frame, T.note + 6, sec(0.25)), fontSize: 22, lineHeight: 1.45, maxWidth: 1240 }}>
      <span style={{ ...mono, display: "block", marginBottom: 8 }}>Summary</span>
      Lot 3307 is the handover question. Its decarb band crosses 0.80 mm because the billets sat hot in the coil.
    </div>
    <div style={{ ...fadeUp(frame, T.metrics, sec(0.3)), marginTop: 20, display: "flex", gap: 20 }}>
      <MetricCallout value="0.76 to 0.82" label="Lot 3307 predicted, mm" accent />
      <MetricCallout value="0.80" label="Limit, mm" />
    </div>
    <div style={{ ...fadeUp(frame, T.next, sec(0.25)), marginTop: 20, fontSize: 22 }}>
      <span style={{ ...mono, display: "block", marginBottom: 8 }}>Next check</span>
      Pull the 3307 coupon this shift. The lab result is still out.
    </div>
    <div style={{ ...fadeUp(frame, T.footer, sec(0.25)), marginTop: "auto", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
      <span style={{ fontSize: 17, color: colours.muted }}>Handover log · Heater H1 · Verified against the shift log</span>
      <span style={{ fontSize: 17, color: colours.success, fontWeight: 600 }}>Exported · Ready to share</span>
    </div>
  </div>
);

const MetricCallout: React.FC<{ value: string; label: string; accent?: boolean }> = ({ value, label, accent }) => (
  <div
    style={{
      padding: "16px 20px",
      borderRadius: 6,
      border: `1.5px solid ${accent ? colours.coral : colours.border}`,
      minWidth: 280,
      background: accent ? colours.coral100 : colours.surface,
    }}
  >
    <div style={{ fontFamily: fonts.display, fontSize: 36, fontWeight: 600, color: colours.ink }}>{value}</div>
    <div style={{ fontSize: 18, color: colours.ink2, marginTop: 6 }}>{label}</div>
  </div>
);
