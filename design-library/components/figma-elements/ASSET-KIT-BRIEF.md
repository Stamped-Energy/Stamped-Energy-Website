> **Superseded (26 Dec 2026).** This document describes the earlier Brand Book v1.1 system with Inter Tight and IBM Plex Mono. Do not build from it. The locked system is Hanken Grotesk, DM Sans and Azeret Mono: see [`DESIGN.md`](../../../DESIGN.md) and [`docs/design/brand-tokens.md`](../../../docs/design/brand-tokens.md).

# Asset kit boards 08 to 11: shared brief

Date: 21 Dec 2026. These boards extend the existing editorial system (Brand Book v1.1, boards 01 to 07 in this folder). They do **not** start a new direction. Vinayak judged the 21 Dec v3 directions (`../brand-directions-v3/`) weaker than the existing editorial boards, but liked the engineering-drawing assets from board B. This kit takes that drawing language into the editorial system and adds the website and component assets a full site needs.

Inspiration, whole site, not just the hero:
- **Forgis** (`www.forgis.com`, teardown in `../brand-moodboard/forgis-teardown.md`): the dark-photo opening then light explanation sections; the line-art diagram band; the numbered pillar cards (P01, P02, P03); the camera move from whole factory to one machine; task cards anchored to a machine; the quiet technical line drawing beside one statement; photo CTA cards; a footer with a giant mark and mono readouts; the thin announcement ticker; mono telemetry in corners.
- **Machyniq** (`machyniq.com`): structure only. Its look is generic and is not a reference. Useful patterns: the numbered problem list where each problem ends with a one-line answer; the "sources, then one layer, then what you can do" map; a "safe by design" trust band; product pair explained side by side; FAQ.
- **Agency craft** (`../brand-moodboard/agency-craft-teardown.md`): scale tension (large display vs whisper mono), one idea per viewport, generous negative space, hairline structure instead of boxed card grids.

## Board format (match boards 01 to 07 exactly)

- Root `<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="H" viewBox="0 0 1600 H" id="Board-08-...">`, then a white background rect.
- Header group, same as board 04: mono index at x=72 y=64 (`IBM Plex Mono` 400, 12px, `#F75440`, letter-spacing 1.2, text like `08  /  DRAWINGS`); title at x=222 y=65 (`Inter Tight` 600, 22px, `#0B0E11`, letter-spacing -0.4); right meta at x=1528 y=64 (`IBM Plex Mono` 400, 11px, `#64748B`, letter-spacing 1.1, `text-anchor="end"`, `ASSET KIT`); 1px rule `#E5E7EB` at y=86 from 72 to 1528.
- Footer: 1px rule `#E5E7EB` at y=H-54, mono 10px `#64748B` letter-spacing 1 at y=H-36: left `STAMPED BRAND SYSTEM  /  EDITABLE FIGMA ELEMENT BOARD`, right (end-anchored at 1528) `BOARD 08  /  ASSET KIT`.
- Content area x 72 to 1528.

## Type, colour and grammar (Brand Book v1.1, do not change)

- Display and titles: `Inter Tight` 600 (500 allowed), letter-spacing about -0.03 x size for 40px and up, -0.02 x size below. No Light 300.
- Body: `DM Sans` 400 / 500, 13 to 18px, `#334155` or `#64748B`.
- Labels, ids, telemetry, kickers: `IBM Plex Mono` 400 / 500, uppercase, 9 to 12px, letter-spacing about +0.1 x size.
- Colours: Obsidian `#0B0E11`, White `#FFFFFF`, cool panel `#F6F6F7` (sparingly), Signal Orange `#F75440`, accent text orange `#C2361F` for small orange text on white, Steel `#334155`, Muted `#64748B`, Hairline `#E5E7EB`, hairline on obsidian `#262B31`, muted on obsidian `#8A94A3`. Product states only inside UI: Constraint `#1D4ED8`, Verified `#25774F`, Fault `#D0312D`, Modelled `#334155`.
- Only white type or marks on orange. No beige or warm stone. No amber or yellow. No gradients. No cadence arcs (they are reserved for rare moments and are not part of this kit).
- Wordmark: `Stamped` in Inter Tight 600 with the existing stamp mark. To draw the mark, reuse the `Stamp-Mark` vector from `01-brand-cover-and-pov.svg` or `04-agency-visual-devices.svg` (copy its path data). Do not invent a new logo.
- Editorial feel: open space, hairline rules and `+` registration marks instead of boxed card grids, mono index stamps (`01 / 12`), one strong idea per area. It should look like a design studio made it.

## Engineering drawing language (from the v3 board B Vinayak liked)

Reference: `../brand-directions-v3/board-b-engineering-record.svg` and its generator `gen/ref-engineering-record-genb.mjs` (reuse its drawing helpers freely: arrowheads, dimension lines, revision cloud, title block, zone border).
- Object lines: 1.25px `#0B0E11` (on obsidian: 1.25px `#FFFFFF`). Hidden or internal lines: 1px dashed `4 3`. Centrelines: 0.75px dash-dot `10 3 2 3`.
- Dimension lines: 0.75px `#64748B` with small filled arrowheads, mono 9px value text (mm), extension lines with a 2px gap from the object.
- Instrument balloons (ISA style): 22 to 26px circle, 1px stroke, white fill, horizontal mid-line for field instruments, mono 7 to 8px tag above and number below (`TT` / `101`), leader line to the object.
- Redline (proposed change only): revision cloud of small outward arcs, 2px `#F75440`, plus a revision delta (triangle outline with `B`) and a leader to an annotation in `#C2361F` mono, for example `PROPOSED: SOAK 100 MIN (WAS 120)`.
- Equipment must look plausible to a plant engineer: correct proportions, supports and foundations, nozzles, flanges, motors, guards. Clean and sparse, not cartoon.

## Copy rules

Use only these Stamped lines, or neutral labels:
- H1 `Turn plant data into action.` Tagline `AI for plant operations.`
- Main line `Stamped finds what could run better in your plant, recommends improvements and tests them before the line changes.`
- Short line `AI that finds and tests better ways to run your plant.`
- Trust lines `The AI proposes. Your plant's own physics decides.` and `Your team approves each change.`
- Products (the lineup): `Live actions` (real-time actions from predictive, physics-based models; quality and maintenance flags), `Ask` (answers from the plant's own data and drafts reports), `The plant twin` (a living twin of the whole plant where process changes, orders, capex and recovery plans are tried first).
- How it works: Stamped learns how each process and machine behaves and builds a world model of the plant from its own records and the physics behind them. Agents work on that model to find opportunities, then test each one before it is brought to the people who run the line.
- CTA `Request walkthrough`. Example ids and values (`CHG-114`, `FURNACE F1`, `100 MIN`, `90 TO 110 MIN`, tags like `TT-101`) are fine as clearly illustrative values.
- Never: client or prospect names, people's names, prices, savings percentages or ROI figures, `ML` alone, `grey box`, `AI models`, `Energy` after the name, `autonomous`, `closed loop`, em dashes (U+2014). No NVIDIA or other partner logos.

## SVG rules (so it pastes into Figma as editable layers)

- Inline presentation attributes only. No `<style>`, `class`, CSS, `filter`, `mask`, `foreignObject`, `image`, `textPath`, `pattern`, gradients or `rgba()`. Use `opacity` attributes if you need a tint, or better a solid lighter hex.
- `clipPath` only if unavoidable.
- Every meaningful group is `<g id="...">` with a readable name; Figma uses ids as layer names. Ids may repeat inside different groups but prefer unique.
- One `<text>` per line. `font-family` is a single family name exactly as on Google Fonts (`Inter Tight`, `DM Sans`, `IBM Plex Mono`). Numeric `font-weight`. `letter-spacing` in px. Add `xml:space="preserve"` only on text with double spaces.
- No overlaps: estimate widths before placing (about 0.52 x size per glyph for Inter Tight 600, 0.5 for DM Sans, 0.6 for IBM Plex Mono). Keep 16px or more clear of any edge.
- Photo slots: no images. A rect `fill="#1A1F24"` named `Photo-Slot-<asset>` with a small mono label bottom-left `PHOTO / hero-plant-hall.png` in `#8A94A3`. Available assets: `hero-plant-hall.png`, `macro-machined-steel.png`, `floor-warm-stone-light.png`.

## Build and check

- Write a Node generator at `gen/<board-file-name>.mjs` that writes the SVG into this folder (Python is not installed). Keep it in the repo so the board can be regenerated.
- Render: from `design/figma-elements/`, `node render-win.mjs <board>.svg` writes `_qa/<board>.png`. Read the PNG and fix overlapping or clipped text, anything outside its area, cramped spacing, unfinished-looking areas, wrong fonts. Re-render until clean. For a tall board, also check crops if needed (Read shows the whole image scaled).
- Do not edit any other board, the brief, or git state. Do not commit.
