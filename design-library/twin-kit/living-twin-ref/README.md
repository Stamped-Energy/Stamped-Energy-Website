# Stamped, Living Digital Twin: isometric reference design

> **Approved visual standard.** Vinayak approved this on 29 Nov 2026 as the reference design for Stamped
> digital twins and product visuals: 2.5D isometric machines on a mostly 2D floor, chosen over flat 2D
> diagrams and full 3D. New twin and product visuals should follow this style and spec.

A 2.5D isometric view of one production line (Line A, Components, forging to dispatch), drawn from a
layout spec. Agents assemble a line by writing JSON. The renderer and archetype library do all the drawing.
All values shown are illustrative example data, not plant figures.

## Files
- `spec/line-a.json`: the layout spec (line, zones, machines, connections, views).
- `src/renderer.js`: `renderTwin(spec, view)` returns an SVG string. Pure function, works in the browser or Node.
- `src/archetypes.js`: machine library (pallets, heater, press, furnace, quench, cnc, inspection, conveyor).
- `src/iso.js`: true 30 degree isometric projection plus box, cylinder and face-quad primitives.
- `src/tokens.js`: Stamped colour tokens and the clay-grey state palettes.
- `index.html`: interactive view. Click a machine to select it, click the floor to clear.
  `?view=normal|bottleneck|selected`, `?spec=path.json`.
- `export-components.mjs`: writes the standalone machine SVGs, manifest and contact sheet (see below).
- `render.mjs`: renders the stills with headless Chromium (`node render.mjs 2` for 3840x2160, `1` for 1920x1080).
- `stills/`: a (normal), b (furnace as the constraint, in cobalt), c (CNC-1 selected, rest dimmed). The checked-in PNGs predate the 7 Dec colour grammar. Re-render with `node render.mjs` to match the code.
- `fonts/`: DM Sans and Spline Sans Mono, loaded with @font-face. Older Geist and Space Grotesk files are still in the folder and unused.

Run locally: `npm i` once (Playwright), then `node render.mjs 2`. The script points Playwright at the cached
Chromium in `~/.cache/ms-playwright/chromium-1243`; set `CHROME=/path/to/chrome` to use another one.
For the interactive page, serve the folder (any static server) and open `index.html`.

## Visual rules baked in
- Machines are clay grey (white mixed toward ink #202020 at 5%, 11.5%, 20%), flat shading on 3 faces, 1px grey edges.
- Colour follows the Industrial Workbench grammar: normal flow and running machines are ink and grey, the constraint (including a bottleneck lane) is cobalt #1D4ED8, a proposed change is coral #F75440, a fault or stop is red #D0312D, and green #25774F is only the Improved verdict. No amber. Ink for selection.
- Flow runs in a lane on the floor in front of the line, so arrows land on a machine's visible front face.
- Zone names are lettered on the floor plane, outside the dashed zone boundary.
- Machine labels are placed automatically: the renderer tries spots near each machine's back-top corner and
  keeps the first one clear of other machines and labels, adding a leader line when it has to lift the label.
- No gradients, glows, shadows, glass or grain.

## Machine components (standalone SVGs)
`components/` holds every archetype as its own file, for use in the product outside the line renderer.

- `components/svg/<variant>--<state>.svg`: 245 files, 49 variants (every archetype plus extra params, such as pallets
  in boxes, billets and plates) by 5 states (`normal`, `selected`, `bottleneck`, `constraint`, `dimmed`).
  Each one is tightly cropped, has a transparent background and contains no text, so it needs no fonts.
- `components/manifest.json`: for each SVG, its file, archetype, params, state, pixel `size`, `anchor`
  (where the footprint origin, grid point (0,0,0), sits inside the SVG), `footprint` {w, d} in grid units
  and `height`. Every component uses the same scale: `unit` = 32 px per grid square.
- `components/contact-sheet.png`: all 245 on one sheet, rows by variant and columns by state.

To place a component with its footprint origin at grid (gx, gy):
```js
const P = (x, y) => [ox + (x - y) * m.projection.cos30 * m.unit, oy + (x + y) * 0.5 * m.unit];
const [px, py] = P(gx, gy);
img.style.left = `${px - c.anchor.x}px`; img.style.top = `${py - c.anchor.y}px`;
```
At another scale k, multiply the unit, size and anchor by the same k. Draw components back to front by
increasing `gx + w/2 + gy + d/2`. The `selected` variant includes its floor brackets, which reach 0.55
units past the footprint.

Regenerate with `node export-components.mjs` (or `npm run components`) after any archetype or palette
change. The line view and the components share the same code, so they always match.

## Spec format
```jsonc
{
  "version": 1,
  "canvas": { "width": 1920, "height": 1080, "fit": { "x": 70, "y": 118, "w": 1780, "h": 900 }, "stroke": 1 },
  "line": { "id": "line-a", "name": "Line A", "product": "Components", "subtitle": "...",
            "kpis": [ { "label": "Load", "value": "76%" } ] },          // example values only
  "layout": { "gap": 1.1, "zoneGap": 0.8, "zonePad": 0.6, "depth": [-2.3, 3.0] }, // grid units
  "floor": { "walls": { "height": 0.9 } },        // optional "x":[a,b], "y":[a,b], "grid":1; auto-fits zones if omitted
  "flowLane": { "y": 2.45 },                      // optional; defaults to just in front of the deepest machine
  "zones": [ { "id": "forging", "label": "Forging" } ],                   // optional "x":[a,b], "y":[a,b]
  "machines": [
    { "id": "press-1", "code": "FP-1", "type": "press", "name": "Forge press", "zone": "forging",
      "params": {},            // archetype options, e.g. pallets {count, cargo:"billets"|"boxes"}, conveyor {length}
      "at": [10.0, 0] }        // optional grid centre; omitted = auto placed in spec order within its zone
  ],
  "connections": [ { "from": "press-1", "to": "furnace-2" } ],
  "views": {
    "<name>": {
      "caption": "text under the KPIs",          // or "scenario": "..." (shown as "Scenario: ...")
      "states": { "<machineId>": "bottleneck" | "constraint" | "dimmed" | "normal" },
      "connections": { "<from>><to>": "bottleneck" | "constraint" },
      "selected": "<machineId>", "dimOthers": true,
      "queues": [ { "machine": "<machineId>", "count": 14 } ],   // parts staged in front of a machine
      "callouts": [ { "machine": "<id>", "offset": [dx, dy], "title": "...", "tag": "Bottleneck",
                      "rows": [["Utilisation", "100%"]], "footnote": "Example data", "action": "Open process model" } ]
    }
  }
}
```
Grid: x runs along the line (down-right on screen), y runs across it (down-left), z is up. One unit is one
grid square. The SVG output gives every machine `<g class="machine" id data-machine-id data-type data-state>`
so a host app can hit-test, highlight or attach the machine's process model.

## Adding an archetype
Add an entry to `ARCHETYPES` with `footprint(params) -> [w, d]`, `height(params)` and `draw(ctx, params)`.
Build it only from `box`, `cyl`, `quadX/Y/Z` and `line` with `ctx.pal` colours, back to front, so it inherits
every state (normal, bottleneck, constraint, dimmed, selected) for free.

## Client line twins (`lines/`)
Each folder under `lines/` is one illustrative twin of a client or prospect line, in this same style. None is a
live Stamped deployment. Line names are internal: keep them in folder and spec names, off public pages.
Each folder has `spec.json`, `stills/<view>@2x.png` and `stills/<view>-1x.png` (normal plus one scenario), and a
`README.md` listing assumed equipment and known weak spots. `lines/contact-sheet.png` shows every twin's normal
view with client names replaced by the line category (`node lines/contact-sheet.mjs` rebuilds it).

Render one twin: `node render.mjs --spec lines/<slug>/spec.json` (every view, 2x and 1x).
In the browser: `index.html?spec=lines/<slug>/spec.json&view=<view>` (`&anon=1` swaps the title for `line.category`).

No plant figures appear on any twin. Callouts carry names and states, marked as example scenarios. The one
exception is the approved heater trial result on the aluminium forging line.

### Spec features added for these twins
- `layout.rows` plus `zone.row`: lay a line out in several rows (`dir` 1 or -1, `x0`, `y`); flows turn between rows.
- `zone.grid {cols, gapX, gapY, y0, frontPad}`: a machine cell drawn as a grid, off the flow lane.
- `zone.x0`, machine `dx`, `dy`, `gapAfter`: nudge placement. `near {machine, dx, dy}`: place beside another machine.
- `connections[].kind: "data"`: dashed ink link for data sources (SCADA, DCS, records, lab).
- `assumed: true` on a machine or zone: dashed footprint plus an "assumed" tag. `assumedAll: true`: whole twin
  assumed, dashed footprints without tags, plus "Assumed equipment" in the legend.
- `marks: true` on a machine whose archetype has marks (pusher furnace zones): names lettered on the floor.
- `zone.sublabel`: a second, smaller floor line under the zone name.
- `label: false`, `labelPosition: "front"`: hide a machine label or put it in front of the machine.
- View `keep: [ids]`: keeps those machines and their links undimmed during a selection.
- Callout `anchor: "front"` and optional `rows`; the footnote defaults to "Example scenario".
- `canvas.fitMachines: true`: fit the frame to machine tops as well as the floor.
- `line.title`, `line.category`, `line.note` (array of header lines); KPIs are optional.

### New archetypes
38 archetypes were added in `src/archetypes-plant.js` (46 in total), each exported in all 5 states under
`components/svg/` with manifest entries, same unit (32) and footprint-origin anchor: screw-press, hammer,
tank-line, batch-furnace, continuous-furnace, induction-hardener, grinder, broach, hobber, weld-cell, compressor,
pump, melt-furnace, moulding-line, lab, shot-peen, saw-gantry, booth, bogie-furnace, vessel, strander, extruder,
injection-moulder (and diecast variant), bench-station, test-rig, reactor, column, dryer, boiler, cooling-tower,
records, dcs, trim-press, pusher-furnace, washer, core-shooter, vmc, centreless-grinder. Pallets also take
`plates` and `bins` cargo.
