/**
 * S11a. Whole-plant order feasibility.
 * Three pictures: overload, rearrangement, feasible outcomes.
 */
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { BlankCardShell } from "../components/BlankCardShell";
import { Cursor } from "../components/Cursor";
import { FrameMascot } from "../components/FrameMascot";
import { KickerCarry } from "../components/Kicker";
import { keyTimes } from "../components/TypedInput";
import { drawLinear, expoOut, fadeUp, progress, sec } from "../motion";
import { LINES } from "../timing";
import { colours, fonts, frame as layout, type } from "../tokens";

const CARD_W = 1700;
const CARD_H = 780;
const PROMPT = "Can we take 18,000 axle shafts for Friday dispatch alongside current orders?";
const CPS = 22;

const T = {
  prompt: 12,
  schedule: 68,
  scan: 74,
  bottleneck: 110,
  optimise: 132,
  result: 198,
  actions: 210,
  metrics: 222,
  cursorIn: 270,
  click: 296,
  sent: 297,
} as const;

const DAYS = ["Wed", "Thu", "Fri"] as const;
const LINES_SCHED = [
  { id: "press", label: "Press line 1" },
  { id: "heat", label: "Heat treat 2" },
  { id: "mould", label: "Moulding cell 4" },
] as const;

type Block = { line: number; day: number; w: number; label: string; xOff?: number };

const BASE: Block[] = [
  { line: 0, day: 0, w: 0.55, label: "#412" },
  { line: 0, day: 1, w: 0.4, label: "#418", xOff: 0.08 },
  { line: 1, day: 0, w: 0.48, label: "#412" },
  { line: 1, day: 1, w: 0.52, label: "#421" },
  { line: 2, day: 0, w: 0.42, label: "#418" },
  { line: 2, day: 1, w: 0.38, label: "#421" },
  { line: 2, day: 2, w: 0.35, label: "#412" },
];

const mono: React.CSSProperties = {
  fontFamily: fonts.mono,
  fontSize: 15,
  letterSpacing: type.mono.tracking,
  textTransform: "uppercase",
  color: colours.muted,
  margin: 0,
};

export const S11aOrderFeasibility: React.FC = () => {
  const f = useCurrentFrame();
  const sent = f >= T.sent;
  const times = keyTimes(PROMPT, T.prompt, 30, CPS);
  const typed = times.filter((t) => t <= f).length;
  const scan = progress(f, T.scan, 40, drawLinear);
  const opt = progress(f, T.optimise, 50, expoOut);
  const cardLeft = (layout.width - CARD_W) / 2;
  const cardTop = (layout.height - CARD_H) / 2;

  return (
    <AbsoluteFill style={{ background: colours.canvas, justifyContent: "center", alignItems: "center" }}>
      <KickerCarry text={LINES.find((l) => l.id === "kicker-3")!.text} until={60} />
      <BlankCardShell width={CARD_W} height={CARD_H} settleStart={0} clip>
        <div style={{ padding: "24px 28px", height: "100%", boxSizing: "border-box", display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
            <p style={mono}>Plant twin · Order feasibility</p>
            <span
              style={{
                ...fadeUp(f, T.prompt, sec(0.3)),
                padding: "6px 12px",
                borderRadius: 999,
                border: `1px solid ${colours.border}`,
                fontFamily: fonts.body,
                fontSize: 15,
                color: colours.ink2,
              }}
            >
              Reading ERP orders · MES schedule · 3 line models
            </span>
          </div>

          <div style={{ display: "flex", gap: 14, alignItems: "flex-start", marginBottom: 12 }}>
            <FrameMascot
              size={44}
              seed={18000}
              script={[
                { frame: 0, mode: "ambient" },
                { frame: T.prompt, mode: "listening", state: "listening" },
                { frame: T.schedule, mode: "thinking", state: "thinking" },
                { frame: T.result, mode: "success", state: null },
              ]}
            />
            <div
              style={{
                flex: 1,
                minHeight: 48,
                border: `1px solid ${colours.borderStrong}`,
                borderRadius: 6,
                padding: "10px 14px",
                fontFamily: fonts.body,
                fontSize: 22,
                color: colours.ink,
                lineHeight: 1.35,
              }}
            >
              {PROMPT.slice(0, typed)}
              {f >= T.prompt && typed < PROMPT.length ? (
                <span style={{ display: "inline-block", width: 2, height: "1.1em", background: colours.ink, marginLeft: 2, verticalAlign: "text-bottom" }} />
              ) : null}
            </div>
          </div>

          <Schedule
            frame={f}
            scan={scan}
            opt={opt}
            showBottleneck={f >= T.bottleneck && f < T.optimise + 18}
          />

          {f >= T.result ? <Outcome frame={f} sent={sent} /> : null}
        </div>
      </BlankCardShell>

      {f >= T.cursorIn && f < T.click + 18 ? (
        <Cursor
          keyframes={[
            { at: T.cursorIn, x: cardLeft + CARD_W - 420, y: cardTop + CARD_H - 70 },
            { at: T.click - 4, x: cardLeft + CARD_W - 210, y: cardTop + CARD_H - 48 },
          ]}
          clickFrame={T.click}
        />
      ) : null}
    </AbsoluteFill>
  );
};

/** Inner pad so blocks sit inside the day-cell outline, not on the stroke. */
const CELL_PAD = 8;
const CELL_GAP = 8;
const BLOCK_H = 54;

const LaneBlock: React.FC<{
  leftPct: number;
  widthPct: number;
  label?: string;
  fill: string;
  color?: string;
  opacity?: number;
  dashed?: boolean;
}> = ({ leftPct, widthPct, label, fill, color = colours.surface, opacity = 1, dashed }) => {
  const inner = `100% - ${CELL_PAD * 2}px`;
  return (
    <div
      style={{
        position: "absolute",
        left: `calc(${CELL_PAD}px + (${inner}) * ${leftPct})`,
        top: "50%",
        transform: "translateY(-50%)",
        width: `calc((${inner}) * ${widthPct})`,
        height: BLOCK_H,
        borderRadius: 4,
        background: fill,
        border: dashed ? `1.5px dashed ${colours.coral}` : undefined,
        opacity,
        display: "flex",
        alignItems: "center",
        paddingLeft: 10,
        boxSizing: "border-box",
        overflow: "hidden",
        fontFamily: fonts.body,
        fontSize: 15,
        fontWeight: 600,
        color,
        whiteSpace: "nowrap",
      }}
    >
      {label}
    </div>
  );
};

const Schedule: React.FC<{
  frame: number;
  scan: number;
  opt: number;
  showBottleneck: boolean;
}> = ({ frame, scan, opt, showBottleneck }) => {
  const enter = progress(frame, T.schedule, 16, expoOut);
  const dayW = 460;
  const laneH = 78;
  const labelW = 150;
  const ghost = opt > 0 && opt < 0.95 ? 1 - opt : 0;
  const newOpacity = scan > 0.15 ? Math.min(1, (scan - 0.15) / 0.3) : 0;

  /** Blocks for one day cell, already shifted for the optimise move. */
  const cellBlocks = (li: number, di: number) => {
    const nodes: React.ReactNode[] = [];
    for (const [i, b] of BASE.entries()) {
      if (b.line !== li || b.day !== di) continue;
      const groupShift = b.line === 0 && b.day === 1 ? -0.18 * opt : 0;
      const heatShift = b.line === 1 && b.day === 1 ? 0.42 * opt : 0;
      const left = Math.max(0, Math.min(0.92, (b.xOff ?? 0.08) + groupShift + heatShift));
      const w = Math.min(b.w * (0.85 + 0.15 * enter), 1 - left - 0.02);
      nodes.push(
        <LaneBlock key={`b${i}`} leftPct={left} widthPct={w} label={b.label} fill={colours.ink} opacity={0.85 * enter} />,
      );
      if (ghost > 0.05 && ((b.line === 0 && b.day === 1) || (b.line === 1 && b.day === 1))) {
        nodes.push(
          <div
            key={`g${i}`}
            style={{
              position: "absolute",
              left: `calc(${CELL_PAD}px + (100% - ${CELL_PAD * 2}px) * ${b.xOff ?? 0.08})`,
              top: "50%",
              transform: "translateY(-50%)",
              width: `calc((100% - ${CELL_PAD * 2}px) * ${b.w})`,
              height: BLOCK_H,
              borderRadius: 4,
              border: `1.5px dashed ${colours.ink}`,
              opacity: 0.3 * ghost,
              boxSizing: "border-box",
            }}
          />,
        );
      }
    }

    // Press Thu: changeover gap that closes (sits after #418, inside the cell)
    if (li === 0 && di === 1 && enter > 0.8 && opt < 0.85) {
      const gapLeft = 0.08 + 0.4 * (1 - 0.18 * opt) + 0.02;
      nodes.push(
        <LaneBlock
          key="gap"
          leftPct={Math.min(0.72, gapLeft)}
          widthPct={Math.max(0.04, 0.14 * (1 - opt * 0.9))}
          label="2.5 h"
          fill={colours.coral100}
          color={colours.coral700}
          opacity={1 - opt}
          dashed
        />,
      );
    }

    // New 18k order — always clipped inside the day cell outline.
    if (li === 0 && di === 0 && newOpacity > 0) {
      // After #412 (ends ~0.55); keep width so right edge stays inside the pad.
      const left = 0.58;
      const w = 0.36;
      nodes.push(
        <LaneBlock
          key="new-press"
          leftPct={left}
          widthPct={w}
          label="18,000 shafts"
          fill={colours.coral}
          color={colours.onDark.wordmark}
          opacity={newOpacity}
        />,
      );
    }
    if (li === 0 && di === 1 && showBottleneck && opt < 0.2) {
      nodes.push(
        <div
          key="over"
          style={{
            position: "absolute",
            right: CELL_PAD + 8,
            top: "50%",
            transform: "translateY(-50%)",
            fontFamily: fonts.display,
            fontSize: 16,
            fontWeight: 600,
            color: colours.coral700,
            zIndex: 2,
          }}
        >
          +9.5 h
        </div>,
      );
    }
    if (li === 1 && di === 1 && newOpacity > 0) {
      const left = Math.min(0.55, 0.1 + 0.45 * opt);
      const w = Math.min(0.32, 0.96 - left);
      nodes.push(
        <LaneBlock
          key="new-heat"
          leftPct={left}
          widthPct={w}
          label="18,000"
          fill={colours.coral}
          color={colours.onDark.wordmark}
          opacity={newOpacity * 0.92}
        />,
      );
    }

    return nodes;
  };

  return (
    <div style={{ opacity: enter, transform: `translateY(${(1 - enter) * 10}px)`, position: "relative" }}>
      <div style={{ display: "grid", gridTemplateColumns: `${labelW}px repeat(3, ${dayW}px)`, columnGap: 0, marginBottom: 6 }}>
        <span />
        {DAYS.map((d, di) => (
          <span key={d} style={{ ...mono, textAlign: "center", marginRight: di < 2 ? CELL_GAP : 0 }}>
            {d === "Fri" ? "Fri · 16:00" : d}
          </span>
        ))}
      </div>
      {LINES_SCHED.map((line, li) => (
        <div
          key={line.id}
          style={{
            display: "grid",
            gridTemplateColumns: `${labelW}px repeat(3, ${dayW}px)`,
            alignItems: "center",
            marginBottom: CELL_GAP,
          }}
        >
          <span style={{ fontFamily: fonts.body, fontSize: 18, fontWeight: 600, color: colours.ink }}>{line.label}</span>
          {DAYS.map((_, di) => {
            const offPeak = li === 1 && di === 1 && opt > 0.25;
            const overload = li === 0 && di === 1 && showBottleneck && opt < 0.2;
            return (
              <div
                key={di}
                style={{
                  height: laneH,
                  width: dayW - CELL_GAP,
                  marginRight: CELL_GAP,
                  borderRadius: 4,
                  border: `1.5px solid ${overload ? colours.coral : colours.border}`,
                  background: offPeak ? "rgba(47,158,106,0.08)" : colours.surface,
                  position: "relative",
                  overflow: "hidden",
                  boxSizing: "border-box",
                }}
              >
                {offPeak ? (
                  <span
                    style={{
                      position: "absolute",
                      right: 8,
                      top: 4,
                      zIndex: 2,
                      fontFamily: fonts.mono,
                      fontSize: 11,
                      letterSpacing: "0.04em",
                      color: colours.success,
                    }}
                  >
                    22:00–06:00
                  </span>
                ) : null}
                {overload ? (
                  <div
                    style={{
                      position: "absolute",
                      inset: 0,
                      background:
                        "repeating-linear-gradient(-45deg, transparent, transparent 6px, rgba(247,84,64,0.18) 6px, rgba(247,84,64,0.18) 12px)",
                    }}
                  />
                ) : null}
                {cellBlocks(li, di)}
              </div>
            );
          })}
        </div>
      ))}

      {/* Dispatch tick only — blocks live inside cells so they stay aligned to the outlines. */}
      <div
        style={{
          position: "absolute",
          left: labelW + 2 * dayW + dayW * 0.62,
          top: 28,
          height: 3 * (laneH + CELL_GAP),
          width: 0,
          borderLeft: `2px dashed ${colours.borderStrong}`,
          opacity: enter,
          pointerEvents: "none",
          zIndex: 3,
        }}
      />
      {scan > 0 && scan < 1 ? (
        <div
          style={{
            position: "absolute",
            left: labelW + scan * 3 * dayW,
            top: 28,
            height: 3 * (laneH + CELL_GAP),
            width: 3,
            background: colours.coral,
            opacity: 0.85,
            pointerEvents: "none",
            zIndex: 3,
          }}
        />
      ) : null}

      <div style={{ marginTop: 14, minHeight: 56 }}>
        {showBottleneck ? (
          <div
            style={{
              ...fadeUp(frame, T.bottleneck, sec(0.25)),
              padding: "12px 16px",
              borderRadius: 6,
              background: colours.coral100,
              border: `1.5px solid ${colours.coral}`,
              fontFamily: fonts.body,
              fontSize: 20,
              fontWeight: 600,
              color: colours.ink,
              lineHeight: 1.35,
            }}
          >
            Current plan cannot meet Friday. Press line 1 is 9.5 h over. Peak-tariff energy +11%.
          </div>
        ) : null}
        {opt > 0.55 && frame < T.result ? (
          <div
            style={{
              padding: "12px 16px",
              borderRadius: 6,
              background: colours.canvas,
              border: `1.5px solid ${colours.success}`,
              fontFamily: fonts.body,
              fontSize: 20,
              fontWeight: 600,
              color: colours.ink,
              opacity: interpolate(opt, [0.55, 0.85], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
            }}
          >
            Twin plan clears Fri 16:00. Two schedule changes, no delayed orders.
          </div>
        ) : null}
        {!showBottleneck && frame < T.optimise && frame >= T.schedule ? (
          <div style={{ ...fadeUp(frame, T.schedule, sec(0.3)), fontFamily: fonts.body, fontSize: 20, color: colours.ink2 }}>
            Reading Press line 1, Heat treat 2 and Moulding cell 4 against Friday 16:00.
          </div>
        ) : null}
      </div>
    </div>
  );
};

const Outcome: React.FC<{ frame: number; sent: boolean }> = ({ frame, sent }) => (
  <div
    style={{
      ...fadeUp(frame, T.result, sec(0.3)),
      marginTop: "auto",
      paddingTop: 12,
      borderTop: `1px solid ${colours.border}`,
      display: "grid",
      gridTemplateColumns: "1.15fr 1fr auto",
      gap: 16,
      alignItems: "end",
    }}
  >
    <div>
      <div
        style={{
          display: "inline-flex",
          padding: "8px 14px",
          borderRadius: 6,
          background: `${colours.success}22`,
          border: `1px solid ${colours.success}`,
          fontFamily: fonts.display,
          fontSize: 20,
          fontWeight: 600,
          color: colours.ink,
          marginBottom: 10,
        }}
      >
        Yes · Feasible with 2 schedule changes
      </div>
      <div style={{ ...fadeUp(frame, T.actions, sec(0.25)), fontFamily: fonts.body, fontSize: 17, color: colours.ink2, lineHeight: 1.45 }}>
        <div>1. Group 4140 lots on Press line 1 · saves 2.5 h changeover</div>
        <div>2. Move Heat treat 2 run to 22:00 off-peak tariff window</div>
      </div>
    </div>
    <div style={{ ...fadeUp(frame, T.metrics, sec(0.25)), display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8 }}>
      {[
        { k: "Good parts", v: "18,000 / 18,000" },
        { k: "Per good part", v: "7% lower" },
        { k: "Existing orders", v: "0 delayed" },
      ].map((m) => (
        <div key={m.k} style={{ padding: "10px 12px", borderRadius: 6, border: `1px solid ${colours.border}`, background: colours.surface }}>
          <div style={{ ...mono, marginBottom: 4 }}>{m.k}</div>
          <div style={{ fontFamily: fonts.body, fontSize: 17, fontWeight: 600, color: colours.ink }}>{m.v}</div>
        </div>
      ))}
    </div>
    <div>
      {sent ? (
        <span
          style={{
            display: "inline-flex",
            padding: "14px 18px",
            borderRadius: 6,
            background: colours.success,
            color: colours.surface,
            fontFamily: fonts.display,
            fontSize: 18,
            fontWeight: 600,
          }}
        >
          ✓ Sent to planner · Ready for sign-off
        </span>
      ) : (
        <button
          type="button"
          style={{
            padding: "14px 18px",
            borderRadius: 6,
            border: "none",
            background: colours.coral,
            color: colours.ink,
            fontFamily: fonts.display,
            fontSize: 18,
            fontWeight: 600,
          }}
        >
          Send plan to planner
        </button>
      )}
    </div>
  </div>
);
