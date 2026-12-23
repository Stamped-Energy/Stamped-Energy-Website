import { getStaticFiles, staticFile } from "remotion";

/**
 * Media the film expects under public/film/ (gitignored; shipped via the GitHub Release).
 * Anything missing renders as a labelled placeholder, and QA fails a render that contains one.
 */
export const MEDIA = {
  paperShot2: { path: "film/paper/shot2-circle-3307.mp4", label: "PAPERWORK SHOT 2 · marker circles 3307, writes \u201cIs 3307 OK??\u201d" },
  paperHero: { path: "film/paper/hero-still.jpg", label: "PAPERWORK HERO STILL · handover log, lab sheet, Excel printout" },
  forge: { path: "film/footage/forge-pov.mp4", label: "FORGE POV · glowing billet at the press" },
  forgeStill: { path: "film/footage/forge-still.jpg", label: "FORGE STILL" },
  music: { path: "film/music/bed.wav", label: "MUSIC BED" },
  click: { path: "film/music/click-108.wav", label: "CLICK TRACK" },
} as const;

export type MediaKey = keyof typeof MEDIA;

let names: Set<string> | null = null;

export function hasMedia(key: MediaKey) {
  if (!names) names = new Set(getStaticFiles().map((f) => f.name.replace(/\\/g, "/")));
  return names.has(MEDIA[key].path);
}

export const mediaSrc = (key: MediaKey) => staticFile(MEDIA[key].path);

export const sfxSrc = (id: string) => staticFile(`film/sfx/${id}.ogg`);

export function hasSfx(id: string) {
  if (!names) names = new Set(getStaticFiles().map((f) => f.name.replace(/\\/g, "/")));
  return names.has(`film/sfx/${id}.ogg`);
}

export const plateSrc = (name: string) => staticFile(`film/plates/${name}.png`);
