/** New scenes for the four-agent cut of the client final. Same tokens and faces as v1. */
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { MarkerStroke } from "../stamped-film/components/MarkerStroke";
import { expoIn, expoOut, fadeUp, progress, sec } from "../stamped-film/motion";
import { CompoundingLoop } from "../stamped-film/scenes/S14CompoundingOutcomes";
import { colours as c, fonts } from "../stamped-film/tokens";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const head: React.CSSProperties = { fontFamily: fonts.display, fontWeight: 500, letterSpacing: "-0.035em", lineHeight: 1.05, color: c.ink };
const mono: React.CSSProperties = { fontFamily: fonts.mono, fontSize: 22, letterSpacing: "0.06em", textTransform: "uppercase" };

const AGENTS = [
  ["Quality agent", "Scrap caught while the run can still change"],
  ["Uptime agent", "A stop seen before it comes"],
  ["Throughput agent", "More output from the same line"],
  ["Energy agent", "Energy matched to the load"],
];

/** Replaces v1 N3: the same opening line, now naming the four agents. */
export const FourAgents: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: c.canvas }}>
      <div style={{ ...head, ...fadeUp(f, 0, 12), position: "absolute", top: 190, width: "100%", textAlign: "center", fontSize: 88 }}>Agents watch every run.</div>
      <div style={{ position: "absolute", left: 140, top: 390, width: 1640, display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 28 }}>
        {AGENTS.map(([name, line], i) => (
          <div key={name} style={{ ...fadeUp(f, 20 + i * 14, 14, 40), height: 330, boxSizing: "border-box", padding: "40px 34px", background: c.surface, border: `1px solid ${c.border}`, borderTop: `6px solid ${c.coral}`, borderRadius: 6, boxShadow: "0 8px 30px rgba(32,32,32,.06)" }}>
            <div style={{ ...mono, color: c.coral700 }}>{name}</div>
            <div style={{ ...head, fontSize: 46, lineHeight: 1.15, marginTop: 34 }}>{line}</div>
          </div>
        ))}
      </div>
      <div style={{ ...head, ...fadeUp(f, 96, 14), position: "absolute", top: 820, width: "100%", textAlign: "center", fontSize: 36, fontWeight: 400 }}>You approve each change before the line sees it.</div>
    </AbsoluteFill>
  );
};

/** Names the agent at work over a v1 product scene. */
export const AgentTag: React.FC<{ name: string; at: number; until: number; left: number; top: number }> = ({ name, at, until, left, top }) => {
  const f = useCurrentFrame();
  if (f < at || f > until) return null;
  const p = progress(f, at, 12, expoOut);
  return (
    <div style={{ position: "absolute", left, top, opacity: p, transform: `translateX(${(1 - p) * -30}px)`, display: "flex", alignItems: "center", gap: 14, background: c.greenBand, color: c.onDark.wordmark, borderRadius: 999, padding: "13px 28px", ...mono }}>
      <span style={{ width: 12, height: 12, borderRadius: 6, background: c.coral }} />
      {name}
    </div>
  );
};

const typed = (t: string, f: number, start: number, perFrame: number) => t.slice(0, Math.max(0, Math.floor((f - start) * perFrame)));

/** The report: ask why a lot failed, trace it back along the line, draft the 8D. Lot 3307 is the film's own lot. */
export const Report: React.FC = () => {
  const f = useCurrentFrame();
  const STATIONS = [
    { n: "Billet heater", r: "billets held hot", x: 140, seen: 142 },
    { n: "Press", r: "force normal", x: 560, seen: 92 },
    { n: "Trim", r: "normal", x: 980, seen: 104 },
    { n: "Lab", r: "3307 out of limit", x: 1400, seen: 44 },
  ];
  const headX = interpolate(f, [56, 82, 100, 122, 140], [1590, 1590, 750, 750, 330], { ...clamp, easing: expoOut });
  const doc = progress(f, 196, 16, expoOut);
  return (
    <AbsoluteFill style={{ background: c.greenBand, color: c.onDark.wordmark, fontFamily: fonts.display }}>
      <div style={{ position: "absolute", left: 140, top: 110, fontSize: 96, fontWeight: 500, letterSpacing: "-0.035em", opacity: 1 - doc * 0.7 }}>
        {typed("Why did lot 3307 fail?", f, 6, 0.6)}
        <span style={{ color: c.coral, opacity: f < 44 && f % 20 < 10 ? 1 : 0 }}>|</span>
      </div>
      <div style={{ position: "absolute", inset: 0, transform: `scale(${1 - doc * 0.06})`, opacity: 1 - doc * 0.92 }}>
        <div style={{ position: "absolute", left: 140, width: 1640, top: 564, height: 4, background: "rgba(255,255,255,0.22)" }} />
        {STATIONS.map((s, i) => {
          const on = f >= s.seen;
          const bad = on && (i === 0 || i === 3);
          return (
            <div key={s.n} style={{ position: "absolute", left: s.x, top: 420, width: 380, height: 290, boxSizing: "border-box", padding: 34, borderRadius: 10, background: bad ? "#3A130E" : "#111A17", border: `3px solid ${bad ? c.coral : "rgba(255,255,255,0.16)"}`, transform: `scale(${i === 0 ? 1 + 0.07 * progress(f, 142, 10, expoOut) : 1})` }}>
              <div style={{ fontSize: 46, fontWeight: 500 }}>{s.n}</div>
              <div style={{ ...mono, textTransform: "none", fontSize: 28, marginTop: 72, color: bad ? c.coral : c.onDark.tagline, opacity: on ? 1 : 0 }}>{s.r}</div>
            </div>
          );
        })}
        <div style={{ position: "absolute", left: headX, top: 370, width: 8, height: 390, background: c.coral, boxShadow: `0 0 40px ${c.coral}`, opacity: f >= 44 && f < 146 ? 0.9 : 0 }} />
        <div style={{ ...fadeUp(f, 156, 10), position: "absolute", left: 140, top: 800, fontSize: 60, fontWeight: 500, color: c.coral }}>Cause: billets waited hot in the coil.</div>
      </div>
      <div style={{ position: "absolute", left: 420, top: 150, width: 1080, boxSizing: "border-box", padding: "48px 62px", borderRadius: 8, borderTop: `6px solid ${c.coral}`, background: c.surface, color: c.ink, opacity: doc, transform: `translateY(${(1 - doc) * 500}px)`, boxShadow: "0 40px 120px rgba(0,0,0,.6)" }}>
        <div style={{ fontSize: 56, fontWeight: 600 }}>8D report · Lot 3307</div>
        {[
          ["D2 · Problem", "Decarb depth past the 0.80 mm limit."],
          ["D4 · Root cause", "Billets waited hot in the coil during a stop."],
          ["D5 · Action", "Hold coil power down when the press stops."],
        ].map(([k, v], i) => (
          <div key={k} style={{ marginTop: 34, minHeight: 90, opacity: f > 212 + i * 20 ? 1 : 0 }}>
            <div style={{ ...mono, fontSize: 20, color: c.coral700 }}>{k} · cited from plant records</div>
            <div style={{ fontFamily: fonts.body, fontSize: 38, marginTop: 8 }}>{typed(v, f, 212 + i * 20, 2.5)}</div>
          </div>
        ))}
      </div>
      <div style={{ ...fadeUp(f, 270, 12), position: "absolute", left: 0, width: "100%", textAlign: "center", top: 850, fontSize: 56, fontWeight: 500 }}>8D report drafted from your plant's records.</div>
      <div style={{ ...mono, position: "absolute", right: 80, top: 56, color: c.onDark.label, fontSize: 18 }}>Illustrative</div>
    </AbsoluteFill>
  );
};

const FIGURES = [
  ["Quality agent", "40%", "less scrap"],
  ["Uptime agent", "30%", "less downtime"],
  ["Throughput agent", "15%", "better process efficiency"],
  ["Energy agent", "10%", "lower energy costs"],
];

/** v1 S14 with the same loop, resolving into the four agents' figures. */
export const AgentOutcomes: React.FC = () => {
  const f = useCurrentFrame();
  const contract = interpolate(f, [140, 158], [0, 1], { ...clamp, easing: expoIn });
  const emerge = interpolate(f, [144, 164], [0, 1], { ...clamp, easing: expoOut });
  return (
    <AbsoluteFill style={{ background: c.canvas }}>
      <div style={{ position: "absolute", left: 100, width: 1720, top: 330, display: "grid", gridTemplateColumns: "repeat(4, 1fr)", opacity: emerge, transform: `scale(${0.6 + 0.4 * emerge})` }}>
        {FIGURES.map(([agent, n, what], i) => (
          <div key={agent} style={{ ...fadeUp(f, 150 + i * 6, sec(0.4)), textAlign: "center", padding: "0 18px" }}>
            <div style={{ ...mono, fontSize: 20, color: c.coral700 }}>{agent}</div>
            <div style={{ ...mono, color: c.ink, marginTop: 30 }}>Up to</div>
            <div style={{ ...head, fontSize: 180, lineHeight: 1.05 }}>{n}</div>
            <div style={{ display: "flex", justifyContent: "center" }}>
              <MarkerStroke variant="underline" width={200} colour="coral" drawStart={164 + i * 6} drawDurationS={0.45} strokeWidth={4} />
            </div>
            <div style={{ ...head, fontSize: 36, marginTop: 22, lineHeight: 1.2 }}>{what}</div>
          </div>
        ))}
      </div>
      <div style={{ ...fadeUp(f, 180, sec(0.5)), position: "absolute", top: 820, width: "100%", textAlign: "center", fontFamily: fonts.body, fontSize: 30, color: c.ink }}>Seen across plants using Stamped.</div>
      {f < 162 ? (
        <AbsoluteFill style={{ opacity: interpolate(contract, [0, 0.55, 1], [1, 0.55, 0]), transform: `scale(${1 - 0.88 * contract})`, transformOrigin: "960px 568px" }}>
          <CompoundingLoop />
        </AbsoluteFill>
      ) : null}
    </AbsoluteFill>
  );
};
