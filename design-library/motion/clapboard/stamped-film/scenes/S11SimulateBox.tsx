/**
 * S11 · LiveSimulateBox — blank shell → typed prompt → recipe vs Case B warpage curves → Promote.
 */
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { BlankCardShell } from "../components/BlankCardShell";
import { Cursor } from "../components/Cursor";
import { KickerCarry } from "../components/Kicker";
import { LINES } from "../timing";
import { ReactiveMargins } from "../components/ReactiveMargins";
import { keyTimes } from "../components/TypedInput";
import { drawLinear, expoOut, fadeUp, progress, sec, staggerStart } from "../motion";
import { colours, fonts, frame as layout, type } from "../tokens";

const CARD_W = 1640;
const CARD_W_TYPE = 1280;
const CARD_H_FULL = 900;
const PANEL_PAD = 32;

const PROMPT = "Test 4 s shorter cooling on Housing C12. Keep warpage under 0.15 mm.";
const PROMPT_TYPE_CPS = 28;
const LIMIT_MM = 0.15;

const monoL = { size: type.mono.size, tracking: type.mono.tracking };
const bodyPx = 28;
const metricPx = 28;

const T = {
  labelStart: 2,
  promptStart: 4,
  /** Curves and 0.15 mm limit begin here — no empty skeleton hold. */
  casesStart: 16,
  passBadge: 72,
  promoteFooter: 94,
  cursorClick: 140,
  stateFlip: 141,
} as const;

function cardWidth(frame: number) {
  if (frame >= T.casesStart) return CARD_W;
  return interpolate(frame, [0, T.casesStart], [CARD_W_TYPE, CARD_W], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
}

/** Frames the card takes to open to full height when the cases land. */
const CASES_OPEN_F = 14;

function cardHeight(frame: number) {
  if (frame < T.casesStart) {
    return interpolate(
      frame,
      [0, T.labelStart, T.promptStart, T.casesStart],
      [240, 280, 340, 420],
      { easing: expoOut, extrapolateLeft: "clamp", extrapolateRight: "clamp" },
    );
  }
  return interpolate(frame, [T.casesStart, T.casesStart + CASES_OPEN_F], [420, CARD_H_FULL], {
    easing: expoOut,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
}

/** Matches Case B “Passed physics check” row height for column balance (no copy on left). */
const PHYSICS_ROW_H = 58;

const CHART_H = 220;

function WarpageChart({
  variant,
  drawStart,
  width,
}: {
  variant: "current" | "caseB";
  drawStart: number;
  width: number;
}) {
  const frame = useCurrentFrame();
  const t = progress(frame, drawStart, sec(0.85), drawLinear);
  const pad = { l: 16, r: 56, t: 20, b: 32, labelRight: 12 };
  const limitLabel = "0.15 mm";
  /** Reserve right plot space so curves and the limit line stop before the label. */
  const labelReserveW = 72;
  const plotW = width - pad.l - pad.r;
  const curvePlotW = Math.max(40, plotW - labelReserveW);
  const plotH = CHART_H - pad.t - pad.b;
  const yMax = 0.24;
  const yLim = LIMIT_MM / yMax;

  const pts =
    variant === "current"
      ? [
          [0, 0.08],
          [0.12, 0.1],
          [0.28, 0.16],
          [0.45, 0.22],
          [0.62, 0.2],
          [0.82, 0.18],
          [1, 0.17],
        ]
      : [
          [0, 0.09],
          [0.18, 0.1],
          [0.36, 0.12],
          [0.52, 0.13],
          [0.68, 0.136],
          [0.82, 0.139],
          [1, 0.14],
        ];

  const toPath = (progressAlong: number) => {
    const segs = pts.length - 1;
    const target = progressAlong * segs;
    const i = Math.min(segs - 1, Math.floor(target));
    const frac = target - i;
    const lines: string[] = [];
    for (let j = 0; j <= i; j++) {
      const [px, py] = pts[j];
      const x = pad.l + px * curvePlotW;
      const y = pad.t + plotH - (py / yMax) * plotH;
      lines.push(j === 0 ? `M${x},${y}` : `L${x},${y}`);
    }
    const [a0, a1] = pts[i];
    const [b0, b1] = pts[i + 1];
    const px = a0 + (b0 - a0) * frac;
    const py = a1 + (b1 - a1) * frac;
    const x = pad.l + px * curvePlotW;
    const y = pad.t + plotH - (py / yMax) * plotH;
    lines.push(`L${x},${y}`);
    return lines.join(" ");
  };

  const limitY = pad.t + plotH - yLim * plotH;
  const limitDraw = progress(frame, drawStart, sec(0.4), drawLinear);
  const safeH = Math.max(0, pad.t + plotH - limitY);

  return (
    <svg width={width} height={CHART_H} style={{ display: "block" }}>
      <rect
        x={pad.l}
        y={limitY}
        width={curvePlotW * limitDraw}
        height={safeH}
        fill={colours.success}
        opacity={0.1}
      />
      <line
        x1={pad.l}
        y1={limitY}
        x2={pad.l + curvePlotW * limitDraw}
        y2={limitY}
        stroke={colours.coral}
        strokeWidth={4}
        strokeDasharray="10 5"
        opacity={1}
      />
      <path
        d={toPath(t)}
        fill="none"
        stroke={variant === "current" ? colours.warning : colours.success}
        strokeWidth={4.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <text
        x={width - pad.labelRight}
        y={limitY - 8}
        textAnchor="end"
        dominantBaseline="auto"
        fill={colours.ink}
        fontFamily={fonts.mono}
        fontSize={monoL.size}
        letterSpacing={monoL.tracking}
      >
        {limitLabel}
      </text>
      <line x1={pad.l} y1={pad.t + plotH} x2={pad.l + plotW} y2={pad.t + plotH} stroke={colours.border} strokeWidth={1} />
    </svg>
  );
}

function PromptTyping({ start, submitAt }: { start: number; submitAt: number }) {
  const frame = useCurrentFrame();
  const fps = 30;
  const times = keyTimes(PROMPT, start, fps, PROMPT_TYPE_CPS);
  const n = times.filter((t) => t <= frame).length;
  const typing = frame >= start - 6 && frame < submitAt;
  const caretOn =
    typing && (n < PROMPT.length || Math.floor((frame - (times[times.length - 1] ?? start)) / 15) % 2 === 0);

  return (
    <p
      style={{
        margin: "16px 0 0",
        minHeight: 44,
        fontFamily: fonts.body,
        fontSize: bodyPx,
        lineHeight: 1.35,
        color: colours.ink,
        whiteSpace: "pre-wrap",
        overflowWrap: "anywhere",
      }}
    >
      {PROMPT.slice(0, n)}
      {caretOn ? (
        <span style={{ display: "inline-block", width: 2, height: "1.1em", background: colours.ink, marginLeft: 1, verticalAlign: "text-bottom" }} />
      ) : null}
    </p>
  );
}

function CaseCard({
  side,
  enter,
  showBadge,
  chartW,
}: {
  side: "left" | "right";
  enter: number;
  showBadge?: boolean;
  chartW: number;
}) {
  const frame = useCurrentFrame();
  const isRight = side === "right";
  const border = isRight ? `2px solid ${colours.coral}` : `1px solid ${colours.border}`;

  return (
    <div
      style={{
        flex: 1,
        ...fadeUp(frame, enter, sec(0.45)),
        background: colours.surface,
        border,
        borderRadius: 4,
        padding: "22px 28px",
        display: "flex",
        flexDirection: "column",
        gap: 14,
      }}
    >
      <div style={{ fontFamily: fonts.mono, fontSize: monoL.size, letterSpacing: monoL.tracking, color: colours.ink }}>
        {isRight ? "Case B" : "Current recipe"}
      </div>
      <WarpageChart variant={isRight ? "caseB" : "current"} drawStart={enter} width={chartW} />
      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        <MetricLine enter={enter + 18} text={isRight ? "Cycle: 34 s" : "Cycle: 38 s"} />
        <MetricLine
          enter={enter + 26}
          text={isRight ? "Warpage: 0.14 mm" : "Warpage: 0.17 mm"}
        />
        <MetricLine enter={enter + 34} text={isRight ? "In spec" : "Over limit"} pill chip={isRight ? "success" : "warning"} />
        {isRight ? <MetricLine enter={enter + 42} text="Energy: 17% lower" /> : null}
      </div>
      {!isRight && showBadge ? <div aria-hidden style={{ minHeight: PHYSICS_ROW_H }} /> : null}
      {isRight && showBadge ? (
        <div
          style={{
            marginTop: 8,
            padding: "14px 20px",
            width: "100%",
            boxSizing: "border-box",
            background: `${colours.success}1A`,
            border: `2px solid ${colours.success}`,
            borderRadius: 6,
            fontFamily: fonts.display,
            fontSize: 26,
            fontWeight: 600,
            color: colours.ink,
            textAlign: "center",
            ...fadeUp(frame, T.passBadge, sec(0.4)),
          }}
        >
          Passed physics check
        </div>
      ) : null}
    </div>
  );
}

function MetricLine({
  enter,
  text,
  pill,
  chip,
}: {
  enter: number;
  text: string;
  pill?: boolean;
  chip?: "warning" | "success";
}) {
  const frame = useCurrentFrame();
  const p = progress(frame, enter, sec(0.3));
  const chipColour = chip === "warning" ? colours.warning : chip === "success" ? colours.success : undefined;

  if (pill) {
    return (
      <span
        style={{
          opacity: p,
          alignSelf: "flex-start",
          display: "inline-flex",
          alignItems: "center",
          gap: 10,
          padding: "6px 12px",
          borderRadius: 4,
          fontFamily: fonts.body,
          fontSize: metricPx,
          fontWeight: 500,
          color: colours.ink,
          background: chipColour ? `${chipColour}22` : colours.canvas,
          border: chipColour ? `1.5px solid ${chipColour}` : `1px solid ${colours.border}`,
        }}
      >
        {text}
      </span>
    );
  }
  return (
    <div
      style={{
        opacity: p,
        display: "flex",
        alignItems: "center",
        gap: 10,
        fontFamily: fonts.body,
        fontSize: metricPx,
        fontWeight: 500,
        color: colours.ink,
      }}
    >
      {chipColour ? (
        <span style={{ width: 8, height: 8, borderRadius: 999, background: chipColour, flexShrink: 0 }} />
      ) : null}
      {text}
    </div>
  );
}

export const S11SimulateBox: React.FC = () => {
  const frame = useCurrentFrame();
  const w = cardWidth(frame);
  const h = cardHeight(frame);
  const promoted = frame >= T.stateFlip;
  const showCases = frame >= T.casesStart;
  const showFooter = frame >= T.promoteFooter;
  const showPromoteBtn = showFooter && !promoted;
  const promptSubmit = T.casesStart + 4;
  const panelW = Math.floor((w - PANEL_PAD * 2 - 24) / 2 - 48);

  const marginPulse =
    frame >= T.passBadge && frame < T.passBadge + 24
      ? T.passBadge
      : frame >= T.cursorClick
        ? T.cursorClick
        : undefined;

  const showCursor = frame >= T.promoteFooter + 10 && frame < T.stateFlip + 16 && !promoted;

  const cardLeft = (layout.width - w) / 2;
  const cardTop = (layout.height - h) / 2;
  const promoteX = cardLeft + w - 220;
  const promoteY = cardTop + h - 58;

  return (
    <AbsoluteFill
      style={{
        background: colours.canvas,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <ReactiveMargins pulseFrame={marginPulse} corners tickCount={28} />
      <KickerCarry text={LINES.find((l) => l.id === "kicker-3")!.text} until={60} />
      <BlankCardShell width={w} height={h} settleStart={0} cardOnly clip>
        <div style={{ display: "flex", flexDirection: "column", width: "100%", height: "100%" }}>
          <div
            style={{
              padding: `28px ${PANEL_PAD}px 22px`,
              borderBottom: showCases ? `1px solid ${colours.border}` : "none",
              flexShrink: 0,
              ...fadeUp(frame, T.labelStart, sec(0.35), 8),
            }}
          >
            <div
              style={{
                fontFamily: fonts.mono,
                fontSize: monoL.size,
                letterSpacing: monoL.tracking,
                color: colours.muted,
              }}
            >
              MOULDING CELL 4 · HOUSING C12
            </div>
            {frame >= T.promptStart ? (
              <PromptTyping start={T.promptStart} submitAt={promptSubmit} />
            ) : null}
          </div>

          {showCases ? (
            <div style={{ padding: `20px ${PANEL_PAD}px 24px`, display: "flex", gap: 24, alignItems: "flex-start" }}>
              <CaseCard
                side="left"
                enter={T.casesStart}
                chartW={panelW}
                showBadge={frame >= T.passBadge}
              />
              <CaseCard
                side="right"
                enter={staggerStart(1, T.casesStart, 8)}
                showBadge={frame >= T.passBadge}
                chartW={panelW}
              />
            </div>
          ) : null}

          {showFooter ? (
            <div
              style={{
                flexShrink: 0,
                borderTop: `1px solid ${colours.border}`,
                padding: promoted ? `18px ${PANEL_PAD}px` : `22px ${PANEL_PAD}px`,
                display: "flex",
                alignItems: "center",
                justifyContent: "flex-end",
                gap: 20,
                flexWrap: "wrap",
                background: promoted ? `${colours.success}22` : colours.surface,
                borderBottom: promoted ? `3px solid ${colours.success}` : undefined,
                ...fadeUp(frame, T.promoteFooter, sec(0.35)),
              }}
            >
              {promoted ? (
                <div
                  style={{
                    fontFamily: fonts.display,
                    fontSize: 28,
                    fontWeight: 600,
                    color: colours.ink,
                    width: "100%",
                    textAlign: "center",
                    ...fadeUp(frame, T.stateFlip, sec(0.35)),
                  }}
                >
                  ✓ Promoted · Running inside limits · Zero trial scrap
                </div>
              ) : null}
              {showPromoteBtn ? (
                <button
                  type="button"
                  style={{
                    fontFamily: fonts.display,
                    fontSize: bodyPx,
                    fontWeight: 600,
                    color: colours.ink,
                    background: colours.coral,
                    border: "none",
                    borderRadius: 4,
                    padding: "16px 32px",
                    cursor: "default",
                    marginLeft: "auto",
                  }}
                >
                  Promote to line
                </button>
              ) : null}
            </div>
          ) : null}
        </div>
      </BlankCardShell>

      {showCursor ? (
        <Cursor
          keyframes={[
            { at: T.promoteFooter + 8, x: promoteX - 140, y: promoteY + 36 },
            { at: T.cursorClick - 3, x: promoteX, y: promoteY },
          ]}
          clickFrame={T.cursorClick}
        />
      ) : null}
    </AbsoluteFill>
  );
};