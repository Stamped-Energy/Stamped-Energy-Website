/**
 * Dev still route — one primitive per composition for `npx remotion still`.
 */
import { AbsoluteFill } from "remotion";
import { BlankCardShell } from "./components/BlankCardShell";
import { Cursor } from "./components/Cursor";
import { LimitBar } from "./components/LimitBar";
import { MarkerStroke } from "./components/MarkerStroke";
import { OrbitingChips } from "./components/OrbitingChips";
import { ReactiveMargins } from "./components/ReactiveMargins";
import { colours, fonts, frame, type } from "./tokens";

export type PrimitiveId =
  | "blank-card"
  | "cursor"
  | "limit-bar"
  | "marker"
  | "margins"
  | "chips";

export const PrimitiveShowcase: React.FC<{ primitive: PrimitiveId }> = ({ primitive }) => {
  switch (primitive) {
    case "blank-card":
      return (
        <AbsoluteFill>
          <BlankCardShell width={1240} height={620} ground="canvas" settleStart={0} />
          <ReactiveMargins pulseFrame={45} />
        </AbsoluteFill>
      );
    case "cursor":
      return (
        <AbsoluteFill style={{ background: colours.canvas }}>
          <BlankCardShell width={900} height={400}>
            <div style={{ padding: 48, fontFamily: fonts.display, fontSize: type.cardTitle.size, color: colours.ink }}>
              Approve 395 kW
            </div>
          </BlankCardShell>
          <Cursor
            keyframes={[
              { at: 0, x: 200, y: 400 },
              { at: 40, x: 820, y: 520 },
            ]}
            clickFrame={42}
          />
        </AbsoluteFill>
      );
    case "limit-bar":
      return (
        <AbsoluteFill style={{ background: colours.coral, alignItems: "center", justifyContent: "center" }}>
          <div style={{ width: 720, padding: 48, background: colours.surface, borderRadius: 6, border: `1px solid ${colours.border}` }}>
            <LimitBar width={624} drawStart={8} needleStart={50} />
          </div>
        </AbsoluteFill>
      );
    case "marker":
      return (
        <AbsoluteFill style={{ background: colours.canvas, alignItems: "center", justifyContent: "center" }}>
          <div style={{ width: 600, textAlign: "center" }}>
            <div style={{ fontFamily: fonts.display, fontSize: 48, color: colours.ink, marginBottom: 24 }}>costs trial batches</div>
            <MarkerStroke variant="underline" width={420} colour="coral" drawStart={12} />
            <MarkerRow />
          </div>
        </AbsoluteFill>
      );
    case "margins":
      return (
        <AbsoluteFill style={{ background: colours.canvas }}>
          <ReactiveMargins pulseFrame={30} />
          <BlankCardShell width={1100} height={560} settleStart={0} />
        </AbsoluteFill>
      );
    case "chips":
      return (
        <AbsoluteFill style={{ background: colours.canvas }}>
          <OrbitingChips
            centreX={frame.width / 2}
            centreY={frame.height / 2}
            chips={[
              { label: "PLC logs", dot: "success" },
              { label: "Lab sheets", dot: "coral" },
              { label: "✓ In spec", dot: "success" },
              { label: "Heater log", dot: "warning" },
            ]}
            start={10}
            edgePeek={{ width: 480, height: 120, blurPx: 8, opacity: 0.14 }}
          />
          <div
            style={{
              position: "absolute",
              left: frame.marginX,
              right: frame.marginX,
              top: frame.height / 2 - 40,
              textAlign: "center",
              fontFamily: fonts.display,
              fontSize: type.kicker.size,
              color: colours.ink,
            }}
          >
            Physics-based models of all your process lines.
          </div>
        </AbsoluteFill>
      );
    default:
      return <AbsoluteFill style={{ background: colours.canvas }} />;
  }
};

const MarkerRow: React.FC = () => (
  <div style={{ display: "flex", gap: 48, justifyContent: "center", marginTop: 64 }}>
    <MarkerStroke variant="loop" width={120} height={80} drawStart={20} />
    <MarkerStroke variant="corner-tick" width={80} height={80} drawStart={28} />
  </div>
);