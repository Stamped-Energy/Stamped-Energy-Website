import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { colours, fonts, frame } from "../tokens";

const line = (f: number, at: number) =>
  interpolate(f, [at, at + 12], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

/** One quiet card between the twin and the three capabilities. */
export const N3Agents: React.FC = () => {
  const f = useCurrentFrame();
  const rule = line(f, 8);
  return (
    <AbsoluteFill style={{ background: colours.canvas, alignItems: "center", justifyContent: "center" }}>
      <div style={{ width: 1400, textAlign: "center" }}>
        <div style={{ opacity: line(f, 0), fontFamily: fonts.display, fontSize: 88, fontWeight: 500, letterSpacing: "-0.035em", lineHeight: 1.04, color: colours.ink }}>
          Agents watch every run.
        </div>
        <div style={{ display: "flex", justifyContent: "center", marginTop: 14, opacity: rule }}>
          <div
            style={{
              width: 320,
              height: 4,
              borderRadius: 999,
              background: colours.coral,
              transform: `scaleX(${rule})`,
              transformOrigin: "50% 50%",
            }}
          />
        </div>
        <div style={{ opacity: line(f, 36), marginTop: 32, fontFamily: fonts.display, fontSize: 36, fontWeight: 400, letterSpacing: "-0.018em", lineHeight: 1.28, color: colours.ink2 }}>
          They try the next change on these models, and bring you the one that cuts the loss.
        </div>
        <div style={{ opacity: line(f, 72), marginTop: 20, fontFamily: fonts.display, fontSize: 36, fontWeight: 400, letterSpacing: "-0.018em", lineHeight: 1.28, color: colours.ink }}>
          You approve it before the line sees it.
        </div>
      </div>
      <div style={{ position: "absolute", left: frame.marginX, right: frame.marginX, bottom: 0 }} />
    </AbsoluteFill>
  );
};
