import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { BlankCardShell } from "../components/BlankCardShell";
import { FrameMascot } from "../components/FrameMascot";
import { KickerCarry } from "../components/Kicker";
import { drawLinear, expoOut, progress } from "../motion";
import { LINES } from "../timing";
import { colours, fonts, frame as F, type } from "../tokens";

/**
 * S07 — living digital twin.
 * Dense operable shell: list + swim lanes + inspect chips + Ask.
 * Motion: card settle, fade-up, stroke connectors, chip land — no layout tweens.
 */
const CARD_W = 1760;
const CARD_H = 800;

const LINES_LIST = [
  { id: "forge", label: "Forge line 1", product: "Axle shaft 4140", status: "Act" },
  { id: "heat", label: "Heat treat 2", product: "Gear blank 20MnCr5", status: "Watch" },
  { id: "mould", label: "Moulding cell 4", product: "Housing C12", status: "OK" },
] as const;

const RAIL = ["Home", "Inbox", "Process", "Quality", "Plant", "Ask"] as const;

const T = {
  chrome: 1,
  list: 4,
  lanes: 6,
  pulse: 24,
  chip3307: 44,
  ask1: 12,
  chipF2: 88,
  ask2: 72,
  prompt: 56,
} as const;

const enter = (frame: number, start: number, dur = 12): React.CSSProperties => {
  const p = progress(frame, start, dur, expoOut);
  return { opacity: p, transform: `translateY(${(1 - p) * 8}px)` };
};

const mono = (size = 15): React.CSSProperties => ({
  fontFamily: fonts.mono,
  fontSize: size,
  letterSpacing: type.mono.tracking,
  textTransform: "uppercase",
  color: colours.muted,
  margin: 0,
});

export const S07LivingTwin: React.FC = () => {
  const f = useCurrentFrame();
  const focusLane = f >= T.chipF2 ? 1 : 0;
  return (
    <AbsoluteFill style={{ background: colours.canvas, justifyContent: "center", alignItems: "center" }}>
      <KickerCarry text={LINES.find((l) => l.id === "s07-kicker")!.text} until={240} />
      <p
        style={{
          position: "absolute",
          left: F.marginX,
          right: F.marginX,
          top: 168,
          margin: 0,
          textAlign: "center",
          fontFamily: fonts.body,
          fontSize: 22,
          color: colours.ink2,
          opacity: progress(f, 10, 14),
        }}
      >
        Calibrated line by line from your records. Reads PLC, lab, ERP, APS and MES.
      </p>
      <div style={{ position: "absolute", top: 208, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
        <BlankCardShell width={CARD_W} height={CARD_H} embedded settleStart={0}>
          <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", boxSizing: "border-box" }}>
            <TopBar frame={f} />
            <div style={{ flex: 1, display: "flex", minHeight: 0 }}>
              <IconRail frame={f} />
              <ObjectList frame={f} selected={focusLane} />
              <MainMap frame={f} focusLane={focusLane} />
              <AskPanel frame={f} />
            </div>
          </div>
        </BlankCardShell>
      </div>
    </AbsoluteFill>
  );
};

const TopBar: React.FC<{ frame: number }> = ({ frame }) => (
  <div
    style={{
      ...enter(frame, T.chrome),
      height: 58,
      display: "flex",
      alignItems: "center",
      gap: 14,
      padding: "0 20px",
      borderBottom: `1px solid ${colours.border}`,
      boxSizing: "border-box",
      flexShrink: 0,
    }}
  >
    <span style={{ fontFamily: fonts.body, fontSize: 20, color: colours.ink2 }}>Plant</span>
    <span style={{ color: colours.faint }}>/</span>
    <span style={{ fontFamily: fonts.body, fontSize: 20, fontWeight: 600, color: colours.ink }}>Forge</span>
    <div style={{ display: "flex", gap: 4, marginLeft: 8 }}>
      {(["Live", "Orders", "Alerts"] as const).map((tab, i) => (
        <span
          key={tab}
          style={{
            padding: "8px 14px",
            borderRadius: 6,
            fontFamily: fonts.body,
            fontSize: 18,
            fontWeight: i === 0 ? 600 : 400,
            color: i === 0 ? colours.ink : colours.muted,
            background: i === 0 ? colours.coral100 : "transparent",
            border: i === 0 ? `1px solid ${colours.coral}` : "1px solid transparent",
          }}
        >
          {tab}
        </span>
      ))}
    </div>
    <div style={{ flex: 1 }} />
    <p style={{ ...mono(13), whiteSpace: "nowrap", maxWidth: 520, overflow: "hidden", textOverflow: "ellipsis" }}>
      Calibrated line by line · PLC · lab · ERP · APS · MES
    </p>
    <span
      style={{
        marginLeft: 10,
        padding: "8px 14px",
        borderRadius: 999,
        border: `1.5px solid ${colours.success}`,
        fontFamily: fonts.body,
        fontSize: 16,
        fontWeight: 500,
        color: colours.ink,
        whiteSpace: "nowrap",
      }}
    >
      Live · 3 lines
    </span>
  </div>
);

const IconRail: React.FC<{ frame: number }> = ({ frame }) => (
  <div
    style={{
      ...enter(frame, T.chrome),
      width: 64,
      borderRight: `1px solid ${colours.border}`,
      padding: "14px 8px",
      display: "flex",
      flexDirection: "column",
      gap: 8,
      boxSizing: "border-box",
      flexShrink: 0,
    }}
  >
    {RAIL.map((label, i) => {
      const on = label === "Plant" || label === "Ask";
      return (
        <div
          key={label}
          style={{
            height: 48,
            borderRadius: 6,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: 2,
            background: on ? colours.coral100 : "transparent",
            border: on ? `1px solid ${colours.coral}` : "1px solid transparent",
          }}
        >
          <i
            style={{
              width: 10,
              height: 10,
              borderRadius: i === 5 ? "50%" : 2,
              background: on ? colours.coral : colours.borderStrong,
              display: "block",
            }}
          />
          <span style={{ fontFamily: fonts.body, fontSize: 10, color: on ? colours.ink : colours.muted, lineHeight: 1 }}>{label}</span>
        </div>
      );
    })}
  </div>
);

const ObjectList: React.FC<{ frame: number; selected: number }> = ({ frame, selected }) => (
  <div
    style={{
      ...enter(frame, T.list),
      width: 268,
      borderRight: `1px solid ${colours.border}`,
      padding: "16px 12px",
      boxSizing: "border-box",
      flexShrink: 0,
    }}
  >
    <p style={{ ...mono(14), marginBottom: 12 }}>Lines</p>
    {LINES_LIST.map((line, i) => {
      const on = selected === i;
      return (
        <div
          key={line.id}
          style={{
            ...enter(frame, T.list + i * 6),
            padding: "14px 14px",
            borderRadius: 6,
            marginBottom: 10,
            background: on ? colours.coral100 : colours.surface,
            border: `1.5px solid ${on ? colours.coral : colours.border}`,
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
            <div style={{ fontFamily: fonts.body, fontSize: 20, fontWeight: 600, color: colours.ink }}>{line.label}</div>
            <span
              style={{
                fontFamily: fonts.mono,
                fontSize: 12,
                letterSpacing: "0.04em",
                textTransform: "uppercase",
                color: line.status === "Act" ? colours.coral700 : line.status === "Watch" ? colours.warning : colours.success,
              }}
            >
              {line.status}
            </span>
          </div>
          <div style={{ fontFamily: fonts.body, fontSize: 16, color: colours.ink2, marginTop: 4 }}>{line.product}</div>
        </div>
      );
    })}
    <div style={{ ...enter(frame, T.prompt), marginTop: 8, padding: "12px 12px", borderRadius: 6, background: colours.canvas, border: `1px dashed ${colours.borderStrong}` }}>
      <p style={{ ...mono(12), marginBottom: 6 }}>Orders tab</p>
      <div style={{ fontFamily: fonts.body, fontSize: 16, color: colours.ink, fontWeight: 500 }}>4 active · Fri 16:00 dispatch</div>
    </div>
  </div>
);

type Station = { name: string; reading: string; status: "normal" | "watch" | "act" };

const LANES: { title: string; stations: Station[] }[] = [
  {
    title: "Forge line 1",
    stations: [
      { name: "Billet heater H1", reading: "1080 °C", status: "watch" },
      { name: "Press 1600T", reading: "94%", status: "normal" },
      { name: "Trim", reading: "Normal", status: "normal" },
      { name: "Lot 3307", reading: "0.78 mm", status: "act" },
    ],
  },
  {
    title: "Heat treat 2",
    stations: [
      { name: "Furnace F2", reading: "+8% gas/kg", status: "watch" },
      { name: "Quench oil", reading: "68 °C", status: "normal" },
      { name: "Temper", reading: "Normal", status: "normal" },
    ],
  },
  {
    title: "Moulding cell 4",
    stations: [
      { name: "Press M4", reading: "218 °C", status: "normal" },
      { name: "Cooling", reading: "18 s", status: "normal" },
      { name: "Inspect", reading: "0.14 mm", status: "normal" },
    ],
  },
];

const statusColour = (s: Station["status"]) =>
  s === "act" ? colours.coral : s === "watch" ? colours.warning : colours.success;

/** Slow telemetry spark: a few pixels of stroke that redraws every ~36 frames. */
const StationSpark: React.FC<{ frame: number; accent: string; active: boolean }> = ({ frame, accent, active }) => {
  const loop = ((frame + 9) % 36) / 36;
  const draw = expoOut(Math.min(1, loop * 1.8));
  const fade = loop > 0.7 ? 1 - (loop - 0.7) / 0.3 : 1;
  return (
    <svg width={36} height={10} style={{ display: "block", marginTop: 6, opacity: active ? fade : fade * 0.35 }}>
      <polyline
        points={`2,7 ${2 + 10 * draw},3 ${2 + 20 * draw},8 ${2 + 32 * draw},4`}
        fill="none"
        stroke={accent}
        strokeWidth={1.75}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
};

const MainMap: React.FC<{ frame: number; focusLane: number }> = ({ frame, focusLane }) => {
  const laneDraw = progress(frame, T.lanes, 36, drawLinear);
  const chipA = progress(frame, T.chip3307, 12, expoOut);
  const chipB = progress(frame, T.chipF2, 12, expoOut);
  const focus3307 = frame >= T.chip3307 && frame < T.chipF2;
  const focusF2 = frame >= T.chipF2;
  return (
    <div
      style={{
        flex: 1,
        padding: "12px 18px 48px",
        position: "relative",
        minWidth: 0,
        boxSizing: "border-box",
        background: colours.canvas,
        display: "flex",
        flexDirection: "column",
      }}
    >
      {LANES.map((lane, li) => {
        const show = progress(frame, T.lanes + li * 8, 14, expoOut);
        const laneOn = focusLane === li;
        const dim = !laneOn && frame >= T.chip3307 ? 0.55 : 1;
        const tileW = li === 0 ? 152 : 176;
        const pulseT = ((frame - T.pulse + li * 11) % 48) / 48;
        const pulsePos = expoOut(pulseT);
        const pulseScale = 0.85 + 0.35 * Math.sin(pulseT * Math.PI);
        return (
          <div
            key={lane.title}
            style={{
              opacity: show * dim,
              flex: 1,
              minHeight: 0,
              marginBottom: li < LANES.length - 1 ? 10 : 0,
              transform: `translateY(${(1 - show) * 6}px)`,
              padding: "12px 14px",
              borderRadius: 6,
              background: colours.surface,
              border: `1.5px solid ${laneOn ? colours.coral : colours.border}`,
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
              boxSizing: "border-box",
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
              <div style={{ ...mono(13) }}>{lane.title}</div>
              <div style={{ fontFamily: fonts.body, fontSize: 15, color: colours.ink2 }}>
                {li === 0 ? "Lot 3307 in process" : li === 1 ? "Gas drift flagged" : "In spec"}
              </div>
            </div>
            <div style={{ display: "flex", alignItems: "stretch", gap: 0 }}>
              {lane.stations.map((st, si) => {
                const tile = progress(frame, T.lanes + li * 8 + si * 3, 10, expoOut);
                const is3307 = li === 0 && st.name === "Lot 3307";
                const isF2 = li === 1 && st.name === "Furnace F2";
                const strong =
                  (is3307 && focus3307) || (isF2 && focusF2) || (st.status === "act" && !focusF2 && frame < T.chip3307);
                const borderCol = strong ? (isF2 ? colours.warning : colours.coral) : colours.border;
                const bg = strong ? (isF2 ? "rgba(217,119,6,0.08)" : colours.coral100) : colours.surface;
                return (
                  <div key={st.name} style={{ display: "flex", alignItems: "center" }}>
                    <div
                      style={{
                        opacity: tile,
                        width: tileW,
                        padding: "14px 12px",
                        borderRadius: 6,
                        border: `2px solid ${borderCol}`,
                        background: bg,
                        position: "relative",
                        boxSizing: "border-box",
                        minHeight: 96,
                      }}
                    >
                      <div style={{ display: "flex", alignItems: "center", gap: 7, marginBottom: 6 }}>
                        <i
                          style={{
                            width: 8,
                            height: 8,
                            borderRadius: "50%",
                            background: statusColour(st.status),
                            display: "inline-block",
                            flexShrink: 0,
                          }}
                        />
                        <span style={{ fontFamily: fonts.body, fontSize: 16, fontWeight: 600, color: colours.ink, lineHeight: 1.15 }}>
                          {st.name}
                        </span>
                      </div>
                      <div style={{ fontFamily: fonts.display, fontSize: 24, fontWeight: 500, color: colours.ink, letterSpacing: "-0.02em" }}>
                        {st.reading}
                      </div>
                      <StationSpark
                        frame={frame + si * 7 + li * 13}
                        accent={strong ? (isF2 ? colours.warning : colours.coral) : colours.borderStrong}
                        active={laneOn || frame < T.chip3307}
                      />
                      {is3307 && chipA > 0 ? (
                        <div style={{ marginTop: 4, fontFamily: fonts.body, fontSize: 14, fontWeight: 600, color: colours.coral, opacity: chipA }}>
                          Inspect
                        </div>
                      ) : null}
                      {isF2 && chipB > 0 ? (
                        <div style={{ marginTop: 4, fontFamily: fonts.body, fontSize: 14, fontWeight: 600, color: colours.warning, opacity: chipB }}>
                          Inspect
                        </div>
                      ) : null}
                    </div>
                    {si < lane.stations.length - 1 ? (
                      <svg width={32} height={20} style={{ flexShrink: 0 }}>
                        <line
                          x1={2}
                          y1={10}
                          x2={2 + 26 * Math.min(1, laneDraw * 1.35)}
                          y2={10}
                          stroke={colours.borderStrong}
                          strokeWidth={2.5}
                        />
                        <circle
                          cx={4 + 24 * pulsePos}
                          cy={10}
                          r={5.5 * pulseScale}
                          fill={colours.coral}
                          opacity={laneOn ? 0.95 : 0.35}
                        />
                      </svg>
                    ) : null}
                  </div>
                );
              })}
            </div>
          </div>
        );
      })}
      <div
        style={{
          ...enter(frame, T.prompt),
          flexShrink: 0,
          marginTop: 10,
          display: "flex",
          justifyContent: "space-between",
          gap: 16,
          fontFamily: fonts.body,
          fontSize: 17,
          color: colours.ink2,
          padding: "10px 14px",
          borderRadius: 6,
          background: colours.surface,
          border: `1px solid ${colours.border}`,
        }}
      >
        <span>Live order book · 4 active · Next dispatch Fri 16:00</span>
        <span style={{ fontWeight: 500, color: colours.ink }}>Energy 1.42 kWh / good part</span>
      </div>
    </div>
  );
};

const AskPanel: React.FC<{ frame: number }> = ({ frame }) => {
  const focus3307 = frame >= T.chip3307 && frame < T.chipF2;
  const focusF2 = frame >= T.chipF2;
  const cards = [
    {
      at: T.ask1,
      title: "Forge line 1 · Lot 3307",
      body: "Decarb trending 0.78 mm. Prescription ready.",
      accent: colours.coral,
      lit: focus3307 || (frame >= T.ask1 && frame < T.chipF2),
    },
    {
      at: T.ask2,
      title: "Heat treat 2 · Furnace F2",
      body: "Gas per kg +8%. Burner check flagged.",
      accent: colours.warning,
      lit: focusF2,
    },
    {
      at: T.prompt,
      title: "Plant twin · What-if ready",
      body: "Test any order, schedule or setting before the line runs it.",
      accent: colours.borderStrong,
      lit: false,
    },
  ];
  return (
    <div
      style={{
        ...enter(frame, T.chrome + 4),
        width: 360,
        borderLeft: `1px solid ${colours.border}`,
        padding: "14px 14px",
        boxSizing: "border-box",
        display: "flex",
        flexDirection: "column",
        gap: 12,
        flexShrink: 0,
        background: colours.surface,
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
        <FrameMascot
          size={48}
          seed={3307}
          script={[
            { frame: 0, mode: "ambient" },
            { frame: T.ask1, mode: "listening", state: "listening" },
          ]}
        />
        <div>
          <div style={{ fontFamily: fonts.body, fontSize: 22, fontWeight: 600, color: colours.ink }}>Ask Stamped</div>
          <div style={{ fontFamily: fonts.body, fontSize: 15, color: colours.ink2 }}>Watching 3 lines</div>
        </div>
      </div>
      {cards.map((c) => {
        const p = progress(frame, c.at, 12, expoOut);
        const strong = c.lit && p > 0;
        return (
          <div
            key={c.title}
            style={{
              opacity: p * (strong ? 1 : frame >= T.chip3307 && !c.lit ? 0.55 : 1),
              transform: `translateY(${(1 - p) * 8}px)`,
              padding: "14px 14px",
              borderRadius: 6,
              border: `1.5px solid ${strong ? c.accent : colours.border}`,
              borderLeft: `4px solid ${c.accent}`,
              background: strong ? (c.accent === colours.coral ? colours.coral100 : "rgba(217,119,6,0.08)") : colours.canvas,
            }}
          >
            <div style={{ fontFamily: fonts.body, fontSize: 17, fontWeight: 600, color: colours.ink, marginBottom: 6 }}>{c.title}</div>
            <div style={{ fontFamily: fonts.body, fontSize: 16, color: colours.ink2, lineHeight: 1.35 }}>{c.body}</div>
          </div>
        );
      })}
      <div style={{ ...enter(frame, T.prompt), marginTop: "auto", display: "flex", gap: 8, alignItems: "center" }}>
        <div
          style={{
            flex: 1,
            height: 44,
            borderRadius: 6,
            border: `1.5px solid ${colours.borderStrong}`,
            padding: "0 12px",
            display: "flex",
            alignItems: "center",
            fontFamily: fonts.body,
            fontSize: 16,
            color: colours.muted,
          }}
        >
          Ask about your plant
          <span
            style={{
              width: 2,
              height: 18,
              marginLeft: 4,
              background: colours.ink,
              opacity: interpolate(frame % 24, [0, 12, 24], [1, 0, 1]),
            }}
          />
        </div>
        <div
          style={{
            height: 44,
            padding: "0 16px",
            borderRadius: 6,
            background: colours.coral,
            color: colours.ink,
            fontFamily: fonts.display,
            fontSize: 18,
            fontWeight: 600,
            display: "flex",
            alignItems: "center",
          }}
        >
          Ask
        </div>
      </div>
    </div>
  );
};
