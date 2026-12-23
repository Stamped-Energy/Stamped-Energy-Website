/**
 * The client final with the four agents named and a report section. Unchanged scenes play from the
 * delivered video (their source was lost); new scenes are code: name card, agents, 8D report, figures.
 * Music: one unbroken stretch of "The Complex", Kevin MacLeod, CC BY 4.0 (audio/CREDITS.md).
 */
import { AbsoluteFill, Audio, getStaticFiles, interpolate, OffthreadVideo, Sequence, staticFile } from "remotion";
import "../stamped-film/fonts";
import { hasSfx, sfxSrc } from "../stamped-film/media";
import { S05Name } from "../stamped-film/scenes/S05Name";
import { CUES, dbToGain } from "../stamped-film/sound";
import { AgentOutcomes, AgentTag, FourAgents, Report } from "./scenes";

/** The delivered client final, re-encoded to public/film/ (gitignored): ffmpeg -an -g 1 -crf 14. */
const FINAL = "film/client-final.mp4";

const Name: React.FC = () => <S05Name tagline="AI for plant operations." />;

/** [kept frames of the client final] or a new scene, in playback order. */
type Part = { keep: [number, number] } | { make: React.FC; frames: number; at: "N3" | "S13" | "S05" | "S14" };
const PARTS: Part[] = [
  { keep: [0, 297] },
  { make: Name, frames: 84, at: "S05" },
  { keep: [381, 787] },
  { make: FourAgents, frames: 180, at: "N3" },
  { keep: [907, 2171] },
  { make: Report, frames: 330, at: "S13" },
  { make: AgentOutcomes, frames: 286, at: "S14" },
  { keep: [2926, 3057] },
];

const lengthOf = (p: Part) => ("keep" in p ? p.keep[1] - p.keep[0] : p.frames);
const STARTS = PARTS.reduce<number[]>((a, p) => [...a, a[a.length - 1] + lengthOf(p)], [0]);
export const AGENTS_DURATION = STARTS[PARTS.length];

/** Film frame of a client-final frame that survived the edit. */
const moved = (old: number) => {
  const i = PARTS.findIndex((p) => "keep" in p && old >= p.keep[0] && old < p.keep[1]);
  return i < 0 ? null : STARTS[i] + old - (PARTS[i] as { keep: [number, number] }).keep[0];
};
const made = (at: string) => STARTS[PARTS.findIndex((p) => "make" in p && p.at === at)];

/** Agent names over the kept product scenes, in client-final frames: [name, from, to]. */
const TAGS: [string, number, number][] = [
  ["Quality agent", 1047, 1222],
  ["Uptime agent", 1227, 1363],
  ["Throughput agent", 1808, 1923],
  ["Energy agent", 1924, 2052],
];

/** v1 effects on the kept frames, plus cues for the new scenes. */
const SFX: { frame: number; id: string; db: number; frames?: number }[] = [
  ...CUES.flatMap((cue) => {
    const frame = moved(cue.frame);
    return frame === null ? [] : [{ ...cue, frame }];
  }),
  { frame: made("S05"), id: "scroll-rise", db: -24 },
  ...[20, 34, 48, 62].map((o) => ({ frame: made("N3") + o, id: "ui-click-soft", db: -22 })),
  { frame: made("S13"), id: "back-nav", db: -20 },
  ...[92, 104, 142].map((o) => ({ frame: made("S13") + o, id: "tick-metronome", db: -18 })),
  { frame: made("S13") + 196, id: "ui-open-panel", db: -20 },
  { frame: made("S13") + 270, id: "ui-confirm", db: -20 },
  { frame: made("S14") + 150, id: "scroll-rise", db: -22 },
];

const TRACK = "film/music/agents-track.mp3";
const TRACK_START = 2.5 * 30;

export const AgentsFilm: React.FC = () => (
  <AbsoluteFill style={{ background: "#000" }}>
    {PARTS.map((p, i) => (
      <Sequence key={i} from={STARTS[i]} durationInFrames={lengthOf(p)}>
        {"keep" in p ? <OffthreadVideo muted src={staticFile(FINAL)} startFrom={p.keep[0]} /> : <p.make />}
      </Sequence>
    ))}
    {TAGS.map(([name, from, to]) => (
      <AgentTag key={name} name={name} at={moved(from)!} until={moved(to)!} left={120} top={28} />
    ))}
    {getStaticFiles().some((f) => f.name.replace(/\\/g, "/") === TRACK) ? (
      <Audio
        src={staticFile(TRACK)}
        startFrom={TRACK_START}
        volume={(f) => 0.55 * interpolate(f, [0, 15, AGENTS_DURATION - 90, AGENTS_DURATION - 1], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}
      />
    ) : null}
    {SFX.filter((cue) => hasSfx(cue.id)).map((cue, i) => (
      <Sequence key={i} from={cue.frame} durationInFrames={cue.frames ?? 90} layout="none">
        <Audio src={sfxSrc(cue.id)} volume={dbToGain(cue.db)} />
      </Sequence>
    ))}
  </AbsoluteFill>
);
