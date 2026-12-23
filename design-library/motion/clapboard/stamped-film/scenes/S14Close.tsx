import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { FrameMascot, type MascotCue } from "../components/FrameMascot";
import { Mark } from "../components/Mark";
import { TitleLockup } from "../components/TitleLockup";
import { expoOut } from "../motion";
import { LINES, SCENES } from "../timing";
import { colours } from "../tokens";
import { S13_TAIL } from "./S13PointOfView";

const at = (id: string) => LINES.find((l) => l.id === id)!.start - SCENES.S14.from;

/** Local frames. The coral flood rises over the footage tail, then a hard cut to green_band. */
export const S14 = {
  flood: { start: 0, end: S13_TAIL - 1 },
  band: S13_TAIL,
  wink: 80,
  eyesOut: { start: 100, end: 120 },
  toPlainMark: { start: 120, end: 130 },
} as const;

const MARK = 168;
/** the mascot body is drawn at about 2/3 of the mark's petal radius in the same viewBox */
const MASCOT_TO_MARK = 1.5;

const SCRIPT: MascotCue[] = [
  { frame: 0, mode: "ambient" },
  { frame: S14.wink, state: "wink" },
  { frame: S14.eyesOut.start, state: "idle" },
];

export const S14Close: React.FC = () => {
  const frame = useCurrentFrame();
  if (frame < S14.band) {
    const h = interpolate(frame, [S14.flood.start, S14.flood.end], [0, 1080], { easing: expoOut, extrapolateRight: "clamp" });
    return (
      <AbsoluteFill>
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: h, background: colours.coral }} />
      </AbsoluteFill>
    );
  }
  const eyes = interpolate(frame, [S14.eyesOut.start, S14.eyesOut.end], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const plain = interpolate(frame, [S14.toPlainMark.start, S14.toPlainMark.end], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const mascotSize = MARK * MASCOT_TO_MARK;
  const mark = (
    <div style={{ position: "relative", width: MARK, height: MARK }}>
      <div style={{ position: "absolute", left: (MARK - mascotSize) / 2, top: (MARK - mascotSize) / 2, opacity: 1 - plain }}>
        <FrameMascot size={mascotSize} small={false} script={SCRIPT} bodyColour={colours.onDark.mark} eyeOpacity={eyes} seed={1700} />
      </div>
      <Mark size={MARK} style={{ position: "absolute", inset: 0, opacity: plain }} />
    </div>
  );
  return (
    <TitleLockup
      mark={mark}
      markAt={S14.band}
      wordAt={S14.band + 6}
      categoryAt={at("close-category")}
      category="AI for plant operations"
      sub={{ text: LINES.find((l) => l.id === "close-url")!.text, at: at("close-url") }}
    />
  );
};
