/**
 * "Rewind": the plant on a timeline you can rewind and run ahead.
 * Script: stamped/launch-video/iterations/v2-rewind/SCRIPT.md
 * Sound: an original score, built by stamped/launch-video/audio/rewind-score.mjs. Rerun it after changing PLAN or ORDER.
 */
import { AbsoluteFill, Audio, getStaticFiles, Sequence, staticFile } from "remotion";
import { Order } from "./Order";
import { Approve, Before, Close, Energy, Figure, Hook, Morning, Name, PhysicsNo, Proof, Replay, Throughput, Twin, Uptime, Wall } from "./scenes";
import { Timeline } from "./ui";

const Quality: React.FC = () => <Figure agent="QUALITY AGENT" pct={40} unit="less scrap" />;

const PLAN: [React.FC, number][] = [
  [Hook, 210],
  [Name, 96],
  [Twin, 234],
  [Wall, 165],
  [PhysicsNo, 120],
  [Approve, 96],
  [Replay, 72],
  [Quality, 78],
  [Before, 324],
  [Order, 450],
  [Uptime, 90],
  [Throughput, 80],
  [Energy, 80],
  [Morning, 72],
  [Proof, 126],
  [Close, 222],
];

const starts = PLAN.reduce<number[]>((a, [, d]) => [...a, a[a.length - 1] + d], [0]);
const at = (C: React.FC) => starts[PLAN.findIndex((p) => p[0] === C)];
export const REWIND_DURATION = starts[starts.length - 1];

/** Playhead: 0.15 before, 0.5 now, 0.85 next. */
const HEAD: [number, number][] = [
  [at(Twin), 0.5],
  [at(Before), 0.5],
  [at(Before) + 36, 0.15],
  [at(Order), 0.15],
  [at(Order) + 36, 0.85],
  [at(Uptime) - 15, 0.85],
];

const SCORE = "film/music/rewind-score.wav";

export const RewindFilm: React.FC = () => (
  <AbsoluteFill style={{ background: "#000A07" }}>
    {PLAN.map(([C, d], i) => (
      <Sequence key={i} from={starts[i]} durationInFrames={d}>
        <C />
      </Sequence>
    ))}
    <Timeline keys={HEAD} />
    {getStaticFiles().some((f) => f.name.replace(/\\/g, "/") === SCORE) ? <Audio src={staticFile(SCORE)} /> : null}
  </AbsoluteFill>
);
