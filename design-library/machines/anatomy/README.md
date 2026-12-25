# Stamped machine anatomy: detailed machine figures

Detailed isometric drawings of real plant machines, built in code with the
[anatomy](https://github.com/wheresryan22/anatomy) skill and kit (MIT, vendored in `kit/` and
`scripts/` from upstream commit `1482e84`, 18 Oct 2026). Each one is a whole machine drawn from its
real parts: bolts, seams, flanges, gauges, pipework. One part, the sensor or component the twin reads,
is lit in Stamped coral.

## How this differs from the twin components

| | `design/living-digital-twin/components/` | `design/machine-anatomy/` (this folder) |
|---|---|---|
| Purpose | Plant Twin line views, product UI | Explainers, technical walkthroughs, deck and web figures about one machine |
| Detail | Simple clay icon, about 5 to 20 shapes | About 100 to 350 real parts, readable at 4× zoom |
| Scale | 32 px per grid square, shared across a line | One machine per figure, own camera |
| Colour | 7 Dec state grammar (cobalt, coral, red, green) | Ink and clay grey, one coral accent on the part the twin reads |

Brand placement follows `design/brand-book/DESIGN.md`: use these figures where one machine is the
point (what the twin models, where a sensor sits, how a maintenance flag is raised). Do not use them as
wallpaper behind copy, and do not use them for whole-line views in product UI. Use the twin components for those. The marketing site is
the exception: its plant scenes are built from these figures (ADR-053).

## Layout

- `stamped.mjs`: the Stamped theme (maps the kit's `--anatomy-*` tones to Stamped tokens) and
  `writeFigure()`, which writes the live pages and standalone SVGs for a figure.
- `kit/`, `scripts/`: vendored anatomy kit (geometry, lathe, tubes, audit) and checks
  (`capture.mjs`, `drive.mjs`, `lines.mjs`). Leave them unchanged so upstream refreshes stay simple.
- `figures/<name>/build.mjs`: one figure. It writes `<name>.html`, `<name>-light.html` (framed card with
  caption and readout) and `<name>.svg`, `<name>-light.svg` (styled standalone SVG).
- `export.mjs` → `export/<name>/`: flattened SVGs (plain attributes, no CSS, for Figma, PowerPoint and
  Slides) and PNGs at 2× and 4×, plus `export/index.html` as a contact sheet.

- `web-sprites/render.mjs`: renders figures as website sprites with one shared camera, in light, dark and
  orange finishes. The website's copies are in `public/brand/v2/plant/`. The usage notes are at the top of the file.

## Figures (22 Dec 2026)

Figs 1 to 12 cover Twin Line A (forging, heat treatment, machining, inspection, dispatch). Figs 13 to 18
widen the library to continuous process, the boiler house, plant utilities, plastics and the control
cabinet the twin plugs into.

| Fig | Folder | Machine | Lit part (what the twin reads) | Sections | Checks |
|---|---|---|---|---|---|
| 1 | `bogie-furnace` | Bogie-hearth heat-treatment furnace, door raised, car part out | Zone 2 control thermocouple | base, structure, door, burners, utilities, bogie, load, controls, instruments, sensor | Line ends 0. No geometry audit (built without the recorder) |
| 2 | `forging-press` | Four-column hydraulic forging press with power unit | Main-cylinder pressure transmitter | base, structure, crosshead, process, load, drive, utilities, controls, sensor | Line ends 0. No geometry audit |
| 3 | `pump-skid` | End-suction centrifugal pump, motor, valves and gauges | Drive-end bearing accelerometer | base, drive, coupling, process, suction, discharge, controls, sensor | Audit passed, line ends 0 |
| 4 | `air-compressor` | Screw compressor package (side panel off), receiver, dryer | Discharge pressure transmitter | base, structure, drive, process, receiver, dryer, utilities, controls, sensor | Audit passed, line ends 0 |
| 5 | `billet-in` | Strapped billet bundle on a pallet on a platform floor scale | Corner load cell | base, scale, structure, load, controls, utilities, sensor | Audit passed, line ends 0 |
| 6 | `induction-heater` | Billet magazine, three coil boxes (one opened), exit table, power cabinet, cooling skid | Exit pyrometer | base, structure, feeder, process, load, drive, utilities, controls, sensor | Audit passed, line ends 0 |
| 7 | `quench-tank` | Agitated oil bath with load elevator, pump and heat exchanger | Quenchant RTD | base, structure, elevator, process, load, drive, utilities, controls, sensor | Audit passed, line ends 0 |
| 8 | `cnc-lathe` | Slant-bed turning centre, door open, chuck, turret, chip conveyor | Spindle vibration and load sensor | base, structure, spindle, drive, turret, load, chip-conveyor, utilities, controls, sensor | Audit passed, line ends 0 |
| 9 | `vmc` | Vertical machining centre, viewer side cut away, tool carousel, vise | Spindle sensor | base, structure, spindle, atc, table, load, utilities, controls, sensor | Audit passed, line ends 0 |
| 10 | `cmm` | Bridge coordinate measuring machine on a granite table | Touch-trigger probe | base, table, bridge, load, utilities, controls, sensor | Audit passed, line ends 0 |
| 11 | `conveyor` | Powered roller conveyor with gearmotor drive and parts | Photo-eye | base, structure, process, drive, load, controls, utilities, sensor | Audit passed, line ends 0 |
| 12 | `dispatch` | Pallets on a floor scale and a pallet jack, packing table, roller shutter | Fixed-mount barcode scanner | base, structure, scale, load, handling, controls, utilities, sensor | Audit passed, line ends 0 |
| 13 | `rotary-kiln` | Inclined rotary kiln on two tyres, girth gear drive, feed housing, firing hood cut away | Shell scanner (pyrometer) | base, structure, drive, process, load, utilities, controls, sensor | Audit passed, line ends 0 |
| 14 | `steam-boiler` | Packaged fire-tube boiler with burner, gas train, steam trim, feed pump and economizer | Flue-gas O2 analyser probe | base, structure, process, burner, fuel, economizer, utilities, controls, sensor | Audit passed, line ends 0 |
| 15 | `heat-exchanger` | Shell-and-tube exchanger on saddles, shell cut away to the bundle, valve manifold with bypass | Outlet temperature transmitter | base, structure, process, shell-side, tube-side, manifold, controls, sensor | Audit passed, line ends 0 |
| 16 | `injection-moulding` | Hydraulic injection moulding machine, toggle clamp, mould open, banded barrel and hopper | Barrel zone 1 thermocouple | base, clamp, mould, load, injection, structure, drive, utilities, controls, sensor | Audit passed, line ends 0 |
| 17 | `cooling-tower` | Induced-draft counterflow cell, front wall cut away to fill and sprays, fan deck | Fan gearbox accelerometer | base, structure, process, drive, access, utilities, controls, sensor | Audit passed, line ends 0 |
| 18 | `control-cabinet` | PLC cabinet with the door open: DIN rails, PLC and I/O, terminals, ducts, switch | Edge gateway tap module | base, structure, door-devices, power, plc, terminals, wiring, network, sensor | Audit passed, line ends 0 |

All readouts on the cards are illustrative. Use the files in `export/` for decks, Figma and the web:
`<name>-light.svg` / `<name>-dark.svg` (flat, transparent) and `@2x.png`. The flat SVGs match the
styled originals to within 0.03% of pixels (all eighteen measured 0.025% or less on 22 Dec). Halos are kept as an
SVG blur filter. Run `node export.mjs --no-halo` for PowerPoint and Slides, which ignore SVG filters.
`node export.mjs --all --check-sections` confirms nothing is drawn outside a section.

Known weak spots: the furnace mouth is partly hidden by the load, the press's upper die is partly hidden
by the crosshead edge, the pump's suction reducer is concentric (real ones are eccentric), and the
compressor's oil hose loop is not shown closed. The lathe's boring bar stops short of the bore and its
chip curls are faint at 1×. The induction heater's billet inside the opened coil is mostly hidden. The
billet bundle shows 23 billets. The dispatch scanner and table items are simple. The kiln is shortened
to fit the card, its clinker bed is mostly hidden by the cut wall, and the hood seal ring is out of view.
The boiler's furnace tubes are not shown and its economizer has no water-side piping. The exchanger's
tube bundle is drawn as one solid with tube lines. The moulding machine has no hydraulic or mould water
hoses. The cooling tower's fan blades have no pitch. The cabinet door shows the back of its devices, and
individual wires are implied by the ducts. Most figures run past
150 parts (about 100 to 350) once utilities are drawn.

## Line A coverage

Every asset in `design/living-digital-twin/spec/line-a.json` (forging to dispatch) has a figure.

| Line A asset | Figure |
|---|---|
| `billet-in` Billet in | `billet-in` (Fig 5) |
| `heater-1` Induction heater | `induction-heater` (Fig 6) |
| `press-1` Forge press | `forging-press` (Fig 2) |
| `furnace-2` Heat treatment furnace | `bogie-furnace` (Fig 1) |
| `quench-1` Quench tank | `quench-tank` (Fig 7) |
| `cnc-1` CNC turning | `cnc-lathe` (Fig 8) |
| `cnc-2` CNC milling | `vmc` (Fig 9) |
| `cmm-1` Inspection | `cmm` (Fig 10) |
| `conv-1` Conveyor | `conveyor` (Fig 11) |
| `dispatch` Dispatch | `dispatch` (Fig 12) |

## Recolouring a section

Each figure is split into named sections, for example `drive`, `process`, `load` or `sensor`. The
standard names are listed in `SECTIONS` in `stamped.mjs`. A figure may add its own names, such as
`door`, `turret` or `coil`. A section can take a state from the 7 Dec colour grammar or any colour.
The state recolours that section's fills and lines from one tint, and keeps its shading and line
hierarchy:

| State | Light | Dark | Meaning |
|---|---|---|---|
| `constraint` | #1D4ED8 | #60A5FA | The line's constraint |
| `proposed` | #F75440 | #F75440 | A proposed change |
| `fault` | #D0312D | #F27470 | A hard stop or fault |
| `improved` | #28865A | #5CCB97 | The Improved verdict |
| `dimmed` | | | Fades the section back to give context |
| `#RRGGBB` | | | Any tint |

There are four ways to use it:

- **Live in a page or the product.** Set `data-state="constraint"` on the `<g data-section="drive">`
  groups of the styled SVG. For a custom colour, set `data-tint` and `style="--tint:#7C3AED"`. CSS does
  the rest.
- **At build time.** Run `node figures/pump-skid/build.mjs --states drive=constraint,sensor=fault`,
  or pass `states` to `writeFigure`.
- **Exported files.** Run `node export.mjs pump-skid --state drive=constraint`. This writes a flat SVG and
  PNG of that variant, and `--state-sheet` writes a review grid of each section in turn.
- **Figma.** In the flat SVGs every section is a named layer group (`drive`, `drive-2` when the paint
  order splits it). Select the group and swap its selection colours. `<name>.sections.json` lists the
  groups.

## Build

```powershell
node figures/pump-skid/build.mjs
node export.mjs --diff
```

Needs Node 20.10+ and Chrome for the captures and the export.

## Rules for new figures

Read the upstream `SKILL.md` and `references/craft.md` first. In short: a real machine built from many
small purposeful parts, solids painted in depth order, kit shading, exactly one lit part, every line
ending on something, pipes routed port to port. Readout values on cards are illustrative, not plant
figures. No vendor names or logos on the machines.
