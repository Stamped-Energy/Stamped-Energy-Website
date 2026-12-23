/**
 * Four look frames for the v2 film, one per composition frame, for approval before any animation.
 * Script: stamped/launch-video/iterations/v2/SCRIPT.md
 */
import { AbsoluteFill, OffthreadVideo, useCurrentFrame } from "remotion";
import { Mark } from "../stamped-film/components/Mark";
import { hasMedia, mediaSrc } from "../stamped-film/media";
import { colours as c } from "../stamped-film/tokens";
import { mono, sans } from "./fonts";

const label: React.CSSProperties = { fontFamily: mono, fontSize: 24, letterSpacing: "0.04em", color: c.muted };
const card: React.CSSProperties = { background: c.surface, border: `1px solid ${c.border}`, borderRadius: 10 };

/** Scene 1: plant noise. */
const ALERTS = [
  { who: "BILLET HEATER · LINE 1", text: "Billets leaving the heater hot", x: 140, y: 150 },
  { who: "COMPRESSED AIR · HEADER", text: "Line pressure falling slowly", x: 1030, y: 300 },
  { who: "PRESS LINE 2", text: "Cycle time creeping up", x: 300, y: 560 },
  { who: "HEAT TREAT · FURNACE 2", text: "Furnace holding the last recipe", x: 900, y: 760 },
];
const Alerts: React.FC = () => (
  <AbsoluteFill style={{ background: c.greenBand }}>
    {hasMedia("forge") ? (
      <OffthreadVideo src={mediaSrc("forge")} muted style={{ width: "100%", height: "100%", objectFit: "cover", opacity: 0.65 }} />
    ) : null}
    {ALERTS.map((a) => (
      <div key={a.text} style={{ ...card, position: "absolute", left: a.x, top: a.y, width: 760, padding: "30px 36px", borderLeft: `8px solid ${c.coral}`, boxShadow: "0 24px 60px rgba(0,0,0,.45)" }}>
        <div style={label}>{a.who}</div>
        <div style={{ fontFamily: sans, fontSize: 46, fontWeight: 500, color: c.ink, marginTop: 10, whiteSpace: "nowrap" }}>{a.text}</div>
      </div>
    ))}
  </AbsoluteFill>
);

/** Scene 2: the investor deck's "loss nobody is studying" chart. */
const Problem: React.FC = () => (
  <AbsoluteFill style={{ background: c.canvas, fontFamily: sans, color: c.ink }}>
    <div style={{ position: "absolute", left: 140, top: 120, width: 1500, fontSize: 72, fontWeight: 500, letterSpacing: "-0.02em", lineHeight: 1.12 }}>
      A plant runs more machines and processes than its engineers can study.
    </div>
    <div style={{ position: "absolute", left: 140, top: 320, fontSize: 44, color: c.ink2 }}>So whatever meets the standard is left as it is.</div>
    <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
      <rect x={140} y={540} width={1640} height={250} fill={c.coral100} opacity={0.55} />
      <line x1={140} x2={1780} y1={540} y2={540} stroke={c.ink2} strokeWidth={2.5} strokeDasharray="12 10" />
      <path d="M140 790 H470 L490 866 L510 790 H1240 V560 C1420 566 1600 730 1780 820" fill="none" stroke={c.ink} strokeWidth={5} />
      <line x1={860} x2={860} y1={784} y2={866} stroke={c.coral} strokeWidth={8} />
      <g style={{ fontFamily: mono, fontSize: 26, fill: c.ink2 }}>
        <text x={140} y={518}>best the line can do</text>
        <text x={620} y={675} style={{ fill: c.coral700, fontSize: 34 }}>loss nobody is studying</text>
        <text x={140} y={832}>meets the standard</text>
        <text x={490} y={910} textAnchor="middle">something broke</text>
        <text x={860} y={910} textAnchor="middle">found at inspection</text>
        <text x={1240} y={910} textAnchor="middle">a project starts</text>
        <text x={1640} y={700}>drift</text>
      </g>
    </svg>
    <div style={{ ...label, position: "absolute", right: 140, bottom: 72 }}>Illustrative</div>
  </AbsoluteFill>
);

/** Scene 6a: an agent, its figure, and the change it proposes. */
const Agent: React.FC = () => (
  <AbsoluteFill style={{ background: c.canvas, fontFamily: sans, color: c.ink }}>
    <div style={{ position: "absolute", left: 140, top: 150, width: 700 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
        <div style={{ width: 16, height: 16, borderRadius: 8, background: c.coral }} />
        <div style={{ ...label, fontSize: 30, color: c.coral700 }}>Quality agent</div>
      </div>
      <div style={{ fontSize: 66, fontWeight: 500, letterSpacing: "-0.02em", lineHeight: 1.1, marginTop: 26 }}>Scrap caught while the run can still change</div>
      <div style={{ fontSize: 40, color: c.ink2, marginTop: 90 }}>Up to</div>
      <div style={{ fontSize: 230, fontWeight: 500, letterSpacing: "-0.05em", lineHeight: 0.95 }}>40%</div>
      <div style={{ fontSize: 56, fontWeight: 500 }}>less scrap</div>
      <div style={{ ...label, fontSize: 28, color: c.ink2, marginTop: 26 }}>Seen across plants using Stamped.</div>
    </div>
    <div style={{ ...card, position: "absolute", left: 920, top: 170, width: 860, padding: 52, borderTop: `5px solid ${c.coral}`, boxShadow: "0 20px 50px rgba(32,32,32,.08)" }}>
      <div style={label}>PRESS LINE 1 · BILLET HEATER</div>
      <div style={{ fontSize: 46, fontWeight: 600, marginTop: 14 }}>Billet heater, press line 1</div>
      <div style={{ fontSize: 30, color: c.ink2, lineHeight: 1.4, marginTop: 16 }}>Billets are leaving 25 °C hot, so this shift is heading for overheating scrap.</div>
      <div style={{ ...label, marginTop: 40 }}>PRESCRIBED CHANGE</div>
      <div style={{ fontSize: 44, fontWeight: 500, marginTop: 10 }}>
        Induction power 410 <span style={{ color: c.coral }}>→</span> 395 kW
      </div>
      <div style={{ display: "flex", gap: 70, marginTop: 36, paddingTop: 30, borderTop: `1px solid ${c.border}` }}>
        {[
          ["Scrap · est.", "2.8% → 1.3%"],
          ["Energy per good part", "6% lower"],
        ].map(([k, v]) => (
          <div key={k}>
            <div style={label}>{k}</div>
            <div style={{ fontSize: 42, fontWeight: 600, marginTop: 8 }}>{v}</div>
          </div>
        ))}
      </div>
      <div style={{ display: "flex", gap: 20, marginTop: 44 }}>
        <div style={{ background: c.coral, color: "#fff", fontSize: 32, fontWeight: 600, padding: "20px 38px", borderRadius: 8 }}>Approve 395 kW</div>
        <div style={{ border: `1px solid ${c.borderStrong}`, fontSize: 32, fontWeight: 500, padding: "20px 38px", borderRadius: 8 }}>Evidence</div>
      </div>
    </div>
    <div style={{ ...label, position: "absolute", right: 140, bottom: 72 }}>Demo plant, sample data</div>
  </AbsoluteFill>
);

/** Scene 7: a plant decision tried on the twin. */
const Decision: React.FC = () => (
  <AbsoluteFill style={{ background: c.greenBand, fontFamily: sans, color: c.onDark.wordmark }}>
    <div style={{ position: "absolute", left: 140, top: 110, display: "flex", alignItems: "center", gap: 24 }}>
      <Mark size={56} />
      <div style={{ fontSize: 66, fontWeight: 500, letterSpacing: "-0.02em" }}>Try any plant decision before committing.</div>
    </div>
    <div style={{ ...card, position: "absolute", left: 140, top: 260, width: 1640, height: 700, color: c.ink }}>
      <div style={{ padding: "40px 56px 0", fontSize: 46, fontWeight: 600 }}>Can we take the rush order?</div>
      <div style={{ padding: "8px 56px 0", fontSize: 30, color: c.ink2 }}>40,000 parts for 18 Dec, without delaying the orders already booked.</div>
      <svg width={1640} height={400} style={{ display: "block", marginTop: 20 }}>
        <line x1={80} x2={1560} y1={350} y2={350} stroke={c.borderStrong} strokeWidth={2} />
        <line x1={80} x2={1560} y1={130} y2={130} stroke={c.borderStrong} strokeWidth={2} strokeDasharray="10 10" />
        <line x1={980} x2={980} y1={40} y2={350} stroke={c.ink} strokeWidth={2.5} strokeDasharray="8 8" />
        <path d="M80 350 L520 250 L800 130" fill="none" stroke={c.success} strokeWidth={7} />
        <path d="M80 350 L1360 130" fill="none" stroke={c.faint} strokeWidth={5} />
        <circle cx={800} cy={130} r={13} fill={c.success} />
        <circle cx={1360} cy={130} r={11} fill={c.faint} />
        <g style={{ fontFamily: mono, fontSize: 26, fill: c.ink2 }}>
          <text x={80} y={118}>40,000</text>
          <text x={998} y={60}>Ship 18 Dec</text>
          <text x={800} y={96} textAnchor="middle" style={{ fill: c.success }}>done 17 Dec</text>
          <text x={1360} y={96} textAnchor="middle">done 21 Dec</text>
          <text x={80} y={388}>10 Dec</text>
        </g>
      </svg>
      <div style={{ display: "flex", gap: 24, padding: "24px 56px 0", fontSize: 30 }}>
        <div style={{ flex: 1, background: "#EAF6F0", borderRadius: 8, padding: "20px 28px" }}>
          <b>Yes, on 17 Dec.</b> Move a batch to Press line 2.
        </div>
        <div style={{ flex: 1, background: "#F2F2EF", borderRadius: 8, padding: "20px 28px" }}>
          <b>Current schedule:</b> misses by three days.
        </div>
      </div>
    </div>
    <div style={{ ...label, position: "absolute", right: 140, bottom: 52, color: c.onDark.label }}>Illustrative</div>
  </AbsoluteFill>
);

const FRAMES = [Alerts, Problem, Agent, Decision];
export const V2_STILL_COUNT = FRAMES.length;

export const V2Stills: React.FC = () => {
  const Still = FRAMES[useCurrentFrame()] ?? Alerts;
  return <Still />;
};
