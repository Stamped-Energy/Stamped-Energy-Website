import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Grain } from "../components/Grain";
import { colours, fonts } from "../tokens";

/**
 * Continuous shift note, cropped past every edge.
 * The camera cuts to the clause we want read. That clause is white and fully inside the frame.
 * The rest of the note stays dark. The ground changes with each cut.
 */
const FONT = 112;
const LINE = 150;
/** Every white clause starts at this x inside the note, so the camera can centre it. */
const MARK_X = 980;

type Row = { text?: string; before?: string; mark?: string; after?: string };

const ROWS: Row[] = [
  { text: "Can we take 18,000 shafts for Friday dispatch and still" },
  { text: "Billets left hot on H1 and the coil is still up from" },
  { before: "so", mark: "What if you could", after: " try the next heat lower" },
  { text: "Lab result is still out so hold the batch or send it on" },
  { before: "and", mark: "test a decision", after: " while the parts are still here" },
  { text: "Warpage has to stay inside the spec or the lot is scrap" },
  { before: "it", mark: "before the plant makes it", after: " and the heat is already spent" },
  { text: "Someone still has to sign the shift note before midnight" },
];

const BEATS: { until: number; mark: string; bg: string; row: number; markW: number }[] = [
  { until: 36, mark: "What if you could", bg: "#F75440", row: 2, markW: 980 },
  { until: 72, mark: "test a decision", bg: "#C2361F", row: 4, markW: 860 },
  { until: 108, mark: "before the plant makes it", bg: "#3E6B4F", row: 6, markW: 1420 },
];

const CLEAN = 108;

export const N2QuestionWall: React.FC = () => {
  const f = useCurrentFrame();
  if (f >= CLEAN) return <CleanLine />;
  const beat = BEATS.find((b) => f < b.until) ?? BEATS[BEATS.length - 1];
  const x = 960 - (MARK_X + beat.markW / 2);
  const y = 520 - (beat.row * LINE + FONT * 0.45);
  return (
    <AbsoluteFill style={{ background: beat.bg, overflow: "hidden" }}>
      <div style={{ position: "absolute", left: 0, top: 0, width: 3600, transform: `translate(${x}px, ${y}px)` }}>
        <div
          style={{
            position: "absolute",
            left: -800,
            top: -400,
            width: 4200,
            height: 2200,
            backgroundImage:
              "repeating-linear-gradient(90deg, transparent 0 78px, rgba(20,20,20,0.13) 78px 79px)",
          }}
        />
        {ROWS.map((row, i) => (
          <div
            key={i}
            style={{
              position: "absolute",
              left: row.mark ? 0 : -260,
              top: i * LINE,
              fontFamily: fonts.display,
              fontSize: FONT,
              fontWeight: 500,
              letterSpacing: "-0.034em",
              whiteSpace: "nowrap",
              color: "#1A1A1A",
            }}
          >
            {row.mark ? (
              <>
                <span style={{ display: "inline-block", width: MARK_X, textAlign: "right", paddingRight: 16 }}>
                  {row.before}
                </span>
                <span style={{ color: row.mark === beat.mark ? "#F4F2EE" : "#1A1A1A" }}>{row.mark}</span>
                <span> {row.after}</span>
              </>
            ) : (
              row.text
            )}
          </div>
        ))}
        <svg width="640" height="140" style={{ position: "absolute", left: 40, top: 1120, overflow: "visible" }}>
          <path
            d="M12 90 L 70 30 L 130 100 L 210 24 L 290 96 L 390 28 L 480 88"
            fill="none"
            stroke="#141414"
            strokeWidth="16"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>
      <Grain opacity={0.03} />
    </AbsoluteFill>
  );
};

const CleanLine: React.FC = () => (
  <AbsoluteFill style={{ background: colours.canvas, alignItems: "center", justifyContent: "center" }}>
    <div
      style={{
        width: 1560,
        textAlign: "center",
        fontFamily: fonts.display,
        fontSize: 76,
        fontWeight: 500,
        letterSpacing: "-0.03em",
        lineHeight: 1.16,
        color: colours.ink,
      }}
    >
      What if you could test a decision
      <br />
      before the plant makes it.
    </div>
  </AbsoluteFill>
);
