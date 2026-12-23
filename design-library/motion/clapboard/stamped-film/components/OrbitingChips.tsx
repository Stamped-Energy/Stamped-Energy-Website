/**
 * OrbitingChips — Granola-style floating micro-chips, inline badges, and blurred UI edge-peeks.
 */
import { interpolate, useCurrentFrame } from "remotion";
import { colours, fonts, type } from "../tokens";
import {
  computeChipPosition,
  FRAME_SAFE_MARGIN,
  type ChipBBox,
  type TextAvoidRect,
  assertChipsInSafeArea,
  chipBboxInsideSafeArea,
  clampToSafeArea,
  resolveChipPosition,
} from "./chipLayout";

export type { ChipBBox, TextAvoidRect };
export {
  FRAME_SAFE_MARGIN,
  assertChipsInSafeArea,
  chipBboxInsideSafeArea,
  clampToSafeArea,
  resolveChipPosition,
  computeChipPosition,
};

export interface ChipSpec {
  label: string;
  dot?: "success" | "coral" | "warning" | "muted";
}

export interface OrbitingChipsProps {
  chips: ChipSpec[];
  centreX: number;
  centreY: number;
  radius?: number;
  inline?: boolean;
  start?: number;
  staggerMs?: number;
  edgePeek?: { width: number; height: number; blurPx?: number; opacity?: number };
  chipFontSize?: number;
  chipReadable?: boolean;
  avoidRects?: TextAvoidRect[];
  clearance?: number;
  chipHalfWidth?: number;
  chipHalfHeight?: number;
  settleInlineFrame?: number;
  inlineRowY?: number;
  /** @deprecated use inlineGap — kept for orbit blend target only */
  inlinePitch?: number;
  inlineGap?: number;
}

const dotColour = (d: ChipSpec["dot"]) => {
  switch (d) {
    case "success":
      return colours.success;
    case "coral":
      return colours.coral;
    case "warning":
      return colours.warning;
    default:
      return colours.muted;
  }
};

const chipStyle = (chip: ChipSpec, chipFontSize: number, chipReadable: boolean): React.CSSProperties => ({
  display: "flex",
  alignItems: "center",
  gap: 8,
  padding: "10px 16px",
  background: colours.surface,
  border: `1px solid ${colours.border}`,
  borderRadius: 999,
  boxShadow: "0 2px 8px rgba(32,32,32,.06)",
  fontFamily: chipReadable ? fonts.body : fonts.mono,
  fontSize: chipFontSize,
  letterSpacing: chipReadable ? 0 : type.monoSm.tracking,
  color: colours.ink,
  textTransform: chipReadable ? "none" : "uppercase",
  whiteSpace: "nowrap",
});

export const OrbitingChips: React.FC<OrbitingChipsProps> = ({
  chips,
  centreX,
  centreY,
  radius = 320,
  inline = false,
  start = 0,
  staggerMs = 80,
  edgePeek,
  chipFontSize = type.monoSm.size,
  chipReadable = false,
  avoidRects = [],
  clearance = 32,
  chipHalfWidth,
  chipHalfHeight,
  settleInlineFrame,
  inlineRowY,
  inlinePitch = 200,
  inlineGap = 16,
}) => {
  const frame = useCurrentFrame();
  const halfW = chipHalfWidth ?? Math.max(80, chipFontSize * 4.8);
  const halfH = chipHalfHeight ?? Math.max(24, chipFontSize * 1.15);
  const settle = inline ? 0 : settleInlineFrame ?? Number.POSITIVE_INFINITY;
  const blend = Math.min(1, Math.max(0, (frame - (settle - 14)) / 14));
  const useInline = inline || frame >= settle;

  return (
    <>
      {edgePeek && (
        <div
          style={{
            position: "absolute",
            left: centreX - edgePeek.width / 2,
            top: centreY - edgePeek.height / 2,
            width: edgePeek.width,
            height: edgePeek.height,
            borderRadius: 8,
            border: `1px solid ${colours.border}`,
            background: colours.surface,
            opacity: edgePeek.opacity ?? 0.12,
            filter: `blur(${edgePeek.blurPx ?? 6}px)`,
          }}
        />
      )}
      {useInline && blend >= 1 ? (
        <div
          style={{
            position: "absolute",
            left: centreX,
            top: inlineRowY ?? centreY,
            transform: "translate(-50%, -50%)",
            display: "flex",
            flexDirection: "row",
            gap: inlineGap,
            justifyContent: "center",
            alignItems: "center",
          }}
        >
          {chips.map((chip, i) => {
            const appear = start + Math.round((i * staggerMs * 30) / 1000);
            const op = interpolate(frame, [appear, appear + 8], [0, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            });
            return (
              <div key={chip.label} style={{ ...chipStyle(chip, chipFontSize, chipReadable), opacity: op }}>
                {chip.dot && (
                  <span
                    style={{
                      width: 8,
                      height: 8,
                      borderRadius: "50%",
                      background: dotColour(chip.dot),
                      flexShrink: 0,
                    }}
                  />
                )}
                {chip.label}
              </div>
            );
          })}
        </div>
      ) : (
        chips.map((chip, i) => {
          const appear = start + Math.round((i * staggerMs * 30) / 1000);
          const op = interpolate(frame, [appear, appear + 8], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          });
          const { x, y } = computeChipPosition(frame, i, chips.length, {
            centreX,
            centreY,
            radius,
            avoidRects,
            clearance,
            settleInlineFrame: settle,
            inlineRowY,
            inlinePitch,
            halfW,
            halfH,
          });

          return (
            <div
              key={chip.label}
              style={{
                position: "absolute",
                left: x,
                top: y,
                transform: "translate(-50%, -50%)",
                opacity: op,
                ...chipStyle(chip, chipFontSize, chipReadable),
              }}
            >
              {chip.dot && (
                <span
                  style={{
                    width: 8,
                    height: 8,
                    borderRadius: "50%",
                    background: dotColour(chip.dot),
                    flexShrink: 0,
                  }}
                />
              )}
              {chip.label}
            </div>
          );
        })
      )}
    </>
  );
};