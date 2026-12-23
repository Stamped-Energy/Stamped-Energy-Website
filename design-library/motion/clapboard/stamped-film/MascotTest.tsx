import { AbsoluteFill, useCurrentFrame } from "remotion";
import "./fonts";
import { FrameMascot, type MascotCue } from "./components/FrameMascot";
import { colours, fonts, plateShadow, type } from "./tokens";

/** Checkpoint 1 gate (PRODUCTION-PLAN section 6): the S11 activity arc at hero and answer sizes, on coral and canvas. */
const SCRIPT: MascotCue[] = [
  { frame: 0, mode: "ambient" },
  { frame: 39, mode: "listening" },
  { frame: 66, mode: "thinking" },
  { frame: 114, mode: "answering" },
  { frame: 150, mode: "success" },
];

const PHASES: [number, string][] = [
  [0, "ARRIVAL"], [39, "LISTENING"], [66, "THINKING"], [114, "ANSWERING"], [150, "SUCCESS"],
];

const Cell: React.FC<{ ground: string; size: number; label: string }> = ({ ground, size, label }) => (
  <div style={{ background: ground, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 32 }}>
    <div style={{ background: colours.surface, borderRadius: 6, boxShadow: plateShadow, width: 360, height: 360, display: "flex", alignItems: "center", justifyContent: "center" }}>
      <FrameMascot size={size} script={SCRIPT} arrive />
    </div>
    <div style={{ fontFamily: fonts.mono, fontSize: type.mono.size, letterSpacing: type.mono.tracking, color: ground === colours.coral ? colours.ink : colours.muted }}>
      {label}
    </div>
  </div>
);

export const MascotTest: React.FC = () => {
  const frame = useCurrentFrame();
  const phase = [...PHASES].reverse().find(([f]) => frame >= f)?.[1] ?? "";
  return (
    <AbsoluteFill style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr 1fr" }}>
      <Cell ground={colours.coral} size={160} label={`160 PX · ${phase}`} />
      <Cell ground={colours.canvas} size={160} label={`160 PX · ${phase}`} />
      <Cell ground={colours.coral} size={70} label={`70 PX · ${phase}`} />
      <Cell ground={colours.canvas} size={70} label={`70 PX · ${phase}`} />
    </AbsoluteFill>
  );
};
