import { AbsoluteFill, Audio, Sequence } from "remotion";
import "./fonts";
import { hasMedia, hasSfx, mediaSrc, sfxSrc } from "./media";
import { CUES, bedGain, dbToGain } from "./sound";
import { FILM_ORDER, SCENES, type SceneId } from "./timing";
import { SceneFrame, tailFrames } from "./camera";
import { N1Name } from "./scenes/N1Name";
import { N2QuestionWall } from "./scenes/N2QuestionWall";
import { N3Agents } from "./scenes/N3Agents";
import { S04Hinge } from "./scenes/S04Hinge";
import { S05Name } from "./scenes/S05Name";
import { S06Kicker, S08Kicker, S10Kicker, S12Kicker } from "./scenes/Kickers";
import { S07LivingTwin } from "./scenes/S07LivingTwin";
import { S09PrescriptionBox } from "./scenes/S09PrescriptionBox";
import { S11aOrderFeasibility } from "./scenes/S11aOrderFeasibility";
import { S11SimulateBox } from "./scenes/S11SimulateBox";
import { S13AskLotsAtRisk } from "./scenes/S13AskLotsAtRisk";
import { S14CompoundingOutcomes } from "./scenes/S14CompoundingOutcomes";
import { S15Close } from "./scenes/S15Close";

/** Bed gain before master pass (PRODUCTION-PLAN section 8). */
export const BED_BASE = 0.5;

const SCENE_COMPONENTS: Record<SceneId, React.FC> = {
  N1: N1Name,
  N2: N2QuestionWall,
  N3: N3Agents,
  S04: S04Hinge,
  S05: S05Name,
  S06: S06Kicker,
  S07: S07LivingTwin,
  S08: S08Kicker,
  S09: S09PrescriptionBox,
  S10: S10Kicker,
  S11a: S11aOrderFeasibility,
  S11b: S11SimulateBox,
  S12: S12Kicker,
  S13: S13AskLotsAtRisk,
  S14: S14CompoundingOutcomes,
  S15: S15Close,
};

export const StampedFilm: React.FC = () => (
  <AbsoluteFill style={{ background: "#000" }}>
    {FILM_ORDER.map((id, i, ids) => {
      const Scene = SCENE_COMPONENTS[id];
      const length = SCENES[id].length;
      if (length < 1) return null;
      const next = ids[i + 1];
      // An outgoing scene keeps running under a matte (or above a kicker lift) into the next scene.
      return (
        <Sequence key={id} name={id} from={SCENES[id].from} durationInFrames={length + tailFrames(next)}>
          <SceneFrame id={id} next={next}>
            <Scene />
          </SceneFrame>
        </Sequence>
      );
    })}
    {hasMedia("music") ? (
      <Audio src={mediaSrc("music")} volume={(f) => bedGain(f, BED_BASE)} loop />
    ) : hasMedia("click") ? (
      <Audio src={mediaSrc("click")} volume={0.25} loop />
    ) : null}
    {CUES.filter((c) => hasSfx(c.id)).map((c, i) => (
      <Sequence key={`${c.id}-${i}`} name={`sfx ${c.id}`} from={c.frame} durationInFrames={c.frames ?? 90} layout="none">
        <Audio src={sfxSrc(c.id)} volume={dbToGain(c.db)} />
      </Sequence>
    ))}
  </AbsoluteFill>
);
