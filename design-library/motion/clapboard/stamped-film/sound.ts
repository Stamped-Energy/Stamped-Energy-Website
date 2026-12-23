/**
 * Music-led SFX map for StampedFilm V1 client final (101.9 s).
 * Cues follow scene-local beats; absolute frames come from timing.ts.
 */
import { DROP_FRAME, DURATION, FPS, SCENES, at } from "./timing";

/** One SFX hit: film frame, id from audio/sfx/manifest.json, gain in dB. Nothing peaks above −12 dBFS. */
export interface Cue {
  frame: number;
  id: string;
  db: number;
  frames?: number;
}

export const MUSIC_BED_CHOICE = "gravity-walls" as const;

export const CUES: Cue[] = [
  { frame: 0, id: "ambience-room-tone", db: -32, frames: SCENES.N1.length + SCENES.N2.length },
  { frame: at("N2", 12), id: "glass-tick", db: -28, frames: 8 },
  { frame: at("N2", 30), id: "glass-tick", db: -28, frames: 8 },
  { frame: at("N2", 48), id: "glass-tick", db: -28, frames: 8 },
  { frame: at("N2", 66), id: "glass-tick", db: -28, frames: 8 },
  { frame: at("N2", 84), id: "glass-tick", db: -28, frames: 8 },
  { frame: at("N2", 102), id: "glass-tick", db: -26, frames: 8 },
  { frame: DROP_FRAME, id: "impact-drop", db: -20 },
  { frame: SCENES.N3.from, id: "scroll-rise", db: -24 },
  { frame: SCENES.S05.from, id: "scroll-rise", db: -24 },
  { frame: SCENES.S06.from, id: "ui-open-panel", db: -26 },
  { frame: at("S06", 66), id: "glass-tick", db: -26 },
  { frame: at("S06", 134), id: "glass-tick", db: -24 },
  { frame: SCENES.S07.from, id: "ui-open-panel", db: -24 },
  { frame: at("S07", 85), id: "glass-tick", db: -26 },
  { frame: at("S07", 155), id: "glass-tick", db: -24 },
  { frame: SCENES.S09.from, id: "ui-open-panel", db: -24 },
  { frame: at("S09", 50), id: "glass-tick", db: -22 },
  { frame: at("S09", 116), id: "glass-tick", db: -22 },
  { frame: at("S09", 183), id: "ui-click-sharp", db: -22 },
  { frame: at("S09", 184), id: "ui-confirm", db: -22 },
  { frame: SCENES.S11a.from, id: "ui-open-panel", db: -24 },
  { frame: at("S11a", 130), id: "glass-tick", db: -24 },
  { frame: at("S11a", 296), id: "ui-click-sharp", db: -22 },
  { frame: SCENES.S11b.from, id: "ui-open-panel", db: -24 },
  { frame: at("S11b", 82), id: "glass-tick", db: -22 },
  { frame: at("S11b", 140), id: "ui-click-sharp", db: -22 },
  { frame: SCENES.S13.from, id: "ui-open-panel", db: -24 },
  { frame: at("S13", 82), id: "ui-click-sharp", db: -22 },
  { frame: at("S13", 116), id: "scroll-whoosh", db: -26 },
  { frame: at("S13", 282), id: "ui-click-sharp", db: -22 },
  { frame: at("S13", 300), id: "ui-confirm", db: -22 },
  { frame: at("S14", 0), id: "scroll-rise", db: -24 },
  { frame: at("S14", 150), id: "scroll-rise", db: -22 },
  { frame: SCENES.S15.from, id: "scroll-whoosh", db: -24 },
  { frame: at("S15", 36), id: "impact-drop", db: -14 },
  { frame: at("S15", 52), id: "glass-tick", db: -26 },
];

export const dbToGain = (db: number) => 10 ** (db / 20);

/**
 * Remotion bed gain (composition guitar). Final mux replaces this with Gravity/Walls.
 * Soft fade on the last 1.5 s so a studio preview does not click off.
 */
export function bedGain(frame: number, base: number) {
  const fadeFrom = DURATION - Math.round(1.5 * FPS);
  const body = frame < DROP_FRAME ? 1 : dbToGain(-2);
  const g = frame >= fadeFrom ? body * Math.max(0, 1 - (frame - fadeFrom) / 45) : body;
  return g * base;
}
