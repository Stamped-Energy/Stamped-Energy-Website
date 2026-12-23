/**
 * S14 · Compounding flywheel (14A) + dual StatBlocks with marker underlines (14B).
 */
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { MarkerStroke } from "../components/MarkerStroke";
import { StatBlock } from "../components/StatBlock";
import { WordReveal } from "../components/WordReveal";
import { drawLinear, expoIn, expoOut, fadeUp, progress, sec } from "../motion";
import { LINES, SCENES } from "../timing";
import { colours, fonts, frame as F, type } from "../tokens";

/** Stats beat lands on the downbeat at S14 local 150 (f2716). */
const BEAT_B_START = 150;
/** Ring contracts toward centre from here so the resolve reads as one move. */
const CONTRACT_START = 140;
const SCENE_END_CLEAN = SCENES.S14.length - 20;

type FlywheelNode = { label: string; angle: number };

/** One line each, outside the ring. Plant language, not the internal loop. */
const NODES: FlywheelNode[] = [
  { label: "Every batch", angle: -Math.PI / 2 },
  { label: "The model learns", angle: 0 },
  { label: "The next run", angle: Math.PI / 2 },
  { label: "Less scrap", angle: Math.PI },
];

const CX = F.width / 2;
const CY = F.height / 2 + 28;
const RING_R = 388;
const DOT_R = 10;
const LABEL_R = RING_R + 92;
const CENTER_MAX_W = 560;

const at = (id: string) => LINES.find((l) => l.id === id)!.start - SCENES.S14.from;

export const CompoundingLoop: React.FC = () => {
  const frame = useCurrentFrame();
  const draw = progress(frame, 8, sec(3.8), drawLinear);
  const ringLen = 2 * Math.PI * RING_R;
  const dashOffset = ringLen * (1 - draw);
  const tickRotate = (frame / SCENES.S14.length) * 14;

  /** Coral arc segment travelling node to node (¼ loop per node beat). */
  const arcStart = interpolate(draw, [0, 1], [-90, 270]);
  const activeNode = Math.min(3, Math.floor(draw * 4));

  return (
    <div style={{ position: "relative", width: "100%", height: "100%" }}>
      <svg width={F.width} height={F.height} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
        {[1.28, 1.52, 1.78].map((scale, i) => (
          <g
            key={scale}
            transform={`translate(${CX},${CY}) rotate(${tickRotate * (i % 2 === 0 ? 1 : -0.55)})`}
            opacity={0.32 - i * 0.07}
          >
            <circle r={RING_R * scale} fill="none" stroke={colours.border} strokeWidth={1} />
            {Array.from({ length: 56 }).map((_, j) => {
              const a = (j / 56) * Math.PI * 2;
              const r0 = RING_R * scale;
              const r1 = r0 + (j % 7 === 0 ? 12 : 6);
              return (
                <line
                  key={j}
                  x1={Math.cos(a) * r0}
                  y1={Math.sin(a) * r0}
                  x2={Math.cos(a) * r1}
                  y2={Math.sin(a) * r1}
                  stroke={colours.borderStrong}
                  strokeWidth={j % 7 === 0 ? 1.2 : 0.75}
                />
              );
            })}
          </g>
        ))}

        <circle
          cx={CX}
          cy={CY}
          r={RING_R}
          fill="none"
          stroke={colours.coral}
          strokeWidth={2.5}
          strokeDasharray={ringLen}
          strokeDashoffset={dashOffset}
          strokeLinecap="round"
          transform={`rotate(-90 ${CX} ${CY})`}
          opacity={0.35}
        />

        <circle
          cx={CX}
          cy={CY}
          r={RING_R}
          fill="none"
          stroke={colours.coral}
          strokeWidth={5}
          strokeDasharray={`${ringLen / 4} ${ringLen * 0.75}`}
          strokeLinecap="round"
          transform={`rotate(${arcStart + activeNode * 90} ${CX} ${CY})`}
        />

        {NODES.map((node, i) => {
          const dx = CX + Math.cos(node.angle) * RING_R;
          const dy = CY + Math.sin(node.angle) * RING_R;
          const lit = i <= activeNode;
          return (
            <circle
              key={node.label}
              cx={dx}
              cy={dy}
              r={DOT_R}
              fill={lit ? colours.coral : colours.surface}
              stroke={colours.coral}
              strokeWidth={lit ? 0 : 2}
              opacity={lit ? 1 : 0.6}
            />
          );
        })}
      </svg>

      {NODES.map((node, i) => {
        const lx = CX + Math.cos(node.angle) * LABEL_R;
        const ly = CY + Math.sin(node.angle) * LABEL_R;
        const isTop = node.angle < -1;
        const isBottom = node.angle > 1;
        const isLeft = Math.cos(node.angle) < -0.3;
        const isRight = Math.cos(node.angle) > 0.3;
        const enter = fadeUp(frame, 17 + i * 25, sec(0.45));
        const transform = isTop
          ? "translate(-50%, calc(-100% - 18px))"
          : isBottom
            ? "translate(-50%, calc(-100% - 18px))"
            : isLeft
              ? "translate(calc(-100% - 28px), -50%)"
              : isRight
                ? "translate(28px, -50%)"
                : "translate(-50%, -50%)";

        return (
          <div
            key={node.label}
            style={{
              position: "absolute",
              left: lx,
              top: ly,
              transform,
              fontFamily: fonts.body,
              fontSize: 26,
              fontWeight: 500,
              lineHeight: 1.2,
              color: colours.ink,
              whiteSpace: "nowrap",
              textAlign: isLeft ? "right" : isRight ? "left" : "center",
              opacity: enter.opacity,
            }}
          >
            {node.label}
          </div>
        );
      })}

      <div
        style={{
          position: "absolute",
          left: CX - CENTER_MAX_W / 2,
          top: CY - 56,
          width: CENTER_MAX_W,
          textAlign: "center",
          fontFamily: fonts.display,
          fontSize: 40,
          fontWeight: 600,
          letterSpacing: "-0.02em",
          lineHeight: 1.1,
          color: colours.ink,
          whiteSpace: "nowrap",
          ...fadeUp(frame, 67, sec(0.5)),
        }}
      >
        <WordReveal text="Your plant gets better." start={50} style={{ whiteSpace: "nowrap" }} />
      </div>
    </div>
  );
};

const EditorialStats: React.FC<{ emerge: number }> = ({ emerge }) => {
  const frame = useCurrentFrame();
  const enter1 = at("stat-1");
  const attrib = at("attribution");
  const showAttrib = frame >= attrib && frame < SCENE_END_CLEAN;

  /** Both figures land together at full value. No mid-count hold on 25%. */
  const n1 = 30;
  const n2 = 10;
  const scale = interpolate(emerge, [0, 1], [0.55, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ background: "transparent", pointerEvents: "none" }}>
      <div
        style={{
          position: "absolute",
          left: (F.width - 1360) / 2,
          top: (F.height - 420) / 2,
          width: 1360,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          opacity: emerge,
          transform: `scale(${scale})`,
          transformOrigin: "50% 45%",
        }}
      >
        <div
          style={{
            width: "100%",
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            columnGap: 80,
            justifyItems: "center",
          }}
        >
          <StatWithMarker enter={enter1} number={`${n1}%`} label="less scrap" markerStart={enter1 + 12} accent="30" />
          <StatWithMarker enter={enter1} number={`${n2}%`} label="lower energy costs" markerStart={enter1 + 12} accent="10" />
        </div>
        {showAttrib ? (
          <div
            style={{
              marginTop: 56,
              textAlign: "center",
              fontFamily: fonts.body,
              fontSize: 30,
              fontWeight: 500,
              letterSpacing: "0.01em",
              color: colours.ink,
              ...fadeUp(frame, attrib, sec(0.5)),
            }}
          >
            Seen across plants using Stamped.
          </div>
        ) : null}
      </div>
    </AbsoluteFill>
  );
};

function StatWithMarker({
  enter,
  number,
  label,
  markerStart,
  accent,
}: {
  enter: number;
  number: string;
  label: string;
  markerStart: number;
  accent: "10" | "30";
}) {
  const underlineW = accent === "30" ? 220 : 180;
  return (
    <div style={{ position: "relative", display: "flex", flexDirection: "column", alignItems: "flex-start" }}>
      <StatBlock
        qualifier="UPWARDS OF"
        number={number}
        label={label}
        enter={enter}
        qualifierFontSize={22}
        qualifierColour={colours.ink}
      />
      <div style={{ position: "absolute", left: 12, top: 238, width: underlineW }}>
        <MarkerStroke variant="underline" width={underlineW} colour="coral" drawStart={markerStart} drawDurationS={0.45} strokeWidth={4} />
      </div>
    </div>
  );
}

export const S14CompoundingOutcomes: React.FC = () => {
  const frame = useCurrentFrame();
  /** Contract the finished ring into the centre; stats emerge from that same centre. */
  const contract = interpolate(frame, [CONTRACT_START, BEAT_B_START + 8], [0, 1], {
    easing: expoIn,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const showRing = frame < BEAT_B_START + 12;
  const emerge = interpolate(frame, [BEAT_B_START - 6, BEAT_B_START + 14], [0, 1], {
    easing: expoOut,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const ringScale = interpolate(contract, [0, 1], [1, 0.12]);
  const ringOpacity = interpolate(contract, [0, 0.55, 1], [1, 0.55, 0]);
  const nodePull = interpolate(contract, [0, 1], [1, 0.2]);

  return (
    <AbsoluteFill style={{ background: colours.canvas }}>
      {emerge > 0 ? <EditorialStats emerge={emerge} /> : null}
      {showRing ? (
        <AbsoluteFill
          style={{
            opacity: ringOpacity,
            transform: `scale(${ringScale})`,
            transformOrigin: `${CX}px ${CY}px`,
          }}
        >
          <div style={{ transform: `scale(${nodePull})`, transformOrigin: `${CX}px ${CY}px`, width: "100%", height: "100%" }}>
            <CompoundingLoop />
          </div>
        </AbsoluteFill>
      ) : null}
    </AbsoluteFill>
  );
};