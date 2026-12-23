/**
 * Scene frame table for StampedFilm V1 client final (30 fps, 3057 frames / 101.9 s).
 * Cut points match iterations/v1-iteration-3/stamped-film-v1-client-final.mp4.
 * Blueprint: stamped/launch-video/iterations/v1-iteration-3/VIDEO.md §3
 * Pure data: no imports — stamped/launch-video/qa/readability.ts loads this via Node type stripping.
 */
export const FPS = 30;
export const DURATION = 3057;

export type SceneId =
  | "N1" | "N2" | "S04" | "S05" | "S06" | "S07" | "N3"
  | "S08" | "S09" | "S10" | "S11a" | "S11b" | "S12" | "S13" | "S14" | "S15";

/** Playback order. S05–S15 lengths match V1 Total final (picture-pass 9). */
export const FILM_ORDER: SceneId[] = [
  "N1", "N2", "S04", "S05", "S06", "S07", "N3",
  "S08", "S09", "S10", "S11a", "S11b", "S12", "S13", "S14", "S15",
];

/** [start, length] in film frames. Tiles exactly 3057 frames (101.9 s). */
export const SCENES: Record<SceneId, { from: number; length: number }> = {
  N1: { from: 0, length: 60 },
  N2: { from: 60, length: 171 },
  S04: { from: 231, length: 66 },
  S05: { from: 297, length: 72 },
  S06: { from: 369, length: 185 },
  S07: { from: 554, length: 233 },
  N3: { from: 787, length: 120 },
  S08: { from: 907, length: 120 },
  S09: { from: 1027, length: 337 },
  S10: { from: 1364, length: 101 },
  S11a: { from: 1465, length: 319 },
  S11b: { from: 1784, length: 269 },
  S12: { from: 2053, length: 118 },
  S13: { from: 2171, length: 454 },
  S14: { from: 2625, length: 286 },
  S15: { from: 2911, length: 146 },
};

/** The final enters the name card already settled, this many frames into its own animation. */
export const S05_LEAD = 47;

/** Music drop: hard cut to hinge on "Test first. Act live." (7.700 s). */
export const DROP_FRAME = 231;

/** Frames a kicker line stays at the top of the following UI scene before it fades. */
export const KICKER_CARRY = 60;

/** Readable copy on matching grounds may hold across the cut (QA + registry). */
export const SAME_GROUND_TEXT_CARRY = 8;

const CORAL_SCENES = new Set<SceneId>(["S09", "S13"]);

/** Ground bucket for same-ground carry (coral hero/UI vs canvas kicker/UI). */
export function sceneGround(s: SceneId): "coral" | "canvas" {
  return CORAL_SCENES.has(s) ? "coral" : "canvas";
}

export const WORD_STAGGER_S = 0.06;
export const WORD_DURATION_S = 0.5;
export const FADE_S = 0.6;

/** Kicker / hinge word reveals — full line in ≤10 frames. */
export const SNAP_WORD_STAGGER_S = 1 / FPS;
export const SNAP_WORD_DURATION_S = 3 / FPS;
export const SNAP_FADE_S = 10 / FPS;

/** Characters per second for typed Ask / simulation prompts (VIDEO.md). */
export const TYPE_CPS = 18;

export type Reveal = "words" | "fade" | "typed";

/** Every readable on-screen line, in film frames. `end` is the frame it starts to leave. */
export interface ScreenLine {
  id: string;
  text: string;
  start: number;
  end: number;
  reveal: Reveal;
  /** Override reveal length in frames (QA + scene hooks). */
  revealFrames?: number;
  /** Decorative / partial UI chrome — not full QA gate 3 targets */
  texture?: boolean;
  /** Override default FADE_S for fade reveal end (local seconds). */
  fadeDurationS?: number;
  /** Override TYPE_CPS for typed reveals (QA only; match scene typing speed). */
  typeCps?: number;
}

const at = (s: SceneId, local: number) => SCENES[s].from + local;
const endOf = (s: SceneId) => SCENES[s].from + SCENES[s].length;

/** Per-scene constants for scene files (import instead of re-deriving). */
export const N1_START = SCENES.N1.from;
export const N1_DURATION = SCENES.N1.length;
export const N2_START = SCENES.N2.from;
export const N2_DURATION = SCENES.N2.length;
export const N3_START = SCENES.N3.from;
export const N3_DURATION = SCENES.N3.length;
export const S04_START = SCENES.S04.from;
export const S04_DURATION = SCENES.S04.length;
export const S06_START = SCENES.S06.from;
export const S06_DURATION = SCENES.S06.length;
export const S07_START = SCENES.S07.from;
export const S07_DURATION = SCENES.S07.length;
export const S08_START = SCENES.S08.from;
export const S08_DURATION = SCENES.S08.length;
export const S09_START = SCENES.S09.from;
export const S09_DURATION = SCENES.S09.length;
export const S10_START = SCENES.S10.from;
export const S10_DURATION = SCENES.S10.length;
export const S11A_START = SCENES.S11a.from;
export const S11A_DURATION = SCENES.S11a.length;
export const S11B_START = SCENES.S11b.from;
export const S11B_DURATION = SCENES.S11b.length;
/** @deprecated Prefer S11B_* — kept for older moulding imports. */
export const S11_START = SCENES.S11b.from;
export const S11_DURATION = SCENES.S11b.length;
export const S12_START = SCENES.S12.from;
export const S12_DURATION = SCENES.S12.length;
export const S13_START = SCENES.S13.from;
export const S13_DURATION = SCENES.S13.length;
export const S14_START = SCENES.S14.from;
export const S14_DURATION = SCENES.S14.length;
export const S15_START = SCENES.S15.from;
export const S15_DURATION = SCENES.S15.length;

/**
 * Readable lines for QA gate 3 and scene hooks. Full UI micro-copy lives in scene components
 * and on-screen-copy.txt; expand this table as parallel agents lock reveal timing.
 */
export const LINES: ScreenLine[] = [
  { id: "wordmark", text: "Stamped", start: at("N1", 14), end: endOf("N1"), reveal: "fade", revealFrames: 18 },
  {
    id: "n2-question",
    text: "What if you could test a decision before the plant makes it.",
    start: at("N2", 108),
    end: endOf("N2"),
    reveal: "fade",
    revealFrames: 12,
  },
  {
    id: "n3-head",
    text: "Agents watch every run.",
    start: at("N3", 0),
    end: endOf("N3"),
    reveal: "fade",
    revealFrames: 12,
  },
  {
    id: "n3-sub",
    text: "They try the next change on these models, and bring you the one that cuts the loss.",
    start: at("N3", 36),
    end: endOf("N3"),
    reveal: "fade",
    revealFrames: 12,
  },
  {
    id: "n3-approve",
    text: "You approve it before the line sees it.",
    start: at("N3", 72),
    end: endOf("N3"),
    reveal: "fade",
    revealFrames: 12,
  },
  {
    id: "hinge-a",
    text: "Test first.",
    start: at("S04", 0),
    end: at("S04", 36),
    reveal: "words",
    revealFrames: 0,
  },
  { id: "hinge-b", text: "Act live.", start: at("S04", 14), end: endOf("S04"), reveal: "words", revealFrames: 10 },
  {
    id: "tagline",
    text: "AI for plant operations that makes plants better every shift.",
    start: at("S05", 0),
    end: endOf("S05"),
    reveal: "fade",
    revealFrames: 0,
  },
  {
    id: "kicker-1",
    text: "Physics-informed process models of all your lines.",
    start: at("S06", 0),
    end: endOf("S06"),
    reveal: "words",
    revealFrames: 8,
  },
  {
    id: "kicker-1b",
    text: "Built from records the plant already keeps.",
    start: at("S06", 8),
    end: endOf("S06"),
    reveal: "fade",
  },
  {
    id: "s07-kicker",
    text: "A living digital twin of your plant.",
    start: at("S07", 0),
    end: at("S07", 80),
    reveal: "fade",
  },
  {
    id: "s07-pair",
    text: "Calibrated line by line from your records. Reads PLC, lab, ERP, APS and MES.",
    start: at("S07", 8),
    end: endOf("S07"),
    reveal: "fade",
  },
  {
    id: "kicker-2",
    text: "Stop losses while they can still be saved.",
    start: at("S08", 0),
    end: endOf("S08"),
    reveal: "words",
    revealFrames: 0,
  },
  {
    id: "kicker-3",
    text: "Prove every decision before the plant commits.",
    start: at("S10", 0),
    end: endOf("S10"),
    reveal: "words",
    revealFrames: 0,
  },
  {
    id: "kicker-3b",
    text: "New orders, schedules and line settings, tested on the twin first.",
    start: at("S10", 12),
    end: endOf("S10"),
    reveal: "fade",
  },
  {
    id: "s11a-prompt",
    text: "Can we take 18,000 axle shafts for Friday dispatch alongside current orders?",
    start: at("S11a", 12),
    end: endOf("S11a"),
    reveal: "typed",
    typeCps: 22,
  },
  {
    id: "s11a-result",
    text: "Yes. Feasible with 2 schedule changes.",
    start: at("S11a", 198),
    end: endOf("S11a"),
    reveal: "fade",
  },
  {
    id: "s11-sim-prompt",
    text: "Test 4 s shorter cooling on Housing C12. Keep warpage under 0.15 mm.",
    start: at("S11b", 22),
    end: endOf("S11b"),
    reveal: "typed",
    typeCps: 22,
  },
  {
    id: "s11-settled",
    text: "Ready for approval · Zero trial scrap",
    start: at("S11b", 170),
    end: endOf("S11b"),
    reveal: "fade",
    fadeDurationS: 0.35,
  },
  {
    id: "kicker-4",
    text: "Ask your plant. Cited answers and finished reports.",
    start: at("S12", 0),
    end: endOf("S12"),
    reveal: "words",
    revealFrames: 0,
  },
  {
    id: "s09-billet-head",
    text: "Billet heater, press line 1",
    start: at("S09", 17),
    end: endOf("S09"),
    reveal: "fade",
  },
  {
    id: "s09-diagnosis",
    text: "Billets are leaving 25 °C hot, so this shift is heading for overheating scrap.",
    start: at("S09", 33),
    end: endOf("S09"),
    reveal: "fade",
  },
  {
    id: "s09-induction",
    text: "Induction power 410 to 395 kW",
    start: at("S09", 50),
    end: endOf("S09"),
    reveal: "fade",
  },
  {
    id: "s09-limits",
    text: "Now 410 kW · Proposed 395 kW · stays inside the plant's limits",
    start: at("S09", 78),
    end: endOf("S09"),
    reveal: "fade",
  },
  {
    id: "s09-scrap",
    text: "Scrap 2.8% to 1.3%",
    start: at("S09", 117),
    end: endOf("S09"),
    reveal: "fade",
  },
  {
    id: "s09-energy",
    text: "Energy per good part 6% lower",
    start: at("S09", 124),
    end: endOf("S09"),
    reveal: "fade",
  },
  {
    id: "s09-approve",
    text: "Approve 395 kW",
    start: at("S09", 150),
    end: endOf("S09"),
    reveal: "fade",
  },
  {
    id: "s09-approved",
    text: "Approved · Running inside limits",
    start: at("S09", 184),
    end: endOf("S09"),
    reveal: "fade",
  },
  {
    id: "s09-maintenance",
    text: "MAINTENANCE FLAG · Furnace 2 gas per kilo up 8% · Check burner before failure",
    start: at("S09", 200),
    end: endOf("S09"),
    reveal: "fade",
  },
  {
    id: "trust-line",
    text: "The AI proposes. Your plant's own physics decides. Your team approves.",
    start: at("S09", 217),
    end: endOf("S09"),
    reveal: "fade",
  },
  {
    id: "ask-question",
    text: "Which lots are at risk today?",
    start: at("S13", 12),
    end: at("S13", 96),
    reveal: "typed",
  },
  {
    id: "s13-answer",
    text: "Four lots are at risk, two per line. Lot 3307 on Forge line is the one to act on first.",
    start: at("S13", 116),
    end: endOf("S13"),
    reveal: "fade",
  },
  {
    id: "s13-note-head",
    text: "Lots at risk today",
    start: at("S13", 300),
    end: endOf("S13"),
    reveal: "fade",
  },
  { id: "stat-1", text: "Upwards of 30% less scrap", start: at("S14", 150), end: endOf("S14"), reveal: "fade" },
  { id: "stat-2", text: "Upwards of 10% lower energy costs", start: at("S14", 150), end: endOf("S14"), reveal: "fade" },
  { id: "attribution", text: "Seen across plants using Stamped.", start: at("S14", 170), end: endOf("S14"), reveal: "fade" },
  { id: "s15-wordmark", text: "Stamped", start: at("S15", 38), end: DURATION, reveal: "fade" },
  { id: "close-line", text: "Making industrial plants smarter.", start: at("S15", 46), end: DURATION, reveal: "fade" },
  { id: "close-url", text: "stamped.work", start: at("S15", 52), end: DURATION, reveal: "fade" },
];

const snapLine = (id: string) =>
  id.startsWith("kicker") || id === "hinge-b" || id === "tagline";

export function revealEnd(l: ScreenLine) {
  if (l.revealFrames != null) return l.start + l.revealFrames;
  const words = l.text.split(" ").length;
  const fadeS = l.fadeDurationS ?? FADE_S;
  const snap = snapLine(l.id);
  const s =
    l.reveal === "words"
      ? snap
        ? (words - 1) * SNAP_WORD_STAGGER_S + SNAP_WORD_DURATION_S
        : (words - 1) * WORD_STAGGER_S + WORD_DURATION_S
      : l.reveal === "typed"
        ? l.text.length / (l.typeCps ?? TYPE_CPS)
        : snap
          ? SNAP_FADE_S
          : fadeS;
  return l.start + Math.ceil(s * FPS);
}

/** QA gate 3: seconds the line must hold after its reveal ends. */
export function requiredHold(l: ScreenLine) {
  return 0.6 + 0.3 * l.text.split(" ").length;
}

/** Local frame of an absolute film frame inside a scene. */
export const local = (s: SceneId, filmFrame: number) => filmFrame - SCENES[s].from;
export { at, endOf };
