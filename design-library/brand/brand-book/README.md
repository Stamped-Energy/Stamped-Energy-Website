> **Superseded (26 Dec 2026).** This document describes the earlier Brand Book v1.1 system with Inter Tight and IBM Plex Mono. Do not build from it. The locked system is Hanken Grotesk, DM Sans and Azeret Mono: see [`DESIGN.md`](../../../DESIGN.md) and [`docs/design/brand-tokens.md`](../../../docs/design/brand-tokens.md).

# Stamped Brand Book (v1.1, 21 Dec 2026)

Brand, visual and motion specification for Stamped. Pure white grounds, IBM Plex Mono proposed for telemetry (fonts are not final), and the Brand Book split into five volumes.

## Contents

| File | What it is |
| :--- | :--- |
| [`DESIGN.md`](DESIGN.md) | Written brand and design system spec: point of view, colour ratios, type, photography, motifs and restraint rules |
| [`index.html`](index.html) | All five volumes in one scrollable page (2400 px wide boards) |
| [`volume-01-foundation-colour-type.html`](volume-01-foundation-colour-type.html) | Volume 01: brand point of view, colour, display font comparison |
| [`volume-02-photography-motifs-restraint.html`](volume-02-photography-motifs-restraint.html) | Volume 02: photography standards, restraint rules for arcs and the isometric twin |
| [`volume-03-web-hero-and-product-bridge.html`](volume-03-web-hero-and-product-bridge.html) | Volume 03: minimal website hero, full-page cadence, product UI bridge |
| [`volume-04-video-print-decks-social.html`](volume-04-video-print-decks-social.html) | Volume 04: motion grammar and real-world applications |
| [`volume-05-visual-devices-and-ui-components.html`](volume-05-visual-devices-and-ui-components.html) | Volume 05: agency visual devices and UI component boards |
| [`build_brand_book.mjs`](build_brand_book.mjs) | Generator for Volumes 01 to 04 and `index.html` (see rebuild notes) |

Related folders: [`../figma-elements/`](../figma-elements/) holds the 11 native editable SVG boards and the render scripts. [`../brand-moodboard/`](../brand-moodboard/) holds the research behind the direction.

## Figma

The 11 SVG boards are placed in Figma as native, editable frames (groups, vectors, live text):

- [02 Style Tiles & Foundations](https://www.figma.com/design/aJM33Oss85AWqtaUQ27hvB/01-Stamped-Brand---Foundations?node-id=12-3): boards 01 to 07 plus the standalone photography assets
- [03 Components & Visuals](https://www.figma.com/design/aJM33Oss85AWqtaUQ27hvB/01-Stamped-Brand---Foundations?node-id=1-3): UI boards ui-01 to ui-04

## Binary assets (GitHub Release)

The compiled PDF and the art-direction photos are archived, not committed:

- Release: [Stamped Brand Foundations v2 Binary Assets](https://github.com/Stamped-Energy/stamped-external/releases/tag/design-assets-2026-12-21) (`design-assets-2026-12-21`)
- `stamped-brand-book.pdf`: compiled 5-page Brand Book
- `hero-plant-hall.png`, `macro-machined-steel.png`, `floor-warm-stone-light.png`: art-direction photos used by the volumes

Download the PDF with:

```bash
gh release download design-assets-2026-12-21 -R Stamped-Energy/stamped-external -p 'stamped-brand-book.pdf'
```

## Rebuilding

Needs Node, Playwright with Chrome, Google Fonts reachable over the network, and `pdfunite` (poppler-utils). The scripts still use absolute paths from the design workspace, so from a fresh clone either run them there or adjust the paths first:

- `build_brand_book.mjs` writes to `/workspace/design/stamped/brand-book` and loads photos from `/workspace/design/stamped/brand-moodboard/art-direction/` plus product UI screenshots from `/workspace/design/stamped/current-product-ui/`. The HTML files reference those photos with `file://` paths.
- `../figma-elements/svgkit.py` reads the logo path from `/workspace/design/stamped/brand-book/build_brand_book.mjs`.
- **Volume 05 caveat:** the committed `build_brand_book.mjs` only generates Volumes 01 to 04, and rerunning it rewrites `index.html` without Volume 05. The generator for Volume 05 was not saved as a script. Keep the committed `volume-05-visual-devices-and-ui-components.html` and `index.html` as the source of truth for Volume 05.

To render the PDF from the volume HTML files:

```bash
# from design/figma-elements, after pointing the paths in render_book.mjs at this checkout
node render_book.mjs          # writes per-volume PNGs and /tmp/pdfs.json
node -e "const fs=require('fs');JSON.parse(fs.readFileSync('/tmp/pdfs.json')).forEach((b,i)=>fs.writeFileSync('/tmp/vol-'+(i+1)+'.pdf',Buffer.from(b,'base64')))"
pdfunite /tmp/vol-1.pdf /tmp/vol-2.pdf /tmp/vol-3.pdf /tmp/vol-4.pdf /tmp/vol-5.pdf stamped-brand-book.pdf
```

Status: draft for Vinayak's review. Nothing here is final or shipped.
