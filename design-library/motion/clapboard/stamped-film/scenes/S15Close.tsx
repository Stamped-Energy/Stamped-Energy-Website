/**
 * S15 brand finale — black opens from the mascot's start point (camera.tsx matte from S14), mascot glides
 * into the mark slot, lockup settles, wink, plain logo (5.0 s / 150f). The old canvas → coral flood →
 * black triple flip is gone: one ground change only.
 */
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { FrameMascot, type MascotCue } from "../components/FrameMascot";
import { Mark } from "../components/Mark";
import { expoOut, fadeUp } from "../motion";
import { colours, fonts, type } from "../tokens";

export const MARK = 168;
const WORDMARK_GAP = 40;
/** Silhouette scale so FrameMascot body bbox matches Mark SVG in the 168px slot. */
const MASCOT_SILHOUETTE_SCALE = 1.08;
const CX = 960;

export const MARK_SLOT = {
  top: (1080 - MARK) / 2 - 24,
} as const;

const COPY = {
  wordmark: "Stamped",
  tagline: "Making industrial plants smarter.",
  url: "stamped.work",
} as const;

const T = {
  band: 0,
  glideStart: 2,
  land: 36,
  wordAt: 38,
  tagAt: 46,
  urlAt: 52,
  /** Wink as the mascot lands in the mark. The pose is 1.6 s and does not loop, so idle follows it. */
  wink: 36,
  winkEnd: 84,
  crossStart: 92,
  crossEnd: 100,
} as const;

const GLIDE_FROM = { dx: 520, dy: 360 };

const MASCOT_SCRIPT: MascotCue[] = [
  { frame: T.band, mode: "ambient" },
  { frame: T.wink, state: "wink" },
  { frame: T.winkEnd, state: "idle" },
];

export const S15Close: React.FC = () => {
  const frame = useCurrentFrame();

  const glideT = interpolate(frame, [T.glideStart, T.land], [0, 1], { easing: expoOut, extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const dx = interpolate(glideT, [0, 1], [GLIDE_FROM.dx, 0]);
  const dy = interpolate(glideT, [0, 1], [GLIDE_FROM.dy, 0]) + Math.sin(glideT * Math.PI) * -48;

  const cross = interpolate(frame, [T.crossStart, T.crossEnd], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const eyes = 1 - cross;
  const plain = cross;
  const mascotOp = 1 - cross;

  const lockupY = MARK_SLOT.top;
  const subY = lockupY + MARK + 56;

  return (
    <AbsoluteFill style={{ background: colours.greenBand }}>
      {glideT > 0.03 && glideT < 0.98 ? (
        <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
          <path
            d={`M ${CX + GLIDE_FROM.dx} ${MARK_SLOT.top + MARK / 2 + GLIDE_FROM.dy} Q ${CX + GLIDE_FROM.dx * 0.4} ${MARK_SLOT.top + MARK / 2 - 80} ${CX} ${MARK_SLOT.top + MARK / 2}`}
            fill="none"
            stroke={colours.coral}
            strokeWidth={2}
            opacity={0.18 * (1 - glideT)}
          />
        </svg>
      ) : null}

      <div
        style={{
          position: "absolute",
          left: CX,
          top: lockupY,
          transform: `translate(calc(-50% + ${dx}px), ${dy}px)`,
          display: "flex",
          alignItems: "center",
          gap: WORDMARK_GAP,
        }}
      >
        <div style={{ width: MARK, height: MARK, position: "relative", flexShrink: 0 }}>
          <div
            style={{
              position: "absolute",
              inset: 0,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              opacity: mascotOp,
            }}
          >
            <FrameMascot
              size={MARK}
              seed={3307}
              script={MASCOT_SCRIPT}
              bodyColour={colours.onDark.mark}
              eyeOpacity={eyes}
              style={{ transform: `scale(${MASCOT_SILHOUETTE_SCALE})`, transformOrigin: "center center" }}
            />
          </div>
          <Mark size={MARK} style={{ position: "absolute", inset: 0, opacity: plain, pointerEvents: "none" }} />
        </div>
        <div
          style={{
            fontFamily: fonts.display,
            fontSize: type.wordmark.size,
            fontWeight: type.wordmark.weight,
            letterSpacing: type.wordmark.tracking,
            lineHeight: 1,
            color: colours.onDark.wordmark,
            opacity: frame >= T.wordAt ? fadeUp(frame, T.wordAt).opacity : 0,
            whiteSpace: "nowrap",
          }}
        >
          {COPY.wordmark}
        </div>
      </div>

      <div
        style={{
          position: "absolute",
          left: CX,
          top: subY,
          transform: "translateX(-50%)",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
        }}
      >
        <div
          style={{
            width: "max-content",
            whiteSpace: "nowrap",
            fontFamily: fonts.display,
            fontSize: 34,
            fontWeight: 500,
            letterSpacing: "-0.02em",
            color: colours.onDark.tagline,
            ...fadeUp(frame, T.tagAt),
          }}
        >
          {COPY.tagline}
        </div>
        <div
          style={{
            width: "max-content",
            whiteSpace: "nowrap",
            marginTop: 16,
            fontFamily: fonts.mono,
            fontSize: 28,
            letterSpacing: "0.06em",
            color: colours.onDark.label,
            ...fadeUp(frame, T.urlAt),
          }}
        >
          {COPY.url}
        </div>
      </div>
    </AbsoluteFill>
  );
};