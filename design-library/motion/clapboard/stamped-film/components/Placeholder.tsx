import { AbsoluteFill } from "remotion";
import { colours, fonts, type } from "../tokens";

/** Labelled grey plate for media that has not arrived (PRODUCTION-PLAN section 10). Never in a delivered file. */
export const Placeholder: React.FC<{ label: string }> = ({ label }) => (
  <AbsoluteFill
    data-placeholder={label}
    style={{ background: "#CFCFCB", alignItems: "center", justifyContent: "center", padding: 128 }}
  >
    <div style={{ border: `2px dashed ${colours.ink2}`, padding: "32px 48px", maxWidth: 1400 }}>
      <div style={{ fontFamily: fonts.mono, fontSize: type.mono.size, letterSpacing: type.mono.tracking, color: colours.ink2, textAlign: "center", lineHeight: 1.6 }}>
        PLACEHOLDER · {label}
      </div>
    </div>
  </AbsoluteFill>
);
