# Plant twin SVG kit

Atomic SVG parts, an index, schemas and a deterministic composer for drawing plant floors in the Stamped plant twin's clay isometric style. The prototype screens in `ui/twin-prototype/` render their maps through this kit (`source/company-map/src/site.mjs` re-exports `composer/compose.mjs`).

- Agents: read [AGENTS.md](AGENTS.md).
- See every part: [index.html](index.html).
- Proof that the kit draws what the screens show: [proof/](proof/README.md).

## Structure

```
kit/
  index.json            82 parts: 49 machine sprites (5 states each) and 33 templates
  tokens.json           colour tokens by state
  parts/
    machines/           245 sprite SVGs, <type>--<state>.svg
    floor/ building/ zones/ coverage/ flows/ roads/ vehicles/ markers/ labels/   templates
  schema/               plant-layout, company-layout, view (JSON Schema 2020-12)
  layouts/              plant-1, plant-2, plant-3, company, line-a
  examples/             plant-4-press-shop (worked example), line-a.line-spec
  composer/compose.mjs  layout + view -> SVG; CLI and module
  composer/lib/         projection, tokens, archetypes, paint order, line auto-layout
  tools/                validate, render-png, line-to-layout, make-sprites, make-parts, build-index, parts-sheet
  renders/              composed SVG and PNG for every layout and the example
  proof/                side-by-side and pixel checks against the screens
```

## Commands

```
node composer/compose.mjs layouts/plant-2.json --out renders/plant-2.svg
node tools/validate.mjs layouts/plant-2.json
node tools/render-png.mjs renders/plant-2.svg renders/plant-2.png
```

No dependencies for composing or validating (Node 20 or later). Rendering PNGs and measuring new sprites needs Playwright with Chromium.
