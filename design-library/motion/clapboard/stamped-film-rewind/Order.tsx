/**
 * The climax: the v1 order question (S11aOrderFeasibility), redrawn at film scale.
 * Ask, "not with this plan", the schedule moves, a held silence, "Yes", send.
 */
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { Cursor } from "../stamped-film/components/Cursor";
import { easeInOut, expoOut, progress } from "../stamped-film/motion";
import { colours as c } from "../stamped-film/tokens";
import { mono, sans } from "../stamped-film-v2/fonts";
import { clamp, label, Slam, typed } from "./ui";

export const ORDER = { no: 152, move: 204, yes: 300, back: 352, click: 408 } as const;

const PROMPT = "Can we take 18,000 axle shafts for Friday dispatch alongside current orders?";
const LANES = ["Press line 1", "Heat treat 2", "Moulding cell 4"];
const laneTop = (i: number) => 400 + i * 138;
const DEADLINE = 1560;

/** [lane, label, x before, width before, x after, width after, new order] */
const BLOCKS: [number, string, number, number, number, number, boolean][] = [
  [0, "#412", 420, 310, 420, 310, false],
  [0, "#418", 850, 290, 742, 290, false],
  [0, "18,000 shafts", 1152, 620, 1044, 500, true],
  [1, "#412", 420, 270, 420, 270, false],
  [1, "#421", 860, 330, 702, 330, false],
  [1, "18,000 · 22:00", 1202, 560, 1064, 470, true],
  [2, "#418", 420, 300, 420, 300, false],
  [2, "#421", 760, 300, 760, 300, false],
  [2, "#412", 1110, 260, 1110, 260, false],
];

export const Order: React.FC = () => {
  const f = useCurrentFrame();
  const move = progress(f, ORDER.move, 62, easeInOut);
  const solved = f >= ORDER.back;
  const sent = f >= ORDER.click + 3;
  const late = f >= ORDER.no && move < 0.9;
  const shake = f >= ORDER.no && f < ORDER.no + 10 ? Math.sin(f * 3) * (ORDER.no + 10 - f) * 1.6 : 0;
  const dim = interpolate(f, [ORDER.yes - 34, ORDER.yes - 20], [1, 0.25], clamp);
  return (
    <AbsoluteFill style={{ background: c.greenBand, fontFamily: sans, color: c.onDark.wordmark }}>
      <AbsoluteFill style={{ opacity: solved ? 1 : dim, transform: `translateX(${shake}px) scale(${1 + 0.025 * move})` }}>
        <div style={{ position: "absolute", left: 140, top: 64, width: 1640, fontSize: 66, fontWeight: 600, letterSpacing: "-0.025em", lineHeight: 1.14 }}>
          {typed(PROMPT, f, 6, 0.95)}
          <span style={{ color: c.coral, opacity: f < 100 && f % 20 < 10 ? 1 : 0 }}>|</span>
        </div>
        <div style={{ opacity: progress(f, 92, 14, expoOut) }}>
          {["WED", "THU", "FRI"].map((d, i) => (
            <div key={d} style={{ ...label, position: "absolute", left: 420 + i * 390, top: 352, color: c.onDark.label }}>
              {d}
            </div>
          ))}
          {LANES.map((n, i) => (
            <div key={n}>
              <div style={{ position: "absolute", left: 140, top: laneTop(i) + 38, fontSize: 34, fontWeight: 500 }}>{n}</div>
              <div style={{ position: "absolute", left: 404, top: laneTop(i), width: 1390, height: 120, borderRadius: 12, background: "rgba(255,255,255,0.06)" }} />
            </div>
          ))}
          {BLOCKS.map(([lane, name, x0, w0, x1, w1, isNew], i) => {
            const enter = isNew ? progress(f, 112 + lane * 8, 14, expoOut) : 1;
            const x = x0 + (x1 - x0) * move;
            const w = w0 + (w1 - w0) * move;
            const over = Math.max(0, x + w - DEADLINE);
            return (
              <div key={i} style={{ position: "absolute", left: x, top: laneTop(lane) + 16 - (1 - enter) * 70, width: w, height: 88, borderRadius: 10, overflow: "hidden", opacity: enter, background: isNew ? (solved ? c.success : c.coral) : "#2B3430", display: "flex", alignItems: "center", paddingLeft: 22, boxSizing: "border-box", fontSize: 32, fontWeight: 600, whiteSpace: "nowrap" }}>
                {name}
                {over > 0 ? <div style={{ position: "absolute", right: 0, top: 0, bottom: 0, width: over, background: "repeating-linear-gradient(-45deg, #7A1A10, #7A1A10 10px, #C2361F 10px, #C2361F 20px)" }} /> : null}
              </div>
            );
          })}
          <div style={{ position: "absolute", left: DEADLINE, top: 370, height: 446, width: 5, background: late ? c.coral : "#fff" }} />
          <div style={{ ...label, position: "absolute", left: DEADLINE + 18, top: 352, color: late ? c.coral : c.onDark.wordmark }}>FRI 16:00</div>
        </div>

        {f >= ORDER.no && f < ORDER.move + 20 ? (
          <div style={{ position: "absolute", left: 140, top: 830, opacity: 1 - progress(f, ORDER.move, 18, expoOut) }}>
            <Slam at={ORDER.no} size={76} color={c.coral}>Not with this plan.</Slam>
            <Slam at={ORDER.no + 16} size={44} color={c.onDark.tagline}>Press line 1 is 9.5 h over. Friday is missed.</Slam>
          </div>
        ) : null}
        {f >= ORDER.move + 10 && !solved ? (
          <Slam at={ORDER.move + 10} size={52} color={c.onDark.tagline} style={{ position: "absolute", left: 140, top: 850 }}>
            Trying another schedule on the model…
          </Slam>
        ) : null}

        {solved ? (
          <div style={{ position: "absolute", left: 140, top: 832, width: 1640, display: "flex", alignItems: "center", gap: 70, opacity: progress(f, ORDER.back, 10, expoOut) }}>
            {[
              ["18,000", "good parts"],
              ["0", "orders delayed"],
              ["2", "schedule changes"],
            ].map(([v, k]) => (
              <div key={k}>
                <div style={{ fontSize: 76, fontWeight: 600, color: "#5FD39B" }}>{v}</div>
                <div style={{ fontFamily: mono, fontSize: 26, color: c.onDark.label }}>{k}</div>
              </div>
            ))}
            <div style={{ marginLeft: "auto", background: sent ? c.success : c.coral, borderRadius: 14, padding: "28px 48px", fontSize: 44, fontWeight: 600, color: "#fff" }}>
              {sent ? "✓ Sent to planner" : "Send plan to planner"}
            </div>
          </div>
        ) : null}
        <div style={{ ...label, position: "absolute", right: 140, top: 310, color: c.onDark.label, fontSize: 22 }}>Illustrative</div>
      </AbsoluteFill>

      {f >= ORDER.yes && f < ORDER.back ? (
        <AbsoluteFill style={{ background: c.success, justifyContent: "center", alignItems: "center" }}>
          <div style={{ fontSize: 480, fontWeight: 600, letterSpacing: "-0.05em", lineHeight: 1, marginBottom: 90, color: "#fff", transform: `scale(${1.3 - 0.3 * progress(f, ORDER.yes, 9, expoOut)})` }}>Yes.</div>
        </AbsoluteFill>
      ) : null}
      {solved ? <Cursor scale={3} keyframes={[{ at: ORDER.back + 20, x: 1100, y: 1000 }, { at: ORDER.click - 4, x: 1600, y: 885 }]} clickFrame={ORDER.click} /> : null}
    </AbsoluteFill>
  );
};
