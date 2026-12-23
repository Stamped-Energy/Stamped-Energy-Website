/**
 * SceneSlot — labelled placeholder for parallel scene builds (never ships in final MP4).
 */
import { AbsoluteFill } from "remotion";
import type { SceneId } from "../timing";
import { colours, fonts, type } from "../tokens";

export const SceneSlot: React.FC<{ id: SceneId; note?: string }> = ({ id, note }) => (
  <AbsoluteFill style={{ background: colours.canvas, alignItems: "center", justifyContent: "center" }}>
    <div style={{ textAlign: "center", padding: 48 }}>
      <div
        style={{
          fontFamily: fonts.mono,
          fontSize: type.mono.size,
          letterSpacing: type.mono.tracking,
          color: colours.muted,
          marginBottom: 16,
        }}
      >
        SCENE SLOT
      </div>
      <div
        style={{
          fontFamily: fonts.display,
          fontSize: 72,
          fontWeight: 500,
          color: colours.ink,
          letterSpacing: "-0.03em",
        }}
      >
        {id}
      </div>
      {note && (
        <div style={{ fontFamily: fonts.body, fontSize: type.bodyMin.size, color: colours.ink2, marginTop: 24 }}>
          {note}
        </div>
      )}
    </div>
  </AbsoluteFill>
);