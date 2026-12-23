import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { expoOut, fadeOut } from "../motion";
import { KICKER_CARRY } from "../timing";
import { colours, fonts, frame as F, type } from "../tokens";
import { WordReveal } from "./WordReveal";

const lineStyle: React.CSSProperties = {
  fontFamily: fonts.display,
  fontSize: type.kicker.size,
  fontWeight: type.kicker.weight,
  letterSpacing: type.kicker.tracking,
  lineHeight: type.kicker.lineHeight,
  color: colours.ink,
};

/** Top slot the line settles into, so it can carry over the next (UI) scene. */
const TOP_Y = F.marginTop;
const LIFT_FRAMES = 12;

/** Centred proof line on canvas; in its last 12 frames it lifts to the top margin, where KickerCarry picks it up. */
export const Kicker: React.FC<{ text: string; length: number }> = ({ text, length }) => {
  const frame = useCurrentFrame();
  const centreY = (F.height - type.kicker.size) / 2;
  const y = interpolate(frame, [length - LIFT_FRAMES, length], [centreY, TOP_Y], {
    easing: expoOut, extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });
  return (
    <AbsoluteFill style={{ background: colours.canvas }}>
      <div style={{ position: "absolute", left: F.marginX, right: F.marginX, top: y, textAlign: "center" }}>
        <WordReveal text={text} start={4} style={lineStyle} />
      </div>
    </AbsoluteFill>
  );
};

/** The kicker line held at the top of the following scene, then faded. */
export const KickerCarry: React.FC<{ text: string; colour?: string; until?: number; appear?: number }> = ({ text, colour = colours.ink, until = KICKER_CARRY, appear = 8 }) => {
  const frame = useCurrentFrame();
  // Picks the line up from the outgoing kicker lift (camera.tsx) rather than popping in.
  const inOp = appear > 0 ? interpolate(frame, [appear * 0.4, appear], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) : 1;
  return (
    <div style={{ position: "absolute", left: F.marginX, right: F.marginX, top: TOP_Y, textAlign: "center", opacity: inOp * fadeOut(frame, until - 10), ...lineStyle, color: colour }}>
      {text}
    </div>
  );
};
