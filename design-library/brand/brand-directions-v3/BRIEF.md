> **Superseded 26 Dec 2026.** Boards A, B and C are all superseded, so this shared brief is history only. Do not build from it. Use [`../../../DESIGN.md`](../../../DESIGN.md) and the approved frames in `design-library/kit/reference/`.

# Brand directions v3: shared brief for the three boards

Date: 21 Dec 2026. Owner: Vinayak. These boards replace nothing yet; they are three candidate directions to paste into Figma page 02 and compare.

## Why a v3

The Brand Book v1.1 boards are clean but have no signature: every distinctive device (cadence arcs, isometric twin) is restricted to rare use, the arcs are borrowed from Muller-Brockmann, the orange asterisk mark reads as a generic AI spark, and the name "Stamped" is unused. The product promise is that **a human approves each change**. A stamp is the mark of approval. Each direction below tests a different way to make the brand ownable.

## The three directions

| Board | File | Idea in one line |
| :--- | :--- | :--- |
| A | `board-a-the-stamp.svg` | The stamp is the mark of human approval. A seal mark and an approval impression appear exactly where people approve. |
| B | `board-b-engineering-record.svg` | Stamped speaks the language of engineering drawings. Ink is what exists, orange is the redline: the proposed change. |
| C | `board-c-floor-markings.svg` | The language of the plant floor itself: zone numerals, painted floor lines, machine nameplates. Bold, condensed, heavy. |

## Board canvas (identical grid on all three, so they compare side by side)

Root: `<svg xmlns="http://www.w3.org/2000/svg" width="2400" height="1600" viewBox="0 0 2400 1600" id="...">`, white background rect.

| Panel | id prefix | x | y | w | h | Contents |
| :--- | :--- | ---: | ---: | ---: | ---: | :--- |
| Header | `Header` | 72 | 48 | 2256 | 72 | Mono index (`DIRECTION A / THE STAMP`), title (the idea in one line), right-aligned mono meta `STAMPED BRAND V3 / 21 DEC 2026`, 1px rule at y=120 |
| P1 Website hero | `P1-Website-Hero` | 72 | 168 | 1200 | 700 | stamped.work hero at 1200 x 700 |
| P2 Identity | `P2-Identity` | 1320 | 168 | 1008 | 330 | Mark + wordmark lockups on white, obsidian and orange |
| P3 Type and colour | `P3-Type-Colour` | 1320 | 538 | 1008 | 330 | Display / body / mono specimen + colour chips with hex and role |
| P4 Approve card | `P4-Approve-Card` | 72 | 916 | 720 | 560 | Product UI: one proposed change waiting for approval |
| P5 Deck cover | `P5-Deck-Cover` | 832 | 916 | 720 | 405 | 16:9 executive deck cover |
| P6 Poster | `P6-Poster` | 1592 | 916 | 420 | 560 | Portrait poster |
| P7 Notes | `P7-Notes` | 2052 | 916 | 276 | 560 | "Why it works" (3 short points) and "Where it could fail" (2 short points) |
| Footer | `Footer` | 72 | 1540 | 2256 | 20 | 1px rule at y=1520, mono footer left `STAMPED BRAND V3 / EDITABLE FIGMA BOARD`, right `BOARD A OF 3` |

Every panel P1 to P6 gets a mono caption 16px above its top edge (`P1 / WEBSITE HERO / 1200 X 700`), 11px, letter-spacing 1.1, fill `#64748B`. Panels P5 caption sits above it; leave the space under P5 (y 1321 to 1476) for a one-line description of the deck cover in body text.

## Fixed content (do not invent other claims)

- H1: `Turn plant data into action.`
- Category line: `AI for plant operations.`
- Proof lines: `The AI proposes. Your plant's own physics decides.` and `Your team approves each change.`
- Primary CTA: `Request walkthrough`. Nav links: `Product`, `How it works`, `Company`.
- Approve card example (example values, fine to show): id `CHG-114`, area `HEAT TREAT / FURNACE F1`, title `Trial a 100 min soak cadence for one shift.`, constraint window `90 to 110 MIN`, status `PHYSICS CHECK PASSED`, footer `Auto-restore at shift end`, buttons `Approve` (primary) and `Decline` (secondary). Approver role `PLANT HEAD`.
- Deck cover title: `Plant Operations Architecture` with subtitle `How Stamped tests a change before the line moves.`
- Never: client or prospect names, people's names, prices, savings percentages or ROI figures, `ML` alone, `grey box`, `AI models`, the word `Energy` after the name, em dashes (U+2014) anywhere. Use commas, colons or full stops.

## Colour (shared by all three; each direction may weight them differently)

| Token | Hex | Use |
| :--- | :--- | :--- |
| Obsidian | `#0B0E11` | Ink, dark grounds |
| White | `#FFFFFF` | Light ground. No beige, no warm stone |
| Signal Orange | `#F75440` | Large graphics, marks, posters, display type 24px and up |
| Ink Orange (new) | `#D9381E` | Any orange fill behind text under 24px (buttons, pills) and orange text under 18px on white. White on it is 4.6:1, passes AA. White on `#F75440` is only 3.3:1 |
| Steel | `#334155` | Secondary ink |
| Muted | `#64748B` | Captions |
| Hairline | `#E5E7EB` | 1px rules on white |
| Hairline dark | `#262B31` | 1px rules on obsidian (solid hex, no rgba) |
| Constraint | `#1D4ED8` | Product UI state only |
| Verified | `#25774F` | Product UI state only |
| Fault | `#D0312D` | Product UI state only |

Zero amber or yellow. No gradients of any kind. Only white type on orange, never dark type on orange.

## SVG rules (so the board pastes into Figma as editable layers)

- Inline presentation attributes only. No `<style>`, no `class`, no CSS.
- No `filter`, `mask`, `foreignObject`, `image`, `textPath`, `pattern`, gradients, or `rgba()`. `clipPath` only if unavoidable.
- Every meaningful group is a `<g id="...">` with a readable name (Figma uses it as the layer name). Name text nodes with `id` too where useful.
- Text: one `<text>` per line (no auto-wrapping exists in SVG). Attributes: `font-family` with a single family name exactly as on Google Fonts, numeric `font-weight`, `font-size`, `letter-spacing` in px, `fill`. Use `text-anchor` for right or centre alignment.
- Ring or curved text: no `textPath` (Figma drops it). Place each character as its own `<text>` with a `transform="rotate(...)"` around the ring centre.
- **No overlaps.** Estimate widths before placing text: average glyph width is about 0.55 x font-size for the sans faces at regular weight, 0.6 for mono, 0.45 for condensed. Keep every text line inside its panel with at least 24px padding. Check line spacing: next baseline at least 1.15 x font-size below the previous for display, 1.45 x for body.
- Photo slots: there are no images. Draw a rect `fill="#1A1F24"` named `Photo-Slot-<asset>` with a small mono label inside, bottom-left, `PHOTO / hero-plant-hall.png` (assets: `hero-plant-hall.png`, `macro-machined-steel.png`, `floor-warm-stone-light.png`). Keep headline type legible as if a dark photo were there. Do not draw fake photographs.

## Fonts available (all on Google Fonts, so Figma has them)

Archivo, Archivo Narrow, IBM Plex Sans, IBM Plex Mono, Barlow, Barlow Condensed, JetBrains Mono, Inter. Use only the ones your direction names.

## How to check your work

From `design/brand-directions-v3/`: `node render.mjs board-x-....svg` writes `_qa/board-x-....png`. Open the PNG with the Read tool and look for: overlapping or clipped text, text running outside its panel, broken ring text, anything that looks unfinished, empty-looking panels. Fix and re-render until clean. Two or three render passes is normal.
