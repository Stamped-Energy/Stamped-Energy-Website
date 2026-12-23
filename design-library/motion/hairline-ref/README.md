# Hairline, ingested for Stamped

Thirty-three isometric line figures that answer the pointer. SVG, no dependencies, ESM only. They are not a plant-twin kit: they are a motion and drawing language we can borrow, plus a skill that can draw new figures in the same style.

This folder is an ingest, not a product. Do not start building a plant out of these stock figures. Use the notes below when you animate SVG in the Stamped twin, or when you later ask an agent to model a plant in this language.

- Site: https://hairline.lucasmarkes.com
- Figures gallery: https://hairline.lucasmarkes.com/figures
- Docs: https://hairline.lucasmarkes.com/docs
- Source: https://github.com/lucasmarkes/hairline
- npm: https://www.npmjs.com/package/@lucasmarkes/hairline
- Essay (how the lines are drawn): https://lucasmarkes.com/lab/hairline
- Skills: https://hairline.lucasmarkes.com/skills

## Setup on this box

Clone: `/workspace/tools/hairline` at commit `034f4bf` (package **0.5.1**, 3 December 2026).

The monorepo wants Node 22+ and pnpm 10. Corepack cannot write to `/usr/local/share/corepack`, so point it at a writable home first:

```sh
export COREPACK_HOME=/workspace/tools/corepack
cd /workspace/tools/hairline
pnpm install
pnpm --filter @lucasmarkes/hairline build   # writes packages/hairline/dist
pnpm --filter @lucasmarkes/hairline test    # 377 tests, all passing on this box
```

The published package is also installed here, so agents can import it without going through the monorepo:

```sh
# this folder: /workspace/design/hairline
npm i @lucasmarkes/hairline     # already done, 0.5.1
```

```js
import { slow } from "@lucasmarkes/hairline";
import { Slow } from "@lucasmarkes/hairline/react";
// or the local build:
import { slow } from "/workspace/tools/hairline/packages/hairline/dist/index.js";
```

Agent skills (create a new figure, or adopt an existing SVG) live at:

- `/workspace/tools/hairline/skills/hairline-create`
- `/workspace/tools/hairline/skills/hairline-adopt`

Install them in an agent with `npx skills add lucasmarkes/hairline`.

**Proof it ran (3 Dec 2026, Asia/Calcutta):** package built (`packages/hairline/dist/index.js`); `pnpm --filter @lucasmarkes/hairline test` — 13 files, **377 passed**; `import { slow, … } from "@lucasmarkes/hairline"` resolves all 33 functions; a headless Chrome mount of Slow drew an SVG (`viewBox 0 0 400 320`, 21 paths, `data-hairline=slow`); contact sheet at `contact-sheet.png` (2960×1560).

## Licence

**MIT** © 2026 Lucas Marques. Full text: `/workspace/tools/hairline/LICENSE`.

You may use, copy, modify and ship it, with the copyright notice kept. The "Marks" shelf (Vercel, Mastra, Notion) and the adopted brand figures (Linear, Cursor, Resend, Firecrawl, Deploy) are tributes. Those marks belong to their owners; Hairline is not affiliated with them. Do not ship those marks in a Stamped product.

## API cheatsheet

Every figure takes the same five optional options. There are no per-figure props.

| Option | Type | Default | What it does |
| --- | --- | --- | --- |
| `intensity` | `number` | `0.5` | How strongly it answers the pointer, 0 to 1 (clamped). Each figure maps this to one internal number (radius, gap, rate…). |
| `theme` | `"auto" \| "light" \| "dark"` | `"auto"` | `"auto"` follows an ancestor with class `dark` or `data-theme="dark"`, then the page `color-scheme`. |
| `label` | `string` | a description | Accessible name. In React, `aria-label` does the same. |
| `onRead` | `(text: string) => void` | — | Caption each time it changes. Called once at mount with the rest caption. |
| `play` | `boolean` | `false` | Walks a short pointer tour in a loop until the pointer or focus arrives; resumes after they leave. Under `prefers-reduced-motion` the figure rests. |

A figure fills its parent's **width** at a **5:4** aspect ratio. The drawing is a `400 × 320` viewBox, orthographic isometric at rest (`k = sin(elevation) = 0.5`, a 2:1 view). No perspective, no hidden-line removal: plates are filled with the ground colour and painted back to front.

### React / Next

```tsx
import { Slow } from "@lucasmarkes/hairline/react";

export function LineIdle() {
  return <Slow intensity={0.5} play theme="light" onRead={(t) => console.log(t)} />;
}
```

Import any of the thirty-three PascalCase names from `@lucasmarkes/hairline/react`. Each renders a `div`, takes the options plus any `div` attribute, and forwards its ref. The entry is a client module, so a Server Component can render it with no `"use client"` of its own. The SVG is mounted in a layout effect (empty box on the server).

### Plain HTML / vanilla JS

```js
import { slow } from "@lucasmarkes/hairline";

const figure = slow(document.getElementById("figure"), { play: true });
figure.update({ intensity: 0.8 }); // omitted keys stay; `undefined` resets to default
figure.destroy();
```

One lowercase function per figure. That is also the shape of a Svelte action: `use:slow={{ intensity }}`.

Without a bundler:

```html
<div id="figure" style="width: 400px"></div>
<script type="module">
  import { slow } from "https://esm.sh/@lucasmarkes/hairline";
  slow(document.getElementById("figure"));
</script>
```

The 33 functions / components: `riffle`, `terrain`, `exploded`, `phosphor`, `slow`, `turntable`, `keyboard`, `elevator`, `phone`, `laptop`, `terminal`, `cabinet`, `branches`, `vault`, `lockers`, `padlock`, `patch`, `dish`, `router`, `loupe`, `sieve`, `rail`, `plug`, `query`, `drawer`, `basket`, `plot`, `hub`, `relay`, `settle`, `format`, `rebuild`, `stack`.

### Theme tokens

Set on the figure or any ancestor. `--hairline-plate` must be the colour the figure sits on: it hides what is drawn behind each plate.

| Property | Light default | Role |
| --- | --- | --- |
| `--hairline-plate` | `#ffffff` | Plate fill (the surface) |
| `--hairline-hi` | `#232327` | Lit stroke: the thing selected |
| `--hairline-edge` | `#a4a4ac` | Silhouettes |
| `--hairline-mid` | `#c3c3c9` | Every other stroke |
| `--hairline-lo` | `#e0e0e4` | What recedes |
| `--hairline-stroke` | `0.9` | Stroke width, CSS pixels at any size |

A bundle that imports one figure carries one (tree-shakeable). All thirty-three are about 63.5 kB gzipped on the site; the package size-limit for the vanilla bundle is 42.3 kB minified.

## How figures are authored

A figure is **code**, not a static SVG file. Each package figure is a TypeScript engine:

- Source: `/workspace/tools/hairline/packages/hairline/src/figures/<id>.ts`
- Shared maths: `src/core/iso.ts` (orthographic camera, `proj` / `unproj`, rounded prisms)
- Clocks: `src/core/motion.ts` (springs for continuous pointer input, 700 ms ease-out tweens for discrete picks)
- Lifecycle: `src/mount.ts` wraps an engine, injects the SVG, and returns `{ update, destroy }`

An engine looks like `mount({ stage, svg, read }, value)` and returns `{ set, destroy }`. It draws solids with the kernel (`prism` of two rounded rings: a silhouette and one crease), tests the pointer in **world** units against the rest or target pose (never against the pixels currently drawn), and writes a short caption to `read.textContent` (`cell 4·2`, `lock 3`, or `rest`).

To draw a **new** figure, use the create skill, not a traced SVG:

1. Concept on one line: an object, what the pointer does, what the read-out says.
2. Write `<name>.js` against `HL` (see `skills/hairline-create/examples/terrain.js` and `riffle.js`).
3. `node skills/hairline-create/build.mjs <name>.js` writes a self-contained `hairline-<name>.html`.
4. `look.mjs` and `validate.mjs` check it against ten rules.

`/hairline-adopt file.svg` measures an existing SVG and rebuilds the object as Hairline solids. It does not trace paths and does not animate the original file.

Rules that matter for us: one figure, one idea; rest must already be a composition; no labels in the drawing (names go to the read-out); no colour, fill or glow to carry meaning (one stroke in four weights); no `requestAnimationFrame` of your own (`register(stage, tick)` with springs or tweens); it must read at 240 px.

## How animation works

- **Continuous input** (where the pointer is): a spring, because the target moves every frame. Defaults `k 100 · c 18 · m 1`.
- **Discrete pick** (which card, which floor): a tween on Linear's lift curve, 700 ms, optionally staggered.
- **Play** is not a CSS loop. The stage walks an unseen pointer through 3–6 viewBox stops (a "tour"), then leaves. That is the sentence a stranger sees with no hand on the page.
- **Dilate time** (Slow): the world keeps moving; hover springs the clock rate down without stopping it.
- **Push the camera** (Turntable): a flick adds velocity; friction bleeds it; detents catch a quarter turn.
- **Paint and decay** (Phosphor): the pointer excites dots; they fade; an idle loop returns.
- Under `prefers-reduced-motion`, springs and tweens land in one step, Phosphor and Slow hold still, and `play` does not run. The figure can still answer the pointer.

## Usage notes for the Stamped twin

The twin is clay isometric, with colour only for state: flow green `#2F9E6A`, bottleneck coral `#F75440`, constraint amber `#E0A526`, selection ink. Type is Space Grotesk, Geist and Geist Mono.

Hairline is a **monochrome line** language. Do not map Stamped state colours onto `--hairline-hi` / `--hairline-edge`. That would colour the stroke language itself, and Hairline's own rule is that a figure must not depend on colour. Keep Hairline figures in their four stroke weights. Put Stamped state on our overlays, badges and plant parts, not inside Hairline's strokes.

`--hairline-plate` must match the surface the figure sits on (the twin's page ground). `--hairline-hi` can stay near ink, so a selected part reads as selected, in Hairline's terms.

What to borrow:

- **Motion patterns**, not the stock objects, for zoom, selection and flow: neighbour falloff (Riffle, Cabinet, Terrain), hop-by-hop path lighting (Relay), time dilation on a running line (Slow), a sprung car between floors (Elevator), a loupe that magnifies as it is dragged (Loupe), a tile that rises and whose link goes solid (Hub), layers that open and a layer that is picked (Exploded, Stack, Drawer).
- **Empty and ask states**, small (160–240 px) above a heading and one action: Query for "ask about this plant", Sieve / Basket / Plot when a study has nothing in it, Plug when a live-actions add-on is locked.
- **New plant figures later**, through `hairline-create` or `hairline-adopt` on our indexed SVG kit, so a furnace or a press is a Hairline solid with one pointer variable. That is how agents should model a specific plant, not by compositing these 33 as clip-art.

What not to do:

- Do not drop Slow or Turntable in as a stand-in for a named line. They are metaphors, and they carry no plant figures (and we invent none).
- Do not ship the Marks shelf or adopted brand pages.
- Do not add CSS keyframes or lottie around a Hairline SVG; drive motion through `intensity`, `play`, and the pointer, or write a new engine on the same springs.
- Honour `prefers-reduced-motion`.

## Top 10 relevant figures

These are the ones to look at first for plant operations: machines, flows, process lines, charts, timelines, loops, zoom, selection. Contact sheet: [`contact-sheet.png`](contact-sheet.png).

| # | Figure | Path | What it shows | How we might use it |
| --- | --- | --- | --- | --- |
| 1 | **Slow** | `packages/hairline/src/figures/slow.ts` | Crates riding a belt through a gate. Hovering slows the clock without stopping it. | The motion pattern for a process line. Idle `play` shows flow; hover is "read this step". Not a named plant. |
| 2 | **Elevator** | `…/elevator.ts` | Four floors, shaft open, car inside. Pointer height picks the floor; the car travels there. | Vertical transfer, level changes, a sprung drill-in between storeys of a plant. |
| 3 | **Turntable** | `…/turntable.ts` | Blocks on a turntable. A flick spins it; it settles on the nearest quarter turn. | Indexing / rotary tables, a selection that coasts and catches. |
| 4 | **Loupe** | `…/loupe.ts` | A stand loupe on a blank ruled sheet. The pointer drags it; rules pass enlarged under the glass. | The zoom / inspect gesture. Pair with our map, not as the map itself. |
| 5 | **Hub** | `…/hub.ts` | A hub with eight tiles on dashed links. The tile under the pointer rises and its link turns solid. | Company or department topology; selection highlight (rise + solid link). |
| 6 | **Relay** | `…/relay.ts` | A hub with four branches. The path to the leaf under the pointer lights hop by hop. | Tracing a route through departments; showing which steps a study walks. |
| 7 | **Exploded** | `…/exploded.ts` | An app window in four layers. Moving across opens the gap; moving down picks a layer. | Drill-down into a machine or a study: open the stack, pick the layer. |
| 8 | **Cabinet** | `…/cabinet.ts` | A rack of twelve blades, a few half out. Pointer height pulls the nearest out, the farther the less. | A bank of machines in a department; neighbour-falloff selection. |
| 9 | **Query** | `…/query.ts` | A question mark as a bent bar over a loose ball. The hook turns toward the pointer; the ball rolls after it. | The prominent "ask about this plant" affordance. Good as a 200 px empty/ask state. |
| 10 | **Rebuild** | `…/rebuild.ts` | A tree of packages. The one under the pointer rises, and every package that depends on it rises after it. | Upstream / downstream of a bottleneck: lift the step, then what depends on it. |

Close after these, still useful: **Settle** (crooked tiles snap into a tree as you approach — a plant coming into coverage), **Plot** (a bar chart whose tabs lift and drop back to zero — a chart empty state, never a place to invent numbers), **Patch** (cables lift, neighbours lean — routing between machines), **Riffle** (a card stands up, neighbours lean — study / compare cards), **Stack** and **Drawer** (open one layer or one bay), **Phosphor** (a loop you can paint — a cycle or a coverage trail), **Sieve** (stacked stages, one lifts, mesh bare — filters, or a staged process shown empty).

## Every figure in the gallery and the repo

Eight shelves, thirty-three package figures. Source for each is `/workspace/tools/hairline/packages/hairline/src/figures/<id>.ts`. Live on https://hairline.lucasmarkes.com/figures.

### Interfaces

| Figure | What it shows | Stamped relevance |
| --- | --- | --- |
| Exploded | Window in four layers; x opens the gap, y picks a layer. | High — drill-down. See top 10. |

### Data

| Figure | What it shows | Stamped relevance |
| --- | --- | --- |
| Terrain | 81 pillars on a plinth; they rise around the pointer and rest as a dune. | Medium — a coverage or "what's around this step" field, not a site plan. |
| Phosphor | 7×7 dot matrix playing a loop; pointer paint fades like phosphor. | Medium — cycle / trail. |
| Riffle | Tray of eight cards; the one under the pointer stands up; arrow keys walk them. | Medium — studies, compare, selection. |

### Machines

| Figure | What it shows | Stamped relevance |
| --- | --- | --- |
| Slow | Crates on a belt through a gate; hover slows time. | High — process flow. |
| Turntable | Blocks on a platter you flick; it catches on a quarter turn. | High — rotary / index. |
| Elevator | Four floors, a car that travels to the pointer's floor. | High — levels, transfer. |

### Devices

| Figure | What it shows | Stamped relevance |
| --- | --- | --- |
| Keyboard | 60 keys; the key under the pointer sinks, neighbours follow. | Low — neighbour-falloff is the useful bit, not the keyboard. |
| Phone | Phone in layers: glass, board, battery, shell. Same gesture as Exploded. | Low — keep Exploded. |
| Laptop | Thin laptop; pointer height sets the lid on a spring. | Low. |

### Coding

| Figure | What it shows | Stamped relevance |
| --- | --- | --- |
| Terminal | History in rows; pointer height scrolls, the line under it lifts. | Low. |
| Cabinet | Rack of twelve blades, nearest pulled out. | High — machine banks. |
| Branches | A commit graph; the commit under the pointer rises, then its history. | Medium — alternative routes, history of a path. |
| Format | Ten crooked lines; the pointer runs a formatter down, lines above snap square. | Low–medium — a "settle into a calibrated pose" metaphor, not a formatter. |
| Rebuild | Dependency tree; a package and what depends on it rise. | High — downstream of a bottleneck. |
| Stack | Five frames; pointer height picks one, frames above lift away. | Medium — layered drill-in. |

### Security

| Figure | What it shows | Stamped relevance |
| --- | --- | --- |
| Vault | Vault door, dial, three bolts; detents, then the combination draws the bolts. | Low — maybe a locked add-on, but a vault says "safe", not "plant". |
| Lockers | Twelve lockers, one ajar at rest; the one under the pointer opens. | Medium — bays / enclosures, one selected. |
| Padlock | Shackle lifts and swings as the pointer nears. | Low — locked live-actions could use Plug instead, which already means "not connected". |

### Connectivity

| Figure | What it shows | Stamped relevance |
| --- | --- | --- |
| Patch | 24-port panel; the cable under the pointer lifts, neighbours lean away. | Medium — routes, connections. |
| Dish | Parabolic dish on a gimbal; the pointer aims it on a spring. | Low — a sensor-aiming toy, not a plant object. |
| Router | Antennas lean toward the pointer, the nearest most. | Low. |
| Hub | Eight tiles around a hub; selected tile rises, link goes solid. | High — topology and selection. |
| Relay | Four branches; path to the leaf lights hop by hop. | High — route tracing. |
| Settle | Twelve crooked tiles slide into a tree as the pointer nears. | Medium–high — coverage assembling. |

### Empty

| Figure | What it shows | Stamped relevance |
| --- | --- | --- |
| Loupe | Stand loupe on a blank ruled sheet; drag to magnify empty rules. | High — zoom / inspect. |
| Sieve | Three test sieves over a pan; one rises, every mesh is bare. | Medium — empty filter, or staged absence. |
| Rail | Garment rail, seven bare hangers that rock and settle. | Low as clothing; the rail-and-settle motion could inform a transfer rail if we draw our own. |
| Plug | A plug on the floor is drawn toward a socket, stops short, falls back. | Medium — a locked or unconnected add-on (D267 live actions). |
| Query | Bent-bar question mark; hook turns, ball rolls after it. | High — ask about the plant. |
| Drawer | Three drawers; pointer height slides one out, empty inside. | Medium — open a bay or a department. |
| Basket | Wire basket tilts and shows a bare floor. | Low–medium — empty results. |
| Plot | Bar chart of seven flat tabs; they lift a little and drop back to zero. | Medium — chart empty state only. Never invent values. |

### Marks (skill, not in the package)

These are in `/workspace/tools/hairline/apps/site/public/skill/`. Do not ship the marks.

| Page | Prompt, briefly |
| --- | --- |
| `hairline-vercel.html` | Vercel triangle seats onto its pad: "No deployments yet." |
| `hairline-mastra.html` | Mastra spheres: a lone one is drawn in, a neck forms, stretches, lets go. |
| `hairline-notion.html` | Notion cube as an empty box; pointer height opens the lid. |

### Skill examples (not in the package, very relevant to learn from)

Also under `apps/site/public/skill/`. These show how a new figure should be conceived: an object, not a diagram.

| Page | Idea | Why it matters for Stamped |
| --- | --- | --- |
| `hairline-sidings.html` | "git branches", drawn as railway sidings and trains. | Transfer, routes, a plant rail. The follow-up was "make it read as a railway at a glance." |
| `hairline-funnel.html` | A sales funnel as a physical funnel. | Yield through stages, without numbers. |
| `hairline-clearance.html` | A rate limiter. | A throughput constraint / bottleneck metaphor. |
| `hairline-resend-belt.html` | Adopted from Resend's mark: a belt runs, letters ride it into a tray. | Another belt language, next to Slow. Do not ship the mark. |
| `hairline-linear-cycle.html` | Adopted from Linear: stripes are lanes; issues move lane to lane until done. | Stage-to-stage flow. Do not ship the mark. |
| `hairline-storm.html` | Weather over a city. | Low. |
| `hairline-deploy-liftoff.html`, `hairline-firecrawl-reader.html`, `hairline-cursor-tab.html` | Adopted brand gestures. | Useful as skill demos only. Do not ship the marks. |

## Layout of the repo, for agents

```
/workspace/tools/hairline
  packages/hairline/src/core     iso, motion, stage, styles
  packages/hairline/src/figures  the 33 engines
  packages/hairline/src/mount.ts public lifecycle
  packages/hairline/src/index.ts vanilla entry
  packages/hairline/src/react.tsx React entry
  packages/hairline/dist         built package (after pnpm build)
  skills/hairline-create         /hairline-create (kernel, rules, examples)
  skills/hairline-adopt          /hairline-adopt
  apps/site                      the public site, including public/skill/*.html
  fixtures/vite-vanilla          plain DOM example (all 33 mounted)
  fixtures/next-app              Next example
```

## Contact sheet

`contact-sheet.png` in this folder is a still of the top ten, mounted from the local build with `play: true`, light theme, default intensity. Regenerated by `node render-sheet.mjs`.
