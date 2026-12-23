# Plant twin SVG kit: instructions for agents

This kit draws a plant floor for the Stamped plant twin from a layout JSON. Every element is its own SVG under `parts/`, listed in `index.json`. You edit JSON; the composer turns it into one SVG in the clay isometric style. Do not hand-edit composed SVGs, and do not draw new art inside a layout.

## What is where

| Path | What it is |
| --- | --- |
| `index.json` | Every part: id, file(s), category, kind (sprite or template), anchor, ports, footprint, allowed states, colour tokens. Read this first. |
| `parts/machines/` | 49 machine types x 5 states (normal, selected, bottleneck, constraint, dimmed), one SVG each. |
| `parts/floor`, `building`, `zones`, `coverage`, `flows`, `roads`, `vehicles`, `markers`, `labels` | Templates: SVG with `{{params}}` the composer fills with projected points. |
| `tokens.json` | Colours, by state. Colour follows state only: coral bottleneck, amber stale or constrained, ink selected, green material flow. |
| `schema/` | `plant-layout`, `company-layout` and `view` JSON Schemas. |
| `layouts/` | The three notional plants, the company and Line A. |
| `examples/plant-4-press-shop.json` | The worked example below. |
| `composer/compose.mjs` | The deterministic composer. Same JSON in, same SVG out. |
| `tools/` | `validate.mjs`, `render-png.mjs`, `line-to-layout.mjs`, `make-sprites.mjs`, `build-index.mjs`, `make-parts.mjs`, `parts-sheet.mjs`. |
| `renders/`, `proof/` | Composed output, and side-by-side checks against the screens. |
| `index.html` | Parts sheet. Open it to see every part. |

## Coordinates

- Grid units, about 1 m each. `x` runs along the long wall (down and right on screen), `y` across (down and left), `z` up.
- A machine's `at` is its footprint centre. Its footprint and height come from its type (see `index.json`, `footprint` and `height`).
- Rectangles are `{ "x": [from, to], "y": [from, to] }`, from lower to higher.
- Department lettering runs along the front edge (`y` = `to`) from the left. Keep flows off the last unit of a department's front edge.
- Flows are straight runs: each segment changes `x` or `y`, not both. The arrow head goes on the last segment.
- Global ids are `<plant id>.<machine id>`, e.g. `p2.an1`. Views use global ids.

## Model a plant, step by step

1. **Copy a layout.** Start from the nearest plant in `layouts/` or from `examples/plant-4-press-shop.json`. Give it a new `id` (`p5`) and `name`.
2. **Set the building.** `building.x` and `building.y` from the plant drawing. Add `columns` if you know the column grid; they also give the A, B, C and 1, 2, 3 references.
3. **Add departments.** One rectangle per department, bay or store. Use `kind: "buffer"` for WIP and stores, `kind: "support"` for utilities, tool room and labs off the route.
4. **Add aisles and docks.** Aisles are rectangles; docks sit on the `left` or `right` wall with an `at` range along `y`.
5. **Place machines.** Pick `type` from `index.json` (parts with `"category": "machines"`; the part id is `machines/<type>`). Set `code` (map label, e.g. `PL-2`), `name`, `dept` and `at`. Mark WIP and stock `"buffer": true`.
6. **Draw flows.** Polylines from one machine's out side to the next machine's in side. Use `ports` in `index.json` to find the sides (in = west face, out = east face, back, front). Use `kind: "transfer"` for flows that leave the building.
7. **Set coverage.** In `coverage`, list machines that are `stale`, `history` (recorded history only) or `missing` (not modelled). Unlisted machines are modelled. List unconfirmed machines in `assumed`. Never mark something modelled that is not.
8. **Validate.** `node tools/validate.mjs layouts/p5.json`. Fix every error: unknown types, overlaps, machines outside the building, bad references. Warnings flag diagonal flows and machines poking out of their department.
9. **Compose.** `node composer/compose.mjs layouts/p5.json --out renders/p5.svg`. Add `--view my-view.json` to set state, markers and labels, or put a default `view` in the layout.
10. **Look at it.** `node tools/render-png.mjs renders/p5.svg renders/p5.png` (needs Playwright; set `PLAYWRIGHT_MODULE` and `CHROME` if they are not on the default path). Check labels do not touch lettering or each other, flows do not cross lettering, nothing clips at the edges. Then rebuild the parts sheet with `node tools/parts-sheet.mjs`.
11. **Add it to a company.** In `layouts/company.json`, add `{ "plant": "p5", "layout": "p5", "at": [x, y] }` and any roads and transfers.

## Views

A view sets how the scene is drawn. See `schema/view.schema.json`. The common ones:

```json
{
  "state": { "p2.an1": "bottleneck", "p3.gr1": "constraint" },
  "markers": [
    { "gid": "p2.an1", "kind": "question-bottleneck" },
    { "gid": "p3.br1", "kind": "most-often" }
  ],
  "flowState": { "p2.p2-rv-an": "bottleneck" },
  "labels": ["p2.an1", "p3.br1"],
  "labelTag": { "p3.gr1": "stale" }
}
```

Markers for bottlenecks:

- `question-bottleneck`: solid coral ring. The step that limits the answer to the question in hand.
- `most-often`: dashed ink ring, set wider. The step that limited output most often across past runs and studies, counted within the current scope (the group, or one plant).
- `both`: both rings, when they are the same step.
- `selection` and `constraint` are also available.

## Worked example: Plant 4, a press shop

`examples/plant-4-press-shop.json`, rendered at `renders/plant-4-press-shop.png`.

1. Building 48 x 28 with columns every 12 units along `x` and at 0, 14, 28 across.
2. Six departments: Coil store (buffer) and Blanking at the back left, Press line at the back right, Dispatch (buffer), Weld cells and Inspection along the front. A main aisle at `y` 12.8 to 15.2 and a cross aisle at `x` 10.3 to 11.7.
3. Machines: three coil pallets (`pallets`, `cargo: "plates"`), `BL-1` blanking `press` and `SH-1` shear (`trim-press`), `PL-1` to `PL-3` (`press`) at `x` 29, 35.5 and 42, `WC-1` to `WC-3` (`weld-cell`), `IN-1` (`inspection`), `TR-1` (`test-rig`), three dispatch pallets.
4. Flows along the machine centre line at `y` 6 through the press line, then down the main aisle at `y` 13.4 into the weld cells, across to inspection, and back along `y` 14.6 to dispatch. Two separate aisle lanes keep the flows from overlapping.
5. Coverage: `SH-1` stale, `WC-3` recorded history only and not yet confirmed on site (`assumed`), `TR-1` not modelled.
6. `node tools/validate.mjs examples/plant-4-press-shop.json` gives `ok`. `node composer/compose.mjs examples/plant-4-press-shop.json --out renders/plant-4-press-shop.svg` draws it.

## From a line spec

If you only know the order of machines on a line, write a line spec (see `examples/line-a.line-spec.json`: zones in a row, machines with a zone, connections) and run `node tools/line-to-layout.mjs <spec> layouts/<id>.json --id <id>`. It spaces the machines and writes a placed layout you can then edit like any other.

## Adding a machine type

1. Add an archetype to `composer/lib/archetypes-plant.mjs`: `footprint(params)`, `height(params)` and `draw(ctx, params)` using the helpers in `composer/lib/iso.mjs`. Keep the clay style: flat faces from the palette, 1 px edges, no gradients, no text.
2. `node tools/make-sprites.mjs <type>` draws its five state sprites into `parts/machines/` and updates `tools/machine-manifest.json`.
3. `node tools/build-index.mjs` rebuilds `index.json`. `node tools/parts-sheet.mjs` rebuilds the sheet.

## Rules that do not bend

- Notional plants only in this repo. No client, prospect or vendor names in ids, labels or notes.
- No figures in labels beyond codes and names. Values on screens come from runs and records, never from a layout.
- State drives colour. Do not add colours to a layout or a part.
- The composer is deterministic. If two runs differ, something read the clock or a random number; fix that.
