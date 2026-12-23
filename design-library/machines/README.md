# Machines

## 1. Anatomy figures (`anatomy/`, canonical)
18 detailed 30° isometric machine drawings from `Stamped-Energy/stamped-external` (`eafa12f`, PR #325 and #326), built with the vendored MIT [anatomy](https://github.com/wheresryan22/anatomy) kit (`anatomy/kit/`).

Each machine folder contains:
- `assembled-light.svg` and `assembled-dark.svg` — lossless standalone vector SVGs (1dp precision, no CSS dependency)
- `build.mjs` — procedural source generator
- `sections.json` — real named part groups mapped to SVG `<g id="...">` IDs
- `manifest.json` — exact painter's order (`zOrder`) of every top-level `<g>` element and reassembly verification flag
- `parts/<section>.svg` — **156 individual editable SVG files** across all 18 machines, preserving original `viewBox`, `<defs>`, and `<g id="...">` attributes

**Reassembly note:** Anatomy SVGs interleave sections in painter's order (for example `base`, `structure`, `base-2`, `structure-2`). Do not stack `parts/*.svg` alphabetically; sort individual `<g>` nodes by `manifest.json` `zOrder` (verified byte-exact for all 18 machines by `scripts/split-machines.mjs`).

**Unassigned anonymous groups (3 of 2,054):** `bogie-furnace` has 1 and `heat-exchanger` has 2 anonymous `<g>` elements (glow/blur overlays with no `id`). They are preserved verbatim in `parts/unassigned.svg` so zero geometry is lost.

## 2. Twin archetype icons (`../twin-kit/prototype-kit/parts/machines/`, canonical)
49 machine archetypes × 5 states (`normal`, `constraint`, `bottleneck`, `selected`, `dimmed`) = **245 SVGs**. Not duplicated here; indexed directly under `twin-kit/prototype-kit/parts/machines/`.

## 3. Exploded views (`exploded/`)
- `exploded/v2-11-exploded-machine-components.svg` — editorial exploded components board from Figma/disk (single SVG, 59 root shapes, no named `id` per part: flagged as a gap).
- Website exploded SVGs (`public/brand/v2/machines/exploded/{control-cabinet,heat-exchanger,rotary-kiln}.svg`) are indexed **in place** in `index.json`; each uses `data-layer` attributes driven by `components/v2/shared/ExplodedMachineStage.tsx`.
