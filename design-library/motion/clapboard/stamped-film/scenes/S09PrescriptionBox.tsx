/**
 * S09 hero — Deck Slide 5 billet heater prescription, built live on coral (16.7 s / 500f).
 */
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { BlankCardShell } from "../components/BlankCardShell";
import { Cursor } from "../components/Cursor";
import { LimitBar } from "../components/LimitBar";
import { ReactiveMargins } from "../components/ReactiveMargins";
import { WordReveal } from "../components/WordReveal";
import { easeInOut, expoOut, fadeUp, progress, sec, staggerStart } from "../motion";
import { colours, fonts } from "../tokens";

const CARD_W = 1600;
const CARD_H = 960;
const INSET = 36;
const CONTENT_W = CARD_W - INSET * 2;

const SZ = {
  title: 40,
  body: 24,
  metric: 30,
  mono: 18,
  monoBtn: 20,
  trust: 28,
} as const;

const C = {
  topLabel: "PRESS LINE 1 · BILLET HEATER",
  pill: "Needs a decision",
  headline: "Billet heater, press line 1",
  diagnosis: "Billets are leaving 25 °C hot, so this shift is heading for overheating scrap.",
  prescribed: "PRESCRIBED CHANGE",
  power: "Induction power 410 to 395 kW",
  scrap: "Scrap 2.8% to 1.3%",
  energy: "Energy per good part 6% lower",
  estimate: "Estimated on this line's own physics model.",
  approve: "Approve 395 kW",
  simulate: "Simulate first",
  stop: "Stop",
  approved: "Approved · Running inside limits",
  active: "✓ 395 kW active",
  maintenance: "MAINTENANCE FLAG · Furnace 2 gas per kilo up 8% · Check burner before failure",
  trust: "The AI proposes. Your plant's own physics decides. Your team approves.",
} as const;

/** Local frames — approve click global f1607 (S09 from 1167 + T.click 440). */
/**
 * Polish: rows build on the beat grid (S09 starts on downbeat f1250; locals 16, 33, 50 … are beats),
 * gaps between builds are 0.5 s, the click lands on downbeat local 267, then the card pulls back to
 * make room for the trust line inside the safe area.
 */
const T = {
  /** Critique pass: idle gaps cut to about half a beat to a beat; click (f1366) and approval stay. */
  shell: 0,
  topBar: 8,
  headline: 17,
  diagnosis: 33,
  prescribed: 50,
  limit: 67,
  metrics: 100,
  estimate: 116,
  chips: 125,
  workflow: 133,
  footer: 150,
  cursorIn: 158,
  click: 183,
  approved: 184,
  maint: 200,
  pullBack: 200,
  trust: 217,
} as const;

/** Card scale after the pull-back: bottom edge + trust line stay inside the 96px safe area. */
const PULLBACK_SCALE = 0.85;
const SAFE_TOP = 96;

const mono: React.CSSProperties = {
  fontFamily: fonts.mono,
  fontSize: SZ.mono,
  letterSpacing: "0.06em",
  textTransform: "uppercase",
  color: colours.muted,
};

export const S09PrescriptionBox: React.FC = () => {
  const frame = useCurrentFrame();
  const approved = frame >= T.approved;
  const cardTop = (1080 - CARD_H) / 2;
  const cardLeft = (1920 - CARD_W) / 2;
  // Camera follows the build: drifts up as rows land lower on the card, then pulls back after approval.
  const follow = interpolate(frame, [0, T.metrics, T.footer, T.click], [18, 6, -6, -10], {
    easing: easeInOut, extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });
  const pb = progress(frame, T.pullBack, 26, expoOut);
  const scale = 1 + (PULLBACK_SCALE - 1) * pb;
  const settledTop = SAFE_TOP; // top edge of the card after the pull-back
  const ty = follow * (1 - pb) + (settledTop - cardTop) * pb;
  const settledBottom = settledTop + CARD_H * PULLBACK_SCALE;

  return (
    <AbsoluteFill style={{ background: colours.coral }}>
      <ReactiveMargins inset={140} pulseFrame={T.click} corners />
      <div style={{ position: "absolute", inset: 0, transform: `translateY(${ty}px) scale(${scale})`, transformOrigin: `960px ${cardTop}px` }}>
      <BlankCardShell width={CARD_W} height={CARD_H} ground="coral" settleStart={T.shell}>
        <div
          style={{
            position: "relative",
            minHeight: CARD_H - 8,
            padding: `${INSET}px ${INSET}px ${INSET + 12}px`,
            fontFamily: fonts.body,
            color: colours.ink,
            boxSizing: "border-box",
            overflow: "hidden",
          }}
        >
          <TopBar frame={frame} approved={approved} />
          <div style={{ marginTop: 16 }}>
            <WordReveal
              text={C.headline}
              start={T.headline}
              style={{ fontFamily: fonts.display, fontSize: SZ.title, fontWeight: 600, letterSpacing: "-0.02em", color: colours.ink }}
            />
            <WordReveal
              text={C.diagnosis}
              start={T.diagnosis}
              style={{ display: "block", marginTop: 12, fontSize: SZ.body, lineHeight: 1.45, color: colours.ink2 }}
            />
          </div>
          <div style={{ marginTop: 22, opacity: progress(frame, T.prescribed, sec(0.25)) }}>
            <div style={mono}>{C.prescribed}</div>
            <div style={{ fontSize: SZ.metric, fontWeight: 500, marginTop: 8 }}>{C.power}</div>
          </div>
          <div style={{ marginTop: 20, opacity: progress(frame, T.limit, sec(0.3)) }}>
            <LimitBar width={CONTENT_W} drawStart={T.limit} needleStart={T.limit} drawDurationS={0.9} nowLabel="410 kW" proposedLabel="395 kW" />
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 24, marginTop: 24 }}>
            <div style={{ opacity: progress(frame, T.metrics, sec(0.3)) }}>
              <MetricCell label="Scrap" value={C.scrap} />
            </div>
            <div style={{ opacity: progress(frame, T.metrics + 10, sec(0.3)) }}>
              <MetricCell label="Energy" value={C.energy} />
            </div>
          </div>
          <div style={{ fontSize: SZ.body, color: colours.muted, marginTop: 12, opacity: progress(frame, T.estimate, sec(0.3)) }}>{C.estimate}</div>
          <ChipRows frame={frame} />
          <WorkflowTrack frame={frame} approved={approved} />
          <ActionFooter frame={frame} approved={approved} />
          {approved ? <MaintenanceFlag frame={frame} /> : null}
        </div>
      </BlankCardShell>
      <Cursor
        keyframes={[
          { at: T.cursorIn, x: 1300, y: 780 },
          { at: T.click - 8, x: cardLeft + 520, y: cardTop + 720 },
          { at: T.click, x: cardLeft + 420, y: cardTop + 735 },
        ]}
        clickFrame={T.click}
        hideAfter={T.click + 20}
      />
      </div>
      {frame >= T.trust && (
        <div
          style={{
            position: "absolute",
            left: 140,
            right: 140,
            top: settledBottom + 22,
            textAlign: "center",
            fontFamily: fonts.display,
            fontSize: SZ.trust,
            fontWeight: 500,
            letterSpacing: "-0.015em",
            lineHeight: 1.25,
            color: colours.ink,
            ...fadeUp(frame, T.trust, sec(0.4)),
          }}
        >
          {C.trust}
        </div>
      )}
    </AbsoluteFill>
  );
};

const MetricCell: React.FC<{ label: string; value: string }> = ({ label, value }) => (
  <div style={{ border: `1px solid ${colours.border}`, borderRadius: 6, padding: 16 }}>
    <div style={mono}>{label}</div>
    <div style={{ fontSize: SZ.metric, fontWeight: 500, marginTop: 6 }}>{value}</div>
  </div>
);

const TopBar: React.FC<{ frame: number; approved: boolean }> = ({ frame, approved }) => (
  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 16, opacity: progress(frame, T.topBar, 12) }}>
    <span style={{ ...mono, flexShrink: 0 }}>{C.topLabel}</span>
    {approved ? (
      <span
        style={{
          ...mono,
          fontSize: SZ.monoBtn,
          padding: "10px 14px",
          borderRadius: 999,
          background: colours.success,
          color: colours.surface,
          border: `1px solid ${colours.success}`,
          flexShrink: 1,
          maxWidth: "52%",
          textAlign: "center",
        }}
      >
        {C.approved}
      </span>
    ) : (
      <span
        style={{
          ...mono,
          fontSize: SZ.monoBtn,
          padding: "10px 14px",
          borderRadius: 999,
          background: colours.coral100,
          color: colours.ink,
          border: `1px solid ${colours.coral700}`,
          flexShrink: 0,
        }}
      >
        {C.pill}
      </span>
    )}
  </div>
);

const ChipRows: React.FC<{ frame: number }> = ({ frame }) => {
  const rows = [
    { k: "Driven by", v: "Billet exit temp · Induction power · Overheating trend" },
    { k: "Evidence", v: "Furnace logs · Lab sheets" },
  ] as const;
  return (
    <div style={{ marginTop: 18, display: "flex", flexDirection: "column", gap: 8 }}>
      {rows.map((row, i) => (
        <div key={row.k} style={{ display: "flex", gap: 14, alignItems: "baseline", opacity: progress(frame, staggerStart(i, T.chips, 70), sec(0.25)) }}>
          <span style={{ ...mono, width: 140, flexShrink: 0 }}>{row.k}</span>
          <span style={{ fontFamily: fonts.body, fontSize: SZ.body, color: colours.ink }}>{row.v}</span>
        </div>
      ))}
    </div>
  );
};

const WORKFLOW = ["Find", "Simulate", "Approve", "Run", "Verify"] as const;

/** Single track that fills to the active step; after approval the fill sits on Run. */
const WorkflowTrack: React.FC<{ frame: number; approved: boolean }> = ({ frame, approved }) => {
  const active = approved ? 3 : frame >= T.footer ? 2 : 1;
  const fill = (active + 1) / WORKFLOW.length;
  return (
    <div style={{ marginTop: 18, opacity: progress(frame, T.workflow, sec(0.25)) }}>
      <div style={{ position: "relative", height: 6, borderRadius: 999, background: colours.border, overflow: "hidden" }}>
        <div
          style={{
            position: "absolute",
            left: 0,
            top: 0,
            bottom: 0,
            width: `${fill * 100}%`,
            background: colours.coral,
            borderRadius: 999,
          }}
        />
      </div>
      <div style={{ display: "flex", justifyContent: "space-between", marginTop: 10 }}>
        {WORKFLOW.map((name, i) => (
          <span
            key={name}
            style={{
              flex: 1,
              textAlign: "center",
              fontFamily: fonts.body,
              fontSize: 16,
              fontWeight: i <= active ? 600 : 500,
              color: i <= active ? colours.ink : colours.muted,
            }}
          >
            {name}
          </span>
        ))}
      </div>
    </div>
  );
};

const MaintenanceFlag: React.FC<{ frame: number }> = ({ frame }) => (
  <div
    style={{
      marginTop: 18,
      marginBottom: 4,
      padding: "16px 18px",
      borderRadius: 6,
      border: `1.5px solid ${colours.warning}`,
      background: "rgba(217,119,6,0.08)",
      display: "flex",
      flexDirection: "column",
      gap: 6,
      ...fadeUp(frame, T.maint, sec(0.25)),
    }}
  >
    <span style={{ ...mono, color: colours.warning }}>Maintenance flag</span>
    <span style={{ fontFamily: fonts.body, fontSize: SZ.body, color: colours.ink, fontWeight: 500 }}>
      Furnace 2 gas per kilo up 8% · Check burner before failure
    </span>
  </div>
);

const ActionFooter: React.FC<{ frame: number; approved: boolean }> = ({ frame, approved }) => {
  const up = progress(frame, T.footer, sec(0.3));
  const pressed = frame >= T.click && frame < T.approved;
  return (
    <div style={{ marginTop: 18, display: "flex", alignItems: "center", gap: 20, opacity: up }}>
      {approved ? (
        <span
          style={{
            fontFamily: fonts.display,
            fontSize: SZ.body,
            fontWeight: 600,
            padding: "16px 26px",
            borderRadius: 6,
            border: `1.5px solid ${colours.success}`,
            background: colours.canvas,
            color: colours.ink,
          }}
        >
          {C.active}
        </span>
      ) : (
        <button
          type="button"
          style={{
            fontFamily: fonts.display,
            fontSize: SZ.body,
            fontWeight: 600,
            padding: "16px 26px",
            border: "none",
            borderRadius: 6,
            background: pressed ? colours.coral700 : colours.coral,
            color: colours.ink,
            transform: pressed ? "scale(0.96)" : "scale(1)",
            boxShadow: pressed ? "inset 0 2px 6px rgba(0,0,0,.2)" : "none",
          }}
        >
          {C.approve}
        </button>
      )}
      {!approved ? <span style={{ fontSize: SZ.body, color: colours.muted }}>{C.simulate}</span> : null}
      <span style={{ marginLeft: "auto", fontFamily: fonts.mono, fontSize: SZ.mono, padding: "12px 16px", border: `1px solid ${colours.borderStrong}` }}>{C.stop}</span>
    </div>
  );
};