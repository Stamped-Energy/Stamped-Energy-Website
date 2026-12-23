import { AbsoluteFill, useCurrentFrame } from "remotion";
import { StatBlock } from "../components/StatBlock";
import { fadeUp } from "../motion";
import { LINES, SCENES } from "../timing";
import { colours, fonts, frame as F, type } from "../tokens";

const at = (id: string) => LINES.find((l) => l.id === id)!.start - SCENES.S12.from;
export const S12_STATS = [at("stat-1"), at("stat-2")];

export const S12Numbers: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: colours.canvas, padding: `0 ${F.marginX}px`, justifyContent: "center" }}>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 96, marginTop: -40 }}>
        <StatBlock qualifier="UPWARDS OF" number="30%" label="fewer rejections" enter={at("stat-1")} />
        <StatBlock qualifier="UPWARDS OF" number="10%" label="lower energy costs" enter={at("stat-2")} />
      </div>
      <div style={{ position: "absolute", left: F.marginX, bottom: 120, fontFamily: fonts.mono, fontSize: type.mono.size, letterSpacing: type.mono.tracking, color: colours.muted, ...fadeUp(frame, at("attribution")) }}>
        {LINES.find((l) => l.id === "attribution")!.text}
      </div>
    </AbsoluteFill>
  );
};
