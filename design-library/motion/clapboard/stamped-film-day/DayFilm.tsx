/**
 * "One morning on this line": problem, what Stamped is, each agent at its machine, an order question,
 * the 8D report, proof, figures. Music: Mixkit free music (audio/CREDITS.md).
 */
import { AbsoluteFill, Audio, getStaticFiles, interpolate, Sequence, staticFile, useCurrentFrame } from "remotion";
import "../stamped-film/fonts";
import { hasSfx, sfxSrc } from "../stamped-film/media";
import { expoOut, progress } from "../stamped-film/motion";
import { S05Name } from "../stamped-film/scenes/S05Name";
import { S15Close } from "../stamped-film/scenes/S15Close";
import { dbToGain } from "../stamped-film/sound";
import { AgentBeat, AGENT_LEN, AGENTS, Ask, ASK_LEN, Figures, FIGURES_LEN, Hook, HOOK_LEN, How, HOW_LEN, Morning, MORNING_LEN, Proof, PROOF_LEN, Report, REPORT_LEN } from "./scenes";

const Name: React.FC = () => <S05Name tagline="AI for plant operations." />;

const PARTS: [number, React.FC][] = [
  [HOOK_LEN, Hook],
  [90, Name],
  [HOW_LEN, How],
  [MORNING_LEN, Morning],
  ...AGENTS.map((agent, i): [number, React.FC] => [AGENT_LEN, () => <AgentBeat agent={agent} n={i + 1} />]),
  [ASK_LEN, Ask],
  [REPORT_LEN, Report],
  [PROOF_LEN, Proof],
  [FIGURES_LEN, Figures],
  [146, S15Close],
];
const STARTS = PARTS.reduce<number[]>((a, [len]) => [...a, a[a.length - 1] + len], [0]);
export const DAY_DURATION = STARTS[PARTS.length];

/** Every cut lands with a short settle from 1.03. */
const Settle: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const f = useCurrentFrame();
  return <AbsoluteFill style={{ transform: `scale(${1.03 - 0.03 * progress(f, 0, 12, expoOut)})` }}>{children}</AbsoluteFill>;
};

const agentStart = (i: number) => STARTS[4 + i];
const [ASK, REPORT, PROOF, FIG, CLOSE] = [8, 9, 10, 11, 12].map((i) => STARTS[i]);
const SFX: [number, string, number][] = [
  [0, "impact-drop", -22],
  [52, "impact-drop", -22],
  [104, "impact-drop", -22],
  [156, "impact-gong", -24],
  [STARTS[1], "scroll-rise", -24],
  [STARTS[3], "scroll-whoosh", -22],
  ...AGENTS.flatMap((_, i): [number, string, number][] => [
    [agentStart(i), "ui-open-panel", -24],
    [agentStart(i) + 200, "ui-click-sharp", -18],
    [agentStart(i) + 205, "ui-confirm", -20],
  ]),
  [ASK + 120, "scroll-whoosh", -22],
  [ASK + 152, "ui-confirm", -20],
  ...[70, 96, 122, 148].map((o): [number, string, number] => [REPORT + o, "tick-metronome", -18]),
  [REPORT + 196, "ui-open-panel", -20],
  [PROOF + 134, "ui-confirm", -20],
  ...[24, 46, 68, 90].map((o): [number, string, number] => [FIG + o, "ui-click-soft", -20]),
  [CLOSE + 36, "impact-drop", -16],
];

/** Track in public/film/music and the second it starts from. */
export const DayFilm: React.FC<{ track?: string; trackStart?: number }> = ({ track = "mixkit-623.mp3", trackStart = 14 }) => (
  <AbsoluteFill style={{ background: "#000" }}>
    {PARTS.map(([len, Part], i) => (
      <Sequence key={i} from={STARTS[i]} durationInFrames={len}>
        <Settle>
          <Part />
        </Settle>
      </Sequence>
    ))}
    {getStaticFiles().some((f) => f.name.replace(/\\/g, "/") === `film/music/${track}`) ? (
      <Audio
        src={staticFile(`film/music/${track}`)}
        startFrom={Math.round(trackStart * 30)}
        volume={(f) => 0.6 * interpolate(f, [0, 12, DAY_DURATION - 75, DAY_DURATION - 1], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}
      />
    ) : null}
    {SFX.filter(([, id]) => hasSfx(id)).map(([from, id, db], i) => (
      <Sequence key={i} from={from} durationInFrames={90} layout="none">
        <Audio src={sfxSrc(id)} volume={dbToGain(db)} />
      </Sequence>
    ))}
  </AbsoluteFill>
);
