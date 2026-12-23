import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { MarkerStroke } from "../components/MarkerStroke";
import { WordReveal } from "../components/WordReveal";
import { progress, sec } from "../motion";
import { LINES, SCENES } from "../timing";
import { colours, fonts, frame, type } from "../tokens";

/**
 * Hard cut on the music drop: "Test first." then "Act live.". The drop is also the ground change
 * (canvas to the dark band), so the strongest frame change in the film sits on the strongest
 * transient (f517). S05 continues on the same band.
 */
export const S04Hinge: React.FC = () => {
  const f = useCurrentFrame();
  const lineA = LINES.find((l) => l.id === "hinge-a")!;
  const lineB = LINES.find((l) => l.id === "hinge-b")!;
  const lineAEnd = lineA.end - SCENES.S04.from;
  const dropPulse = interpolate(f, [0, 22], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const cornerSnap = progress(f, 0, sec(0.2));
  const testOpacity = interpolate(f, [lineAEnd - 8, lineAEnd], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={{ background: colours.greenBand, justifyContent: "center", alignItems: "center" }}>
      <svg
        width={frame.width}
        height={frame.height}
        style={{ position: "absolute", inset: 0, pointerEvents: "none", opacity: cornerSnap }}
      >
        {(
          [
            [frame.marginX, frame.marginY],
            [frame.width - frame.marginX, frame.marginY],
            [frame.marginX, frame.height - frame.marginY],
            [frame.width - frame.marginX, frame.height - frame.marginY],
          ] as const
        ).map(([cx, cy], i) => (
          <g key={i} transform={`translate(${cx}, ${cy})`}>
            <line x1={-16} y1={0} x2={16} y2={0} stroke={colours.onDark.label} strokeWidth={1.2} />
            <line x1={0} y1={-16} x2={0} y2={16} stroke={colours.onDark.label} strokeWidth={1.2} />
          </g>
        ))}
      </svg>
      <div
        style={{
          position: "absolute",
          left: "50%",
          top: "42%",
          transform: "translate(-50%, -50%)",
          width: 120 + dropPulse * 480,
          height: 120 + dropPulse * 480,
          borderRadius: "50%",
          border: `1px solid ${colours.coral}`,
          opacity: (1 - dropPulse) * 0.35,
          pointerEvents: "none",
        }}
      />
      <div style={{ textAlign: "center", padding: "0 140px", position: "relative", zIndex: 1 }}>
        <div
          style={{
            fontFamily: fonts.display,
            fontSize: type.hero.size,
            fontWeight: type.hero.weight,
            letterSpacing: type.hero.tracking,
            lineHeight: type.hero.lineHeight,
            color: colours.onDark.wordmark,
            opacity: testOpacity,
          }}
        >
          {lineA.text}
        </div>
        <div style={{ position: "relative", marginTop: 12, minHeight: type.hero.size }}>
          <WordReveal
            text={lineB.text}
            start={lineB.start - SCENES.S04.from}
            snap
            style={{
              fontFamily: fonts.display,
              fontSize: type.hero.size,
              fontWeight: type.hero.weight,
              letterSpacing: type.hero.tracking,
              lineHeight: type.hero.lineHeight,
              color: colours.coral,
            }}
          />
          <div style={{ position: "absolute", left: "50%", transform: "translateX(-50%)", bottom: -12, width: 220 }}>
            <MarkerStroke
              variant="underline"
              width={220}
              colour="coral"
              drawStart={lineB.start - SCENES.S04.from + 6}
            />
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};