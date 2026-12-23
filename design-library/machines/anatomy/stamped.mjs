// Stamped theme for the anatomy kit (kit/ is vendored from github.com/wheresryan22/anatomy, MIT).
// The kit paints with --anatomy-* variables. This file maps them to Stamped tokens
// (design/stamped-tokens.yaml): ink and clay grey for the machine, one coral accent
// (#F75440) for the single part the reader should watch, usually the sensor or
// component the twin models. No other colour unless colour is the subject.

import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import * as k from "./kit/iso-kit.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));

export const STAMPED_CSS = `
.iso.stamped{
  --anatomy-page:#0B0E11;--anatomy-card:#0F1419;--anatomy-text:#B8C2CC;--anatomy-strong:#F1F5F9;--anatomy-muted:#8C98A4;
  --anatomy-paper:#0F1419;--anatomy-face:#1A222B;--anatomy-top:#1D2630;
  --anatomy-shade-0:#0B0F13;--anatomy-shade-1:#11171D;--anatomy-shade-2:#151C23;--anatomy-shade-3:#19212A;
  --anatomy-lit-top:#211A1C;--anatomy-lit-shade:#1C1517;
  --anatomy-hi:#EDEBE9;--anatomy-mid:#7D8995;--anatomy-lo:#46525F;--anatomy-faint:#26313D;--anatomy-lit:#F75440;
  --anatomy-halo:#000000;--anatomy-halo-opacity:.85;--anatomy-dot:#EDEBE9;
  --anatomy-red:#F27470;--anatomy-green:#5CCB97;--anatomy-blue:#60A5FA;
  --anatomy-mono:"IBM Plex Mono","Spline Sans Mono",ui-monospace,Consolas,monospace;
}
.iso.stamped[data-theme="light"]{
  --anatomy-page:#FAFAF9;--anatomy-card:#FFFFFF;--anatomy-text:#5F5F5C;--anatomy-strong:#202020;--anatomy-muted:#71716B;
  --anatomy-paper:#FFFFFF;--anatomy-face:#FFFFFF;--anatomy-top:#FFFFFF;
  --anatomy-shade-0:#DCDCD9;--anatomy-shade-1:#E6E6E3;--anatomy-shade-2:#EEEEEB;--anatomy-shade-3:#F5F5F3;
  --anatomy-lit-top:#FFFFFF;--anatomy-lit-shade:#FFF2F0;
  --anatomy-hi:#202020;--anatomy-mid:#86868A;--anatomy-lo:#B4B4B2;--anatomy-faint:#D4D4D1;--anatomy-lit:#F75440;
  --anatomy-halo:#71716B;--anatomy-halo-opacity:.28;--anatomy-dot:#202020;
  --anatomy-red:#D0312D;--anatomy-green:#28865A;--anatomy-blue:#1D4ED8;
}
.iso.stamped .iso-plate-corner[data-corner="fig"]{color:#F75440}
body.iso.stamped{font-family:"Inter Tight","DM Sans",ui-sans-serif,system-ui,"Segoe UI",sans-serif}
`;
// SECTION_CSS (below) is appended after STAMPED_CSS wherever the theme is written.

// ---------------------------------------------------------------------------
// Sections and states: recolour one part of a machine.
//
// Every drawn item sits inside a section: <g data-section="drive">…</g> (use section()).
// A section can be wrapped as one group, or each depth-sorted item can carry its own
// wrapper with the same name; CSS selects by name either way.
//
// Give a section data-state="constraint|proposed|fault|improved|dimmed", or
// data-tint plus style="--tint:#hex" for any colour. The kit paints every fill and
// line from --anatomy-* tones, so the state rebuilds those tones from one tint
// inside that section only: the section keeps its shading and line hierarchy, in
// the new colour. States follow the 7 Dec colour grammar (design/stamped-tokens.yaml).
// ---------------------------------------------------------------------------

/** Standard section names. Every figure uses these where the part exists, so the twin UI can
 * address the same section on any machine. A figure may add its own names beside them. */
export const SECTIONS = {
  base: "Foundation, plinth, skid, floor plates and anchor bolts",
  structure: "Frame, casing, enclosure, columns, guards, ladders and platforms",
  drive: "Motors, gearboxes, pumps that power the machine, couplings, hydraulic power units",
  process: "Where the work happens: dies, chamber, hearth, coil, tank, spindle, table, rollers",
  load: "The workpiece or material being processed",
  utilities: "Pipes, hoses, ducts, cables and their valves, flanges and supports",
  controls: "Control cabinets, HMI panels, pendants, junction boxes",
  sensor: "The instrument the twin reads (the lit part)",
};

export const STATES = {
  constraint: { light: "#1D4ED8", dark: "#60A5FA" },
  proposed: { light: "#F75440", dark: "#F75440" },
  fault: { light: "#D0312D", dark: "#F27470" },
  improved: { light: "#28865A", dark: "#5CCB97" },
};

const mix = (pct, base) => `color-mix(in srgb,var(--tint) ${pct}%,${base})`;
const LIGHT_RAMP = `--anatomy-face:${mix(6, "#FFFFFF")};--anatomy-top:${mix(5, "#FFFFFF")};--anatomy-lit-top:${mix(5, "#FFFFFF")};
  --anatomy-shade-3:${mix(11, "#FFFFFF")};--anatomy-shade-2:${mix(17, "#FFFFFF")};--anatomy-shade-1:${mix(24, "#FFFFFF")};--anatomy-shade-0:${mix(33, "#FFFFFF")};
  --anatomy-lit-shade:${mix(12, "#FFFFFF")};
  --anatomy-hi:${mix(78, "#000000")};--anatomy-mid:${mix(88, "#FFFFFF")};--anatomy-lo:${mix(55, "#FFFFFF")};--anatomy-faint:${mix(30, "#FFFFFF")};--anatomy-dot:${mix(82, "#000000")};`;
const DARK_RAMP = `--anatomy-face:${mix(16, "#1A222B")};--anatomy-top:${mix(18, "#1D2630")};--anatomy-lit-top:${mix(18, "#1D2630")};
  --anatomy-shade-3:${mix(15, "#19212A")};--anatomy-shade-2:${mix(13, "#151C23")};--anatomy-shade-1:${mix(11, "#11171D")};--anatomy-shade-0:${mix(9, "#0B0F13")};
  --anatomy-lit-shade:${mix(14, "#1C1517")};
  --anatomy-hi:${mix(78, "#FFFFFF")};--anatomy-mid:${mix(78, "#0F1419")};--anatomy-lo:${mix(46, "#0F1419")};--anatomy-faint:${mix(26, "#0F1419")};--anatomy-dot:${mix(78, "#FFFFFF")};`;
const LIGHT_DIM = `--anatomy-face:#FFFFFF;--anatomy-top:#FFFFFF;--anatomy-lit-top:#FFFFFF;--anatomy-lit-shade:#FCFCFB;
  --anatomy-shade-3:#FCFCFB;--anatomy-shade-2:#F9F9F8;--anatomy-shade-1:#F6F6F5;--anatomy-shade-0:#F2F2F1;
  --anatomy-hi:#C4C4C2;--anatomy-mid:#D4D4D1;--anatomy-lo:#E4E4E2;--anatomy-faint:#EFEFED;--anatomy-dot:#C4C4C2;--anatomy-lit:#FBB4AB;`;
const DARK_DIM = `--anatomy-face:#141A20;--anatomy-top:#151C22;--anatomy-lit-top:#151C22;--anatomy-lit-shade:#131920;
  --anatomy-shade-3:#131920;--anatomy-shade-2:#12181E;--anatomy-shade-1:#11171C;--anatomy-shade-0:#10151A;
  --anatomy-hi:#3F4D5C;--anatomy-mid:#2C3846;--anatomy-lo:#222C37;--anatomy-faint:#1C2530;--anatomy-dot:#3F4D5C;--anatomy-lit:#7F2A1E;`;

const L = '.iso.stamped[data-theme="light"]';
const D = '.iso.stamped:not([data-theme="light"])';
const tinted = '[data-tint],[data-state="constraint"],[data-state="proposed"],[data-state="fault"],[data-state="improved"]';
const scope = (root, list) => list.split(",").map((s) => `${root} ${s}`).join(",");

export const SECTION_CSS = `
${scope(L, tinted)}{${LIGHT_RAMP}}
${scope(D, tinted)}{${DARK_RAMP}}
${Object.entries(STATES).map(([name, c]) => `${L} [data-state="${name}"]{--tint:${c.light}}${D} [data-state="${name}"]{--tint:${c.dark}}`).join("\n")}
${L} [data-state="dimmed"]{${LIGHT_DIM}}
${D} [data-state="dimmed"]{${DARK_DIM}}
`;

/** Wrap items in a named section group. */
export const section = (name, ...items) => `<g data-section="${name}">${items.flat().join("")}</g>`;

/** Mark sections with states. states: { drive: "constraint", load: "#7C3AED", structure: "dimmed" }.
 * A hex value becomes a custom tint. Unknown section names are ignored. */
export function withStates(svg, states = {}) {
  let out = svg;
  for (const [name, state] of Object.entries(states)) {
    const attr = state.startsWith("#") ? `data-tint="" style="--tint:${state}"` : `data-state="${state}"`;
    out = out.replaceAll(`data-section="${name}"`, `data-section="${name}" ${attr}`);
  }
  return out;
}

/** Section names used in an SVG string, in first-seen order. */
export const sectionsOf = (svg) => [...new Set([...svg.matchAll(/data-section="([^"]+)"/g)].map((m) => m[1]))];

/** Full HTML page in the Stamped theme. Same arguments as k.pageHtml. */
export function stampedPage(opts) {
  return k
    .pageHtml(opts)
    .replace("</style>", `${STAMPED_CSS}${SECTION_CSS}</style>`)
    .replace('<body class="iso"', '<body class="iso stamped"');
}

/** Standalone SVG (styles embedded) in the Stamped theme. Same arguments as k.figureSvg minus standalone. */
export function stampedSvg(opts, theme = "light", states = {}) {
  return withStates(k.figureSvg({ ...opts, standalone: theme }), states)
    .replace("</style>", `${STAMPED_CSS}${SECTION_CSS}</style>`)
    .replace('class="iso-svg iso', 'class="iso-svg iso stamped');
}

/**
 * Write the usual outputs for one figure into figures/<name>/:
 *   <name>.html, <name>-light.html   live pages (plate, caption, motion)
 *   <name>.svg, <name>-light.svg     standalone still SVGs with embedded styles
 */
export function writeFigure({ name, title, svgOpts, plate, script = "", width = 760, states = {} }) {
  const dir = join(HERE, "figures", name);
  mkdirSync(dir, { recursive: true });
  for (const theme of ["dark", "light"]) {
    const suffix = theme === "light" ? "-light" : "";
    const svg = withStates(k.figureSvg(svgOpts), states);
    const body = k.plateHtml({ ...plate, body: `<div class="iso-stage" tabindex="0">${svg}</div>` });
    writeFileSync(join(dir, `${name}${suffix}.html`), stampedPage({ title, theme, body, script, width }));
    writeFileSync(join(dir, `${name}${suffix}.svg`), stampedSvg(svgOpts, theme, states));
  }
  const used = sectionsOf(k.figureSvg(svgOpts));
  if (!used.length) console.warn(`  ${name}: no data-section groups, so it cannot be recoloured by section`);
  else console.log(`  sections: ${used.join(", ")}`);
  console.log("wrote figures/" + name);
}
