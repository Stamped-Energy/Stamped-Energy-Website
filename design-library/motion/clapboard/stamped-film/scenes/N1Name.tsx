import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { Mark } from "../components/Mark";
import { expoIn, expoOut } from "../motion";
import { colours, fonts, type } from "../tokens";

const MARK = 148;
const GAP = 36;
const WORD_SIZE = 160;
/** Rendered width of "Stamped" at WORD_SIZE; the lockup slides by half of WORD_W + GAP. */
const WORD_W = 704;
const SHIFT = (WORD_W + GAP) / 2;

const STAMP_IN = 6;
const IMPACT = 15;
const REVEAL_START = 19;
const REVEAL_END = 37;

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/** Dark-band name card. "Introducing" rises, the mark stamps down, Stamped slides out from behind it. */
export const N1Name: React.FC = () => {
  const f = useCurrentFrame();

  const intro = interpolate(f, [0, 16], [0, 1], { ...clamp, easing: expoOut });

  const fall = interpolate(f, [STAMP_IN, IMPACT], [0, 1], { ...clamp, easing: expoIn });
  const markScale = 1.9 - 0.9 * fall;
  const markOpacity = interpolate(f, [STAMP_IN, STAMP_IN + 4], [0, 1], clamp);
  const markRotate = -14 * (1 - fall);

  const ring = interpolate(f, [IMPACT, IMPACT + 18], [0, 1], { ...clamp, easing: expoOut });
  const ringOpacity = f < IMPACT ? 0 : 0.35 * (1 - ring);

  const reveal = interpolate(f, [REVEAL_START, REVEAL_END], [0, 1], { ...clamp, easing: expoOut });
  const rowShift = SHIFT * (1 - reveal);

  return (
    <AbsoluteFill style={{ background: colours.greenBand, alignItems: "center", justifyContent: "center" }}>
      <div style={{ position: "absolute", top: 380, height: 60, overflow: "hidden" }}>
        <div
          style={{
            fontFamily: fonts.display,
            fontSize: 44,
            fontWeight: 400,
            lineHeight: "60px",
            letterSpacing: "-0.01em",
            color: colours.onDark.tagline,
            opacity: intro,
            transform: `translateY(${(1 - intro) * 60}px)`,
          }}
        >
          Introducing
        </div>
      </div>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: GAP,
          marginTop: 72,
          transform: `translateX(${rowShift}px)`,
        }}
      >
        <div style={{ position: "relative", width: MARK, height: MARK, zIndex: 2 }}>
          <div
            style={{
              position: "absolute",
              inset: 0,
              borderRadius: "50%",
              border: `2px solid ${colours.onDark.wordmark}`,
              opacity: ringOpacity,
              transform: `scale(${1 + 0.9 * ring})`,
            }}
          />
          <div
            style={{
              opacity: markOpacity,
              transform: `rotate(${markRotate}deg) scale(${markScale})`,
            }}
          >
            <Mark size={MARK} />
          </div>
        </div>
        <div style={{ width: WORD_W, overflow: "hidden", marginLeft: -GAP, paddingLeft: GAP }}>
          <div
            style={{
              fontFamily: fonts.display,
              fontSize: WORD_SIZE,
              fontWeight: type.wordmark.weight,
              letterSpacing: type.wordmark.tracking,
              lineHeight: 1,
              whiteSpace: "nowrap",
              color: colours.onDark.wordmark,
              transform: `translateX(${-(WORD_W + GAP) * (1 - reveal)}px)`,
            }}
          >
            Stamped
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
