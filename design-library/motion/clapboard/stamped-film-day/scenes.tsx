/**
 * One morning at one plant. UI images are captures of stamped-ui.vercel.app (Northfield Works demo
 * data) in public/film/ui; the line, charts and type are drawn here.
 */
import { AbsoluteFill, Img, interpolate, OffthreadVideo, staticFile, useCurrentFrame } from "remotion";
import { Mark } from "../stamped-film/components/Mark";
import { expoIn, expoOut, fadeUp, progress } from "../stamped-film/motion";
import { colours as c, fonts } from "../stamped-film/tokens";
import { Line, stationX } from "./line";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const head: React.CSSProperties = { fontFamily: fonts.display, fontWeight: 500, letterSpacing: "-0.035em", lineHeight: 1.06, color: c.ink };
const body: React.CSSProperties = { fontFamily: fonts.body, color: c.ink2, lineHeight: 1.35 };
const mono: React.CSSProperties = { fontFamily: fonts.mono, fontSize: 22, letterSpacing: "0.08em", textTransform: "uppercase" };
const paper: React.CSSProperties = { position: "absolute", overflow: "hidden", borderRadius: 14, border: `1px solid ${c.border}`, background: c.surface, boxShadow: "0 30px 80px rgba(18,24,20,.14)" };
const ui = (name: string) => staticFile(`film/ui/${name}.png`);
const typed = (t: string, f: number, start: number, perFrame = 0.8) => t.slice(0, Math.max(0, Math.floor((f - start) * perFrame)));

const Demo: React.FC<{ dark?: boolean }> = ({ dark }) => (
  <div style={{ ...mono, fontSize: 17, position: "absolute", right: 60, bottom: 40, color: dark ? c.onDark.label : c.muted }}>Demo plant data</div>
);

const Cursor: React.FC<{ x: number; y: number; click: number }> = ({ x, y, click }) => {
  const f = useCurrentFrame();
  const p = progress(f, click - 26, 24, expoOut);
  const press = f >= click && f < click + 8 ? 0.86 : 1;
  return (
    <svg width={44} height={52} viewBox="0 0 22 26" style={{ position: "absolute", left: x + (1 - p) * 260, top: y + (1 - p) * 180, opacity: f < click - 26 ? 0 : 1, transform: `scale(${press})`, filter: "drop-shadow(0 4px 6px rgba(0,0,0,.3))" }}>
      <path d="M2 2 L2 21 L7 16 L10.5 24 L14 22.5 L10.5 15 L18 15 Z" fill="#111" stroke="#fff" strokeWidth={1.6} />
    </svg>
  );
};

/* ---------------------------------------------------------------- 1. The problem */

const PROBLEMS = [
  ["pexels-5846379", "The quench oil runs warm."],
  ["pexels-32386533", "The press starts to wear."],
  ["pexels-30288953", "An order starts to slip."],
];
export const HOOK_LEN = 240;

export const Hook: React.FC = () => {
  const f = useCurrentFrame();
  const i = Math.min(2, Math.floor(f / 52));
  if (f >= 156)
    return (
      <AbsoluteFill style={{ background: c.greenBand, alignItems: "center", justifyContent: "center", textAlign: "center" }}>
        <div style={{ ...head, ...fadeUp(f, 158, 12), fontSize: 88, color: c.onDark.wordmark }}>Your records saw it happening.</div>
        <div style={{ ...head, ...fadeUp(f, 190, 12), fontSize: 88, color: c.coral, marginTop: 20 }}>Nobody had time to look.</div>
      </AbsoluteFill>
    );
  return (
    <AbsoluteFill style={{ background: c.greenBand }}>
      {PROBLEMS.map(([clip, text], j) =>
        j !== i ? null : (
          <AbsoluteFill key={clip}>
            <OffthreadVideo muted src={staticFile(`film/footage/cut/${clip}.mp4`)} startFrom={20} style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${1.04 + (f - j * 52) * 0.0006})`, filter: "saturate(.7) contrast(1.05)" }} />
            <AbsoluteFill style={{ background: "linear-gradient(to top, rgba(8,14,11,.92), rgba(8,14,11,.25) 60%)" }} />
            <div style={{ ...head, ...fadeUp(f, j * 52 + 4, 10), position: "absolute", left: 120, bottom: 120, fontSize: 92, color: c.onDark.wordmark }}>{text}</div>
          </AbsoluteFill>
        ),
      )}
    </AbsoluteFill>
  );
};

/* ---------------------------------------------------------------- 2. What Stamped is */

export const HOW_LEN = 360;
const SOURCES = ["PLC", "Lab sheets", "ERP", "Schedules", "MES"];

export const How: React.FC = () => {
  const f = useCurrentFrame();
  const step = f < 110 ? 0 : f < 236 ? 1 : 2;
  const titles = ["This is one forging line.", "Stamped builds a working copy of it, from records you already keep.", "Then four AI agents watch it, every run."];
  const starts = [6, 114, 240];
  const agents = ["Energy", "Uptime", "Throughput", "Quality"];
  return (
    <AbsoluteFill style={{ background: c.canvas }}>
      <div style={{ ...head, ...fadeUp(f, starts[step], 14), position: "absolute", left: 160, width: 1600, top: 110, textAlign: "center", fontSize: 70 }}>{titles[step]}</div>
      <Line top={360} draw={20} />
      {/* the copy: records drop into a second, dashed line */}
      {step >= 1 ? (
        <>
          {SOURCES.map((s, i) => {
            const p = progress(f, 122 + i * 8, 26, expoOut);
            return (
              <div key={s} style={{ position: "absolute", left: stationX(i) - 100, width: 200, top: 620 + p * 70, textAlign: "center", opacity: step === 1 ? p : 1 - progress(f, 236, 10) }}>
                <span style={{ ...mono, fontSize: 20, background: c.surface, border: `1px solid ${c.borderStrong}`, borderRadius: 6, padding: "8px 14px", color: c.ink }}>{s}</span>
              </div>
            );
          })}
          <div style={{ position: "absolute", left: 370, top: 745, width: 1180, height: 170, border: `3px dashed ${c.coral}`, borderRadius: 14, opacity: progress(f, 165, 14) }} />
          <div style={{ opacity: progress(f, 172, 20) }}>
            <Line top={770} scale={0.62} names={false} />
          </div>
          <div style={{ ...body, ...fadeUp(f, 196, 12), position: "absolute", left: 0, width: "100%", textAlign: "center", top: 945, fontSize: 34, color: c.ink, opacity: step === 1 ? fadeUp(f, 190, 12).opacity : 0 }}>
            The twin: a physics model of each machine, where a change can be tried first.
          </div>
        </>
      ) : null}
      {step === 2
        ? agents.map((a, i) => {
            const p = progress(f, 248 + i * 16, 14, expoOut);
            return (
              <div key={a} style={{ position: "absolute", left: 960 + (stationX(i) - 960) * 0.62 - 150, width: 300, top: 960 - p * 20, whiteSpace: "nowrap", opacity: p, textAlign: "center" }}>
                <span style={{ ...mono, fontSize: 19, background: c.greenBand, color: c.onDark.wordmark, borderRadius: 999, padding: "13px 18px" }}>{a} agent</span>
              </div>
            );
          })
        : null}
    </AbsoluteFill>
  );
};

/* ---------------------------------------------------------------- 3. One morning */

export const MORNING_LEN = 75;
export const Morning: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: c.coral, alignItems: "center", justifyContent: "center" }}>
      <div style={{ ...head, ...fadeUp(f, 2, 12), fontSize: 130 }}>One morning on this line.</div>
      <div style={{ ...body, ...fadeUp(f, 16, 12), fontSize: 40, color: c.ink, marginTop: 30 }}>Four problems, caught before they cost you.</div>
    </AbsoluteFill>
  );
};

/* ---------------------------------------------------------------- 4. The four agents */

export const AGENT_LEN = 255;
type Agent = {
  name: string;
  station: number;
  problem: string;
  fix: string;
  img: string;
  h: number;
  /** Approve button inside the 1731 px wide capture: x, y, width. */
  btn: [number, number, number];
};
export const AGENTS: Agent[] = [
  { name: "Energy agent", station: 0, problem: "The heater is running too hot.", fix: "Turn coil power down from 470 to 455 kW.", img: "energy", h: 945, btn: [36, 840, 276] },
  { name: "Uptime agent", station: 1, problem: "The press guides are wearing.", fix: "Inspect them at the next changeover, before they stop you.", img: "uptime", h: 1014, btn: [36, 909, 318] },
  { name: "Throughput agent", station: 2, problem: "The furnace has time to spare.", fix: "Try a longer soak for one shift and measure it.", img: "throughput", h: 1005, btn: [36, 900, 348] },
  { name: "Quality agent", station: 3, problem: "Parts are coming out too soft.", fix: "Cool the quench oil from 70 to 67 °C.", img: "quality", h: 924, btn: [36, 840, 243] },
];

export const AgentBeat: React.FC<{ agent: Agent; n: number }> = ({ agent, n }) => {
  const f = useCurrentFrame();
  const W = 1160;
  const k = W / 1731;
  const H = agent.h * k;
  const top = 320 + (660 - H) / 2;
  const p = progress(f, 30, 20, expoOut);
  const [bx, , bw] = agent.btn;
  const click = 200;
  const zoom = interpolate(f, [78, 100, 150, 172], [1, 1.55, 1.55, 1], { ...clamp, easing: (t) => t * t * (3 - 2 * t) });
  return (
    <AbsoluteFill style={{ background: c.canvas }}>
      <Line top={34} on={[agent.station]} scale={0.62} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 232, height: 1, background: c.border }} />
      <div style={{ position: "absolute", left: 90, top: 310, width: 540 }}>
        <div style={{ ...mono, color: c.coral700, ...fadeUp(f, 4, 10) }}>
          {n} of 4 · {agent.name}
        </div>
        <div style={{ ...head, ...fadeUp(f, 10, 12), fontSize: 70, marginTop: 30 }}>{agent.problem}</div>
        <div style={{ ...fadeUp(f, 80, 14), marginTop: 56, borderLeft: `5px solid ${c.coral}`, paddingLeft: 28 }}>
          <div style={{ ...mono, fontSize: 19, color: c.muted }}>Stamped suggests</div>
          <div style={{ ...body, fontSize: 42, color: c.ink, marginTop: 14 }}>{agent.fix}</div>
        </div>
        <div style={{ ...body, ...fadeUp(f, click + 10, 12), fontSize: 34, marginTop: 56, color: c.ink }}>
          <b>You approve.</b> Nothing changes until you do.
        </div>
      </div>
      <div style={{ ...paper, left: 680, top, width: W, height: H, opacity: p, transform: `translateY(${(1 - p) * 80}px) scale(${1 + 0.02 * interpolate(f, [30, AGENT_LEN], [0, 1], clamp)})` }}>
        <div style={{ transform: `scale(${zoom})`, transformOrigin: `${40 * k}px ${300 * k}px` }}>
        <Img src={ui(agent.img)} style={{ width: W, display: "block" }} />
        {f >= click + 5 ? (
          <div style={{ position: "absolute", left: bx * k - 2, top: (agent.h - 84) * k - 2, width: bw * k + 4, height: 63 * k + 4, borderRadius: 6, background: "#1F7A52", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: fonts.body, fontSize: 24 * k * 1.3, fontWeight: 600 }}>
            ✓ Approved
          </div>
        ) : null}
        </div>
      </div>
      <Cursor x={680 + (bx + bw * 0.6) * k} y={top + (agent.h - 54) * k} click={click} />
      <Demo />
    </AbsoluteFill>
  );
};

/* ---------------------------------------------------------------- 5. Ask before you commit */

export const ASK_LEN = 360;
export const Ask: React.FC = () => {
  const f = useCurrentFrame();
  const swap = progress(f, 118, 26, expoOut);
  const uiIn = progress(f, 238, 22, expoOut);
  const X = (day: number) => 260 + (day - 7) * 180;
  const Bar = ({ name, from, to, color, ink }: { name: string; from: number; to: number; color: string; ink: string }) => (
    <div style={{ position: "absolute", left: X(from), width: X(to) - X(from) - 8, height: 120, borderRadius: 10, background: color, color: ink, fontFamily: fonts.display, fontSize: 30, whiteSpace: "nowrap", fontWeight: 600, display: "flex", alignItems: "center", paddingLeft: 26, boxSizing: "border-box" }}>{name}</div>
  );
  return (
    <AbsoluteFill style={{ background: c.canvas }}>
      <div style={{ ...mono, color: c.coral700, position: "absolute", left: 160, top: 90, ...fadeUp(f, 0, 10) }}>Two orders, one press. Ask before you commit.</div>
      <div style={{ ...head, position: "absolute", left: 160, top: 150, width: 1600, fontSize: 80 }}>
        {typed("Can order Q-142 jump ahead of Q-139?", f, 10, 0.7)}
        <span style={{ color: c.coral, opacity: f < 66 && f % 18 < 9 ? 1 : 0 }}>|</span>
      </div>
      <div style={{ position: "absolute", inset: 0, opacity: 1 - uiIn }}>
        <div style={{ position: "absolute", top: 420, left: 0, opacity: progress(f, 70, 14) }}>
          {[7, 8, 9, 10, 11, 12, 13, 14].map((d) => (
            <div key={d} style={{ position: "absolute", left: X(d), top: -50, height: 330, borderLeft: `1px solid ${c.border}`, ...mono, fontSize: 19, color: c.muted, paddingLeft: 10 }}>{d} Dec</div>
          ))}
          <div style={{ position: "absolute", top: interpolate(swap, [0, 1], [20, 170]) }}>
            <Bar name="Q-139 · due 14 Dec" from={interpolate(swap, [0, 1], [9, 11])} to={interpolate(swap, [0, 1], [11, 14])} color={c.ink} ink="#fff" />
          </div>
          <div style={{ position: "absolute", top: interpolate(swap, [0, 1], [170, 20]) }}>
            <Bar name="Q-142 · due 11 Dec" from={interpolate(swap, [0, 1], [11, 9])} to={interpolate(swap, [0, 1], [12.9, 11])} color={c.coral} ink={c.ink} />
          </div>
        </div>
        <div style={{ ...head, ...fadeUp(f, 152, 12), position: "absolute", left: 160, top: 770, fontSize: 68 }}>
          <span style={{ color: "#1F7A52" }}>Yes.</span> Both orders still ship on time.
        </div>
        <div style={{ ...body, ...fadeUp(f, 180, 12), position: "absolute", left: 160, top: 870, fontSize: 32 }}>Tried on the twin first. No overtime, and nothing sent to the line.</div>
      </div>
      <div style={{ ...paper, left: 380, top: 280, width: 1160, height: 800, opacity: uiIn, transform: `translateY(${(1 - uiIn) * 160}px)` }}>
        <Img src={ui("scenario")} style={{ width: 1160, display: "block", marginTop: interpolate(f, [260, 350], [-20, -120], clamp) }} />
      </div>
      <Demo />
    </AbsoluteFill>
  );
};

/* ---------------------------------------------------------------- 6. The report */

export const REPORT_LEN = 390;
export const Report: React.FC = () => {
  const f = useCurrentFrame();
  const doc = progress(f, 196, 20, expoOut);
  /* the trace walks back from the lab towards the heater, then settles on the quench tank */
  const at = f < 70 ? 4 : f < 96 ? 0 : f < 122 ? 1 : f < 148 ? 2 : 3;
  const note = ["Heat time: being measured", "No press alarms", "Furnace: nothing unusual", "Oil at 70 °C, top of its band", "2 pieces under the hardness floor"];
  const scroll = interpolate(f, [230, 250, 285, 310, 345], [0, 0, -760, -760, -1330], clamp);
  return (
    <AbsoluteFill style={{ background: c.greenBand }}>
      <div style={{ ...head, position: "absolute", left: 120, top: 100, fontSize: 92, color: c.onDark.wordmark, opacity: 1 - doc }}>
        {typed("Why was lot 1126 put on hold?", f, 6, 0.7)}
      </div>
      <div style={{ position: "absolute", inset: 0, opacity: 1 - doc }}>
        <Line top={400} dark draw={30} on={f < 62 ? [] : [at]} />
        {f >= 70 ? (
          <div key={at} style={{ position: "absolute", left: stationX(at) - 200, width: 400, top: 670, textAlign: "center", fontFamily: fonts.body, fontSize: 30, color: at >= 3 ? c.coral : c.onDark.tagline }}>{note[at]}</div>
        ) : null}
        <div style={{ ...head, ...fadeUp(f, 160, 10), position: "absolute", left: 120, top: 840, fontSize: 60, color: c.coral }}>Likely cause: the quench. Probe check still open.</div>
      </div>
      {/* the real 8D page */}
      <div style={{ position: "absolute", left: 120, top: 250, width: 640, opacity: doc }}>
        <div style={{ ...head, fontSize: 84, color: c.onDark.wordmark, ...fadeUp(f, 204, 14) }}>The 8D report, already drafted.</div>
        <div style={{ ...body, fontSize: 36, color: c.onDark.tagline, marginTop: 40, ...fadeUp(f, 226, 14) }}>Built from your plant's own records, each one cited. It says what is proven and what is not.</div>
        <div style={{ ...body, fontSize: 36, color: c.onDark.wordmark, marginTop: 40, ...fadeUp(f, 310, 14) }}>Your quality head signs it.</div>
      </div>
      <div style={{ ...paper, left: 860, top: 70, width: 940, height: 1080, opacity: doc, transform: `translateY(${(1 - doc) * 700}px)`, boxShadow: "0 40px 120px rgba(0,0,0,.55)" }}>
        <div style={{ padding: "44px 40px 0" }}>
          <Img src={ui("report")} style={{ width: 860, display: "block", marginTop: scroll }} />
        </div>
      </div>
      <div style={{ ...mono, fontSize: 17, position: "absolute", left: 120, bottom: 40, color: c.onDark.label }}>Demo plant data</div>
    </AbsoluteFill>
  );
};

/* ---------------------------------------------------------------- 7. Proof */

export const PROOF_LEN = 240;
export const Proof: React.FC = () => {
  const f = useCurrentFrame();
  const draw = progress(f, 40, 90, (t) => t);
  const pts = [43, 43.4, 42.6, 43.2, 42.8, 43.1, 40, 37.5, 35.5, 33.8, 32, 30.8, 30.2, 30, 30.3, 30];
  const X = (i: number) => 160 + (i * 1600) / (pts.length - 1);
  const Y = (v: number) => 900 - (v - 26) * 26;
  const d = pts.map((v, i) => `${i ? "L" : "M"}${X(i)} ${Y(v)}`).join(" ");
  return (
    <AbsoluteFill style={{ background: c.canvas }}>
      <div style={{ ...head, ...fadeUp(f, 2, 14), position: "absolute", left: 160, top: 100, fontSize: 84 }}>Then it checks the change worked.</div>
      <div style={{ ...body, ...fadeUp(f, 24, 14), position: "absolute", left: 160, top: 220, fontSize: 36 }}>A week earlier it lowered a furnace's idle heat during press stops. Energy per stop, measured:</div>
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        <line x1={160} x2={1760} y1={Y(43)} y2={Y(43)} stroke={c.borderStrong} strokeWidth={2} strokeDasharray="10 9" />
        <path d={d} fill="none" stroke={c.ink} strokeWidth={6} strokeLinejoin="round" strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - draw} />
        <line x1={X(5)} x2={X(5)} y1={400} y2={920} stroke={c.coral} strokeWidth={3} opacity={progress(f, 66, 10)} />
      </svg>
      <div style={{ ...mono, position: "absolute", left: X(5) + 16, top: 880, color: c.coral700, opacity: progress(f, 70, 10) }}>Change approved</div>
      <div style={{ ...head, position: "absolute", left: 160, top: Y(43) - 90, fontSize: 56, color: c.muted, opacity: progress(f, 44, 12) }}>43 kWh</div>
      <div style={{ ...head, ...fadeUp(f, 134, 12), position: "absolute", left: 1500, top: Y(30) - 160, fontSize: 110, color: c.coral }}>30 kWh</div>
      <Demo />
    </AbsoluteFill>
  );
};

/* ---------------------------------------------------------------- 8. What plants see */

export const FIGURES_LEN = 240;
const FIGURES = [
  ["Quality", "40%", "less scrap"],
  ["Uptime", "30%", "less downtime"],
  ["Throughput", "15%", "better process efficiency"],
  ["Energy", "10%", "lower energy costs"],
];
export const Figures: React.FC = () => {
  const f = useCurrentFrame();
  const out = progress(f, FIGURES_LEN - 10, 10, expoIn);
  return (
    <AbsoluteFill style={{ background: c.canvas, opacity: 1 - out }}>
      <div style={{ ...head, ...fadeUp(f, 2, 14), position: "absolute", left: 140, top: 130, fontSize: 76 }}>What plants see with Stamped.</div>
      {FIGURES.map(([agent, n, what], i) => (
        <div key={agent} style={{ ...fadeUp(f, 24 + i * 22, 14), position: "absolute", left: 140, width: 1640, top: 300 + i * 160, height: 160, borderTop: `2px solid ${c.borderStrong}`, display: "flex", alignItems: "center" }}>
          <div style={{ ...mono, width: 380, color: c.coral700 }}>{agent} agent</div>
          <div style={{ ...body, width: 140, fontSize: 34 }}>up to</div>
          <div style={{ ...head, width: 340, fontSize: 116 }}>{n}</div>
          <div style={{ ...head, fontSize: 52 }}>{what}</div>
        </div>
      ))}
      <div style={{ position: "absolute", right: 140, top: 130, opacity: progress(f, 110, 14) }}>
        <Mark size={90} />
      </div>
    </AbsoluteFill>
  );
};
