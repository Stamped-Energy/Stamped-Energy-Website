import { useCurrentFrame } from "remotion";
import { fadeUp } from "../motion";
import { colours, fonts, type } from "../tokens";

/** Number-led stat lockup: mono qualifier, big number, label. Fades up as one block. */
export const StatBlock: React.FC<{
  qualifier: string;
  number: string;
  label: string;
  enter: number;
  /** Override mono qualifier size (default type.mono.size). */
  qualifierFontSize?: number;
  /** Qualifier colour (default coral700; use ink on canvas for contrast). */
  qualifierColour?: string;
}> = ({ qualifier, number, label, enter, qualifierFontSize, qualifierColour }) => {
  const frame = useCurrentFrame();
  const qualSize = qualifierFontSize ?? type.mono.size;
  const qualCol = qualifierColour ?? colours.coral700;
  return (
    <div style={{ ...fadeUp(frame, enter), display: "flex", flexDirection: "column", gap: 20 }}>
      <div style={{ fontFamily: fonts.mono, fontSize: qualSize, letterSpacing: type.mono.tracking, color: qualCol }}>{qualifier}</div>
      <div style={{ fontFamily: fonts.display, fontSize: type.stat.size, fontWeight: type.stat.weight, letterSpacing: type.stat.tracking, lineHeight: type.stat.lineHeight, color: colours.ink }}>{number}</div>
      <div style={{ fontFamily: fonts.display, fontSize: type.statLabel.size, fontWeight: type.statLabel.weight, letterSpacing: type.statLabel.tracking, lineHeight: type.statLabel.lineHeight, color: colours.ink, whiteSpace: "nowrap" }}>{label}</div>
    </div>
  );
};
