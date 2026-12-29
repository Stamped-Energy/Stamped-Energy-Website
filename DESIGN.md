---
name: Stamped Editorial v2
description: Swiss editorial industrial marketing — verified with evidence.
locked: 2026-12-22
updated: 2026-12-27
quality-bar: docs/design/QUALITY_BAR.md
scene-guide: docs/design/SCENE_GUIDE.md
static-canvas: docs/design/STATIC_CANVAS_AND_VISUAL_WEIGHT.md
handoff: docs/design/v2-handoff/STAMPED_WEBSITE_DESIGN_SYSTEM.md
colors:
  primary: "#F75440"
  on-primary: "#ffffff"
  accent-text: "#C2361F"  # Pending runtime wire-up in styles/theme.css.
  secondary: "#0B0E11"
  on-secondary: "#ffffff"
  surface: "#FFFFFF"
  surface-plate: "#F6F6F7"
  hairline: "#E5E7EB"
  hairline-on-plate: "#D1D5DB"  # or rgba(11, 14, 17, 0.14) inside #F6F6F7 plates
  on-surface: "#0B0E11"
  on-surface-variant: "#475569"
  steel: "#334155"
  outline-variant: "#E5E7EB"
  inverse-surface: "#0B0E11"
  inverse-on-surface: "#ffffff"
  semantic-constraint: "#1D4ED8"
  semantic-verified: "#25774F"
  semantic-fault: "#D0312D"
  semantic-modelled: "#334155"
  background: "#FFFFFF"
motion:
  ease-expo-out: "cubic-bezier(0.19, 1, 0.22, 1)"
  ease-quart-inout: "cubic-bezier(0.77, 0, 0.175, 1)"
typography:
  display:
    fontFamily: "Hanken Grotesk, ui-sans-serif, system-ui, sans-serif"
    fontWeight: 500
    letterSpacing: "-0.03em"
    lineHeight: 1.06
    weightsLoaded: "400 500 600"
    minSizePx: 24
  body:
    fontFamily: "DM Sans, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.5
    weightsLoaded: "400 500"
    maxSizePx: 20
  label:
    fontFamily: "Azeret Mono, ui-monospace, monospace"
    fontSize: "0.75rem"
    fontWeight: 500
    letterSpacing: "0"
    textTransform: "none"
    use: "telemetry and data only"
    fontVariantNumeric: tabular-nums
    weightsLoaded: "400 500 600"
rounded:
  sm: "4px"
  md: "8px"
  lg: "12px"
  pill: "9999px"
  media-frame: "28px"
  media-frame-lg: "36px"
spacing:
  section-y-sm: "4rem"
  section-y-md: "5.5rem"
  section-y-lg: "7.5rem"  # 88px and 120px: allowed 8px multiples for page-band vertical rhythm
  space-1: "4px"
  space-2: "8px"
  space-3: "12px"
  space-4: "16px"
  space-5: "24px"
  space-6: "32px"
  space-7: "48px"
  space-8: "64px"
  space-9: "96px"
---

# Design System: Stamped (Editorial v2)

**Start here:** [`docs/design/QUALITY_BAR.md`](docs/design/QUALITY_BAR.md) for the look and the tests, [`docs/design/STATIC_CANVAS_AND_VISUAL_WEIGHT.md`](docs/design/STATIC_CANVAS_AND_VISUAL_WEIGHT.md) for positive visual-weight primitives, static canvas layouts, and medium translation, and [`docs/design/SCENE_GUIDE.md`](docs/design/SCENE_GUIDE.md) for building scenes. Where an older document disagrees with this file or those three, these win.

**Tokens locked:** 22 Dec 2026 (Vinayak Raizada). **Look approved:** 24 Dec 2026  
**Handoff:** [`docs/design/v2-handoff/`](docs/design/v2-handoff/) — spec, Forgis motion study, SVG motifs, motion prototype, preview boards  
**Inspiration & reference ledger:** [`docs/design/INSPIRATION.md`](docs/design/INSPIRATION.md)  
**Figma:** [01 Stamped Brand — Foundations](https://www.figma.com/design/aJM33Oss85AWqtaUQ27hvB/01-Stamped-Brand---Foundations?node-id=12-3) (Page 2, v2 section Y=14200)

## Sources of truth

| Layer | File | What it owns |
|-------|------|----------------|
| Site chrome colors | `styles/theme.css` | All `--brand-*`, semantics, motion easing vars |
| Font loading | `app/layout.tsx` | Hanken Grotesk, DM Sans, Azeret Mono via `next/font/google` |
| CSS font aliases | `app/globals.css` | `--font-display`, `--font-sans`, `--font-mono` |
| Token doc (human + agents) | `docs/design/brand-tokens.md` | Locked palette, type roles, motion tokens |
| Visual weight & static canvas | `docs/design/STATIC_CANVAS_AND_VISUAL_WEIGHT.md` | Positive visual-weight kit, deck/one-pager archetypes, medium translation, neutral bar rule, full-size QA gate |
| Motion scene colors (legacy slots) | `components/motion-slots/*.css` | v1 chapter fills until page rebuilds — §8 |
| Video / OpenMontage | `docs/openmontage-brand/DESIGN_VIDEO.md` | Timed video; sync type/colour when producing new assets |


**Design library:** Check [`design-library/`](design-library/README.md) (`index.json`) first for machines, split parts, twin-kit icons, mascot, motion references, and boards; add new shared assets there and never import `design-library/` into `public/` or the app bundle.

## 1. Overview

**Creative north star:** Forgis-grade Swiss editorial industrial — a plant director reading proof on white editorial plates and obsidian verification bands, not a generic SaaS gradient landing page.

**Locked workflow:** Finalize the full new `stamped.work` in this repo first; back-port docs to `Stamped-Energy/stamped-external` only after sign-off.

**Visual vocabulary:** each section draws a real plant object or document. The full table is in the quality bar.

1. A full-screen plant film in the hero, with a navigation bar that shrinks to the mark.
2. Counted marks, straight schedules, grids of runs and steel samples in ink on white, with orange for the point being made.
3. Detailed isometric machines for scenes about a whole plant. At most two such scenes on a page.
4. Real plant photographs, wide and sharp (for `stamped.work` web hero and editorial bands; in minimal static presentation decks, anchor visual weight with verified Stamped CAD anatomy drawings, programmatically computed data graphics, or Swiss typographic architecture instead of raw plant photos).
5. One or two obsidian chapters on a page for contrast.

Vernier rulers, the Beethoven motif and signal-path routing from the first handoff are retired from page design. Their files remain for reference.

**Rejects:** beige/cream marketing grounds, purple SaaS gradients, glassmorphism defaults, bounce/elastic motion, amber/yellow UI, black text on orange fills, literal hex in public copy, glow gradients, fake live tickers, uppercase mono labels above headings, equal card grids, moving dots, and any picture used twice.

**Key characteristics:**

- Pure `#FFFFFF` light canvas; obsidian `#0B0E11` for deliberate dark bands
- Hanken Grotesk 500 for headlines, short labels and names; DM Sans for reading text
- Signal orange `#F75440` with **white text only** on orange fills (see the orange rule in section 2)
- Hairline `#E5E7EB` borders; brushed steel ink `#334155` / `#475569`
- Forgis easing: `--ease-expo-out`, `--ease-quart-inout`; respect reduced motion

## 2. Colors

Runtime chrome: `styles/theme.css` only. Do not introduce competing corals or second near-blacks for buttons/nav.

### Primary

- **Signal orange** `#F75440`: CTAs, primary accent, active nav pill, metrics. **On-primary:** `#FFFFFF` only on orange fills.

### Secondary / dark anchor

- **Obsidian** `#0B0E11`: Dark chapters, footer gravity, secondary buttons. On-secondary: white.

### Neutrals

- **Primary light ground** `#FFFFFF`: Default `surface` / `background`.
- **Cool plate** `#F6F6F7`: Inset surfaces (`surface-container-low`, etc.).
- **Hairline on `#FFFFFF`** `#E5E7EB`: `outline-variant`, rules strictly on pure white grounds.
- **Plate-interior hairline** `rgba(11, 14, 17, 0.14)` / `#D1D5DB`: 1px dividers inside `#F6F6F7` plates (where `#E5E7EB` loses contrast).
- **On-surface** `#0B0E11`; **variant** `#475569`.
- **Brushed steel** `#334155`: Stronger outlines, modelled semantic. *(Chart bar note: `#334155` and `#475569` sit on Tailwind's cool blue-slate ramp and clash visually when painted as wide baseline bars beside obsidian and orange. For filled baseline bars on charts and slides, use `#0B0E11` obsidian or `#E5E7EB` plate with `#0B0E11` label; see [`STATIC_CANVAS_AND_VISUAL_WEIGHT.md`](docs/design/STATIC_CANVAS_AND_VISUAL_WEIGHT.md) section 7.)*

### Product UI semantics (panels only)

| Token | Hex | Role |
|-------|-----|------|
| Constraint | `#1D4ED8` | `--brand-semantic-constraint` |
| Verified improved | `#25774F` | `--brand-semantic-verified` |
| Fault / stop | `#D0312D` | `--brand-semantic-fault` |
| Modelled | `#334155` | `--brand-semantic-modelled` |

**Decks and static collateral (Vinayak, 28 Dec 2026):** these product semantics stay inside the product UI. Decks, one-pagers and PDFs use zero blue or green: constraint marks become `#0B0E11` ink on `#EEEFF1`, verified or preferred marks become `#C2361F` on `#FFF2F0`, and blue-slate greys become true neutral greys (`#3F4246`, `#575B60`, `#5C6168`, `#D6D8DC`, `#E6E8EB`, `#EEEFF1`). See [`STATIC_CANVAS_AND_VISUAL_WEIGHT.md`](docs/design/STATIC_CANVAS_AND_VISUAL_WEIGHT.md) section 9c.

### Rules

- **One orange rule:** Orange means action/accent; large fills are obsidian or editorial white, except short CTA bands and legacy motion scene modes (§8).
- **White ground rule:** No warm green-grey or cream page backgrounds on new editorial pages.
- **Contrast on orange:** On `#F75440` orange fills, white text only: primary buttons >= 14px weight 600 (brand exception), full orange bands/footer >= 24px (3.33:1 WCAG large text). No small white text on orange, and no dark/obsidian text or buttons on orange.
- **Orange contrast ratio (26 Dec 2026):** White on `#F75440` is **3.33:1**. It is allowed on primary buttons as a brand exception (keep labels 14px weight 600 or larger). On full orange bands and the orange footer it is allowed **only when the text is 24px or larger** (WCAG AA large text, 3:1). Never put small white text (under 24px) on `#F75440`; use a larger size, or move that text onto white or obsidian.
- **Small orange text:** Use `--accent-text` `#C2361F` (Pending runtime wire-up in `styles/theme.css`.) for orange text under 24px on light surfaces. It is 5.47:1 on `#FFFFFF` and 5.06:1 on `#F6F6F7`, so it passes WCAG AA. Keep `#F75440` for fills, marks, and large text (24px or larger).
- **Brand colour pairing (Vinayak, 26 Dec 2026):** **DO NOT put `#F75440` orange on top of `#0B0E11` black/obsidian.** Even though `#F75440` on `#0B0E11` passes WCAG at 5.80:1, it is disallowed by Stamped's brand pairing rule. Use orange on white, white on orange (buttons >= 14px weight 600, or bands >= 24px), or white on black. Orange marks, icons, curves or text on an obsidian chapter are recoloured white. `design-library/kit/reference/home-limits-desktop.jpg` and `design-library/kit/reference/home-limits-phone.jpg` are legacy frames from before 26 Dec 2026 that show orange on an obsidian chapter. They are pending Vinayak's call and must NOT be copied for new work.

## 3. Typography

Loaded in `app/layout.tsx`; wired in `app/globals.css`.

| Role | Family | CSS | Weights | Web / UI (1440px) | 1920x1080 Static Slides |
|------|--------|-----|---------|-------------------|-------------------------|
| Display | **Hanken Grotesk** | `--font-hanken-grotesk` → `--font-display` | 400, 500, 600 | H1 to H4, wordmark (`600`), display `>= 24px` | Headlines and display `>= 28px` |
| Body / UI | **DM Sans** | `--font-dm-sans` → `--font-sans` | 400, 500 | Body, buttons, forms, UI `<= 20px` | Body and standfirsts `20-28px` |
| Plate / telemetry | **Azeret Mono** | `--font-azeret-mono` → `--font-mono` | 400, 500, 600 | Telemetry and instrument data (`tabular-nums`) | Ledger cells and tabular data `18-24px` (`tabular-nums`) |

**Scale:** On Web / UI (1440px viewport), use Hanken Grotesk `>= 24px` and DM Sans `<= 20px`. On 1920x1080 static slides, use Hanken Grotesk `>= 28px`, DM Sans `20-28px` for body/standfirsts, and Azeret Mono `18-24px` for ledger cells, picking from the explicit slide step list `20, 24, 28, 32, 40, 48, 56, 64, 80px` (plus larger monumental hero figures).

**Banned:** Space Grotesk, Inter, IBM Plex Mono, Spline Sans Mono, Instrument Serif, Geist, Plus Jakarta Sans on marketing chrome.

`::selection` uses primary fill and on-primary text.

### Hierarchy (new editorial pages)

- **Monumental display:** Hanken 500 (Light 300 retired per Brand Book v1.1), 40 to 80px responsive hero scale, tracking ~-0.038em, leading 1.05 to 1.15.
- **Section display:** Hanken 400–500, tracking ~-0.03em, leading ~1.06.
- **Body:** DM Sans 400, 1rem, 45 to 75ch on desktop and 30 to 50ch on phones.
- **Labels on drawings:** Hanken 500 in sentence case, 14px on desktop and 12px on phones. Uppercase mono labels are retired. This is the sole documented exception to the rule that Hanken Grotesk is used at 24px and larger; do not extend it to any other text under 24px.

### Type steps and data type (26 Dec 2026)

- **Discrete steps:** Pick sizes from a fixed set instead of near-identical fluid values. Body and UI steps: 12, 14, 16, 18, 20px. Display steps: 24, 28, 32, 40, 48, 56, 64, 80px, plus larger monumental sizes chosen per page. Do not let neighbouring roles land on values such as 14.08, 15.2, 16.32 and 17.92px. When a size is fluid, clamp it between two steps of this set and keep at least one clear step between hierarchy levels.
- **Leading:** Display 1.05 to 1.15 for multi-line headlines. Body 1.45 to 1.6.
- **Azeret Mono role:** Azeret Mono is for product telemetry and data: readings, timestamps, units, ids and tabular figures, with `tabular-nums`. On marketing pages it is optional; chart labels, times and captions may use Hanken Grotesk or DM Sans in sentence case. Never use it for uppercase eyebrows above headings.

**Legacy note:** Shipped v1 MotionSlot SVGs may still embed older family names in `fontFamily` attributes until those compositions are rebuilt; new work must use the stack above.

## 4. Motion & easing

Spec: [`docs/design/v2-handoff/FORGIS_MOTION_STUDY.md`](docs/design/v2-handoff/FORGIS_MOTION_STUDY.md). Prototype: [`motion-prototype.html`](docs/design/v2-handoff/motion-prototype.html) (superseded).

```css
--ease-expo-out: cubic-bezier(0.19, 1, 0.22, 1);
--ease-quart-inout: cubic-bezier(0.77, 0, 0.175, 1);
```

| Pattern | Guidance |
|---------|----------|
| Scroll scene | Tall section, sticky stage, one draw function driven by `useTrack` |
| Movement | Marks and parts keep their identity and travel; `smootherstep`, small staggers |
| Headline reveal | `RevealHeading`, once per heading |
| Idle | Slow drift of a few pixels, or heat passing down a line |
| Reduced motion | Finished stills through `restSteps` or `restAt` |

No bounce, elastic, or layout-thrash animations on chrome.

## 5. Elevation & components

Flat / tonal. Depth from white vs `#F6F6F7` plates, 1px `#E5E7EB` borders on `#FFFFFF`, and `1px rgba(11, 14, 17, 0.14)` (`#D1D5DB`) dividers inside `#F6F6F7` plates, not stacked shadows. Never use a coloured accent stripe on one edge of a card, row, or callout (`border-left` / `border-right` > 1px), and never nest a white card inside a `#F6F6F7` plate for emphasis. Emphasise a focal row using ink weight/contrast (`#0B0E11` vs `#475569`), horizontal rules, or a single `#C2361F` / `#F75440` label or numeral.

- **Buttons:** Primary coral + white text; secondary obsidian + white; outline transparent + 2px primary border. Focus: `ring-primary`. Focus rings and outline button borders on `#0B0E11` obsidian sections switch to `#FFFFFF`, never `#F75440`. Outline button labels under 24px on light surfaces use `#0B0E11` or `#C2361F`.
- **Navbar:** Fixed frosted bar at top; retracts on scroll down past `96px` to a centred mark with a solid opaque backing (see 5a), `48px×48px`, showing only the rotating vector mark; expands on scroll up, hover, focus, or tap (`EditorialNavbar.tsx`).
- **Rhythm:** `.section-y` and `.container-page` in `globals.css`.


## 5a. Spacing, proximity and fixed chrome

### Spacing scale

Use the 4/8px scale shared with the product repo (`stamped/docs/product-shape/DESIGN.md`): 4, 8, 12, 16, 24, 32, 48, 64, 96px. Avoid one-off nudges between these steps. `section-y-md` (`5.5rem`, 88px) and `section-y-lg` (`7.5rem`, 120px) are allowed 8px multiples for page-band vertical rhythm, used alongside the 4 to 96px component spacing scale.

### Proximity

- Keep space inside a group tighter than space between groups. The gap from a heading to its own paragraph, or a label to its value, should be clearly smaller than the gap to the next group, about half or less (for example 8 to 16px inside a group, 32 to 48px between groups).
- Section gaps are larger again, about twice the gap between groups inside a section, using the `.section-y` rhythm.
- Separate groups with whitespace before adding borders. Keep hairlines for rows and cards; reserve strong breaks for true section changes.

### Fixed nav mark

The navigation bar retracts to a centred mark on scroll (`EditorialNavbar.tsx`). A collapsed or fixed nav mark must never overlap headlines, body text, charts, tables or drawings.

- Give the mark a solid backing, not a transparent or see-through capsule: opaque white with the orange mark on light sections, and opaque obsidian with a white mark on dark sections (no orange on black).
- Keep a top safe zone at least as tall as the mark plus 16px, and lay out sticky scenes so their content starts below it.
- On phones, if content runs edge to edge under the centre, dock the collapsed mark to a top corner with a 16px inset from the top and side edges.
- Keep the collapsed mark's tap target at least 48x48px.
- Check this while scrolling, not only on settled frames: capture 0, 25, 50, 75 and 100% of scroll progress at 1440px and 390px.

## 5b. Core Fundamentals (Enforceable Rules)

These rules apply to every new Stamped screen, page, board, deck and graphic. They are written as DO / DO NOT so an agent can check them without judgement calls. Where an older document, board or frame disagrees, this section wins, except for anything made with [`design-library/collateral/`](design-library/collateral/README.md), where the kit wins. A short version is in [`docs/design/brand-tokens.md`](docs/design/brand-tokens.md).

The **Law of Earned Ink** (every mark must trace to a real number, a real physical artifact, or typographic hierarchy), five falsifiable pre-ship tests, the **Hard SVG Rule for Agents**, the cold-start "What to do instead" decision table, positive visual-weight primitives (`#F6F6F7` plates, real machine anatomy drawings capped at 1 to 2 per deck/page, 10x10 counted-mark grids, to-scale bars, straight-mark diagnostics, plain typographic engineering specification ledgers, and dark/orange bookends), static-canvas layout archetypes, and medium-translation rules live in [`docs/design/STATIC_CANVAS_AND_VISUAL_WEIGHT.md`](docs/design/STATIC_CANVAS_AND_VISUAL_WEIGHT.md).

### 1. Visual hierarchy

- DO give each screen or section exactly **1 primary focal point**. Decide what the reader sees first, second and third before placing anything.
- DO build **3 to 4 distinct levels** (primary, secondary, supporting, meta) using size **plus** weight **plus** value or colour contrast. DO NOT separate levels by size alone.
- DO pass the **25% squint test**: zoom the render to 25% or blur it. The main subject, the primary heading and the section boundaries must still read at once.
- DO NOT place two competing primary CTAs in one viewport. One filled primary action; any second action is a text link or an outline button.
- DO keep **85 to 90%** of every viewport in neutral white or obsidian ground and ink. Reserve `#F75440` strictly for primary CTAs, active state and single focal points.
- DO follow **same job = same look; different job = different look**. Components that serve the same role share identical styling, spacing and radii. Distinct roles (for example a primary versus a secondary action, or a status badge versus a clickable filter) must look clearly different.

### 2. Gestalt proximity and spacing

- DO use only the 4/8px scale: **4, 8, 12, 16, 24, 32, 48, 64, 96px**. DO NOT use in-between values such as 6, 10, 14, 18, 20 or 28px for gaps, padding or margins.
- DO keep inner gaps at most **0.5x** the gap between groups: inner gap **<= 16px**, gap between groups **>= 32px**, gap between sections **>= 64px**.
- DO use whitespace before borders. Separate groups with distance first; add a hairline or container only where proximity alone fails.
- DO NOT use `justify-content: space-between` as vertical filler on tall static frames (slides, posters, one-pagers); it forces dead mid-canvas voids. Give the main visual anchor `flex: 1` with explicit vertical gaps.
- DO reserve heavy dividers strictly for major section breaks. DO NOT repeat a strong divider on every row inside a section.
- DO NOT refill freed whitespace. When copy or clutter is cut, bank the recovered space into margins and section gaps; do not scale the remaining type up to fill it.

### 3. Grid and optical alignment

- DO anchor layouts to one consistent column grid and consistent outer margins.
- DO share horizontal baselines across sibling columns and across footer columns.
- DO verify even horizontal spacing rhythm across every footer, header, and metadata row (never bunch items on one side with an orphaned label on the other, especially after copy edits remove an item).
- DO prefer optical alignment over mathematical alignment for curves, circles, icons and hanging punctuation, so edges and centres look aligned.
- DO left-align prose. DO NOT justify body copy.
- DO cap centred text at 2 to 3 short display lines.
- DO keep matching frame margins and footer clearances across pages and screens.

### 4. Typography

- DO keep body measure at **45 to 75ch** on desktop and **30 to 50ch** on phones.
- DO set display leading to **1.05 to 1.15** and body leading to **1.45 to 1.6**.
- DO use a scale ratio of **1.2 to 1.25** for UI and **1.25 to 1.333 or more** for editorial and marketing.
- DO pick sizes from the discrete steps: body and UI 12, 14, 16, 18, 20px; display 24, 28, 32, 40, 48, 56, 64, 80px. DO NOT put sibling roles within **2px** of each other.
- Hanken Grotesk is the display face at **24px and larger**. DM Sans is body and UI at 20px and under. Weight 300 is retired; use 400, 500 or 600.
- DO use `tabular-nums` on chart figures, times and tables when Azeret Mono is omitted on marketing charts.
- DO NOT clip silently. Never truncate or hide dynamic copy, math or narrow-viewport labels with `overflow: hidden` or a fixed height. Let text wrap, or give an explicit scroll cue.

### 5. WCAG 2.2 AA contrast and figure-ground

- DO keep normal text at **>= 4.5:1**.
- DO keep large text (**>= 24px** regular, or **>= 18.66px** bold) at **>= 3:1**.
- DO keep non-text UI components, icons, meaningful borders and focus rings at **>= 3:1**. The `#F75440` focus ring is 3.33:1 and passes 3:1 on light surfaces. Focus rings and outline button borders on `#0B0E11` obsidian sections switch to `#FFFFFF`, never `#F75440`. Outline button labels under 24px on light surfaces use `#0B0E11` or `#C2361F`. The `#E5E7EB` hairline is 1.24:1 and is decorative only; it must never be the only cue for a control boundary or state.
- DO protect figure-ground separation over busy or bright photography or video: use a scrim, an opaque plate, or a cased stroke so text and marks never wash out.
- On `#F75440` orange fills, white text only: primary buttons **>= 14px weight 600** (brand exception), full orange bands and the footer **>= 24px** (3.33:1, WCAG large text). No small white text on orange, and no dark or obsidian text or buttons on orange.
- Small orange text under 24px on light surfaces uses `#C2361F` (5.47:1 on white).

| Foreground | Background | Ratio | Use |
|---|---|---|---|
| `#0B0E11` | `#FFFFFF` | 19.35:1 | Body and headings |
| `#475569` | `#FFFFFF` | 7.58:1 (7.02:1 on `#F6F6F7`) | Secondary text |
| `#334155` | `#FFFFFF` | 10.35:1 | Steel text |
| `#1D4ED8` | `#FFFFFF` | 6.70:1 | Constraint state |
| `#25774F` | `#FFFFFF` | 5.48:1 | Verified state |
| `#D0312D` | `#FFFFFF` | 5.05:1 (4.62:1 on `#FEF2F2`) | Fault state |
| `#C2361F` | `#FFFFFF` | 5.47:1 (5.06:1 on `#F6F6F7`) | Small orange text on light surfaces |
| `#F75440` | `#FFFFFF` | 3.33:1 | Large text (>= 24px), marks and focus rings. Small orange text on `#FFFFFF` must use `#C2361F` |
| `#FFFFFF` | `#F75440` | 3.33:1 | Primary buttons >= 14px weight 600 (brand exception); full orange bands and the footer >= 24px only |
| `#F75440` | `#0B0E11` | 5.80:1 | Passes WCAG, **disallowed by the brand pairing rule** |
| `#E5E7EB` | `#FFFFFF` | 1.24:1 | Decorative hairline only |

### 6. Brand colour pairing (hard rule)

- **DO NOT put `#F75440` orange on top of `#0B0E11` black or obsidian.** This covers orange text, marks, icons, curves, chart lines and buttons on an obsidian ground.
- Even though `#F75440` on `#0B0E11` passes WCAG at **5.80:1**, it is disallowed by Stamped's brand pairing rule. Passing contrast is not a reason to use it.
- DO use orange on white, white on orange (buttons >= 14px weight 600, or bands >= 24px), or white on black.
- `design-library/kit/reference/home-limits-desktop.jpg` and `design-library/kit/reference/home-limits-phone.jpg` are legacy frames from before 26 Dec 2026 that show orange on an obsidian chapter. They are pending Vinayak's call and **must NOT be copied** for new work.

### 7. Fixed nav mark

- A collapsed or fixed nav mark must never overlap headlines, body text, charts, tables or drawings.
- DO give it an opaque backing: white with the orange mark on light sections, obsidian with a white mark on dark sections.
- DO keep a top safe zone at least as tall as the mark plus 16px.
- On phones, dock the collapsed mark to a top corner with a **16px** inset from the top and side edges when content runs under the centre.
- DO keep the collapsed mark's tap target at least **48x48px**.
- DO check at **0, 25, 50, 75 and 100%** of scroll progress, at **1440px** and at **390px** wide.

## 5c. Pre-Ship Verification Checklist

Run every item before calling design work done. Record any failure and fix it before handoff.

1. **Squint test:** at 25% zoom, one focal point per screen or section, 3 to 4 clear levels, and no two competing primary CTAs in one viewport.
2. **Contrast ratios:** normal text >= 4.5:1, large text and UI marks or focus rings >= 3:1, no small white text on orange, small orange text on light surfaces in `#C2361F`.
3. **No orange on black:** no `#F75440` text, mark, icon, curve or line on `#0B0E11`, even though that pair is 5.80:1.
4. **Line measure:** body copy 45 to 75ch on desktop and 30 to 50ch on phones.
5. **Spacing ratio:** inner gaps <= 0.5x the gap between groups (inner <= 16px, groups >= 32px, sections >= 64px), all values on the 4/8px scale, whitespace before borders.
6. **Discrete type steps:** every size is on the step list, and no sibling roles are within 2px of each other.
7. **Nav mark overlap:** capture 0, 25, 50, 75 and 100% scroll at 1440px and 390px; the collapsed mark never covers content, keeps its 48x48px tap target and its 16px phone corner inset.
8. **Orphans, gutters, clipping, radii and margins:** no orphan words in headings, even column gutters, shared baselines, no text or labels clipped by `overflow: hidden`, no mismatched corner radii between components with the same role, and no cramped margins.
9. **Font loading:** Hanken Grotesk, DM Sans and Azeret Mono actually load (check computed `font-family`), with no fallback or retired face rendering.
10. **Earned Ink, Hard SVG rule, medium split, anti-stretched-table and Portfolio Craft Gate:** every visual passes the 5 falsifiable tests in [`STATIC_CANVAS_AND_VISUAL_WEIGHT.md`](docs/design/STATIC_CANVAS_AND_VISUAL_WEIGHT.md) section 1 (no boxed-icon flowcharts, no symbolic clipart, no fake UI cards with sliders/buttons/pills in SVG or CSS); raw plant photographs stay on `stamped.work` and are not dropped into minimal CAD/data-mark presentation decks; sparse 3-to-5-row tables are never stretched across giant `#F6F6F7` boxes (translate mechanism visuals like the 30-trace verification band into programmatically computed static-native plots showing multiple safe candidates clearing every signed limit and the single best safe option selected for sign-off, never framing 29 of 30 proposals as rejected by limits); wide baseline bars use `#0B0E11` or `#E5E7EB` (never `#334155` or invented Tailwind slates); footer and metadata rows hold even horizontal spacing rhythm after any copy edit; and every individual slide, page or section has been inspected at full reading size and passes the Pentagram/Linear Aesthetic Craft Gate.

## 6. Do's and don'ts

### Do

- Change chrome colours only in `styles/theme.css`.
- Pass the seven tests in the quality bar before calling work done.
- Keep `--brand-*` / Tailwind `--color-*` aliases working for `/admin` and shipped routes.
- Preserve `data-motion-pending` SSR guard (ADR-049).

### Don't

- Don't use beige/cream grounds (`#f7faf5`, `#FAFAF9`, `#F3F2EE`, …).
- Don't put dark text on orange fills.
- Don't put small white text (under 24px) on orange bands or the orange footer.
- Don't put `#F75440` orange on top of `#0B0E11` black or obsidian; use white there. Passing 5.80:1 contrast does not allow it.
- Don't put a white-out Stamped logo on an obsidian or black deck cover. Leave the logo off dark covers; light covers use the orange mark.
- Don't carry product UI blue or green (constraint blue, verified green, blue-slate greys) into decks or static collateral.
- Don't paste raster screenshots of the product UI into decks; rebuild the product surface natively in HTML/CSS/SVG from the real component.
- Don't leave agent or feature columns as bare text in large empty plates; give each one a large, real operational visual.
- Don't use the isometric machines as wallpaper, or the same picture on two pages.
- Don't add amber/yellow semantic colours.
- Don't invent unapproved Tailwind slates (`#1E293B`, `#0F172A`, `#64748B`, `#94A3B8`, `#CBD5E1`) or paint `#334155` as a wide filled baseline bar beside obsidian and orange.
- Don't hand-code bespoke illustrative SVGs, boxed-icon flowcharts, symbolic clipart, or fake schematic UI cards (synthetic sliders, `Pass` pills, mock `Approve`/`Override` buttons in SVG or CSS). Only use SVG for exact mathematical charts, verified `design-library/kit/vectors/` marks, or `design-library/machines/anatomy/` CAD drawings.
- Don't use a coloured accent stripe on one edge of a card, row, or callout (`border-left` / `border-right` > 1px), or nest a white card inside a `#F6F6F7` plate for emphasis.
- Don't copy motion-dependent website visuals (like the 30-trace verification band) verbatim into static slides; translate them into static-native visuals.
- Don't change `lib/content/` public copy in design-system-only PRs.

## 7. Video and OpenMontage

Site chrome stays this document + `theme.css`. For explainers and MotionSlot briefs, use [`docs/openmontage-brand/`](docs/openmontage-brand/README.md) — update video typefaces to Hanken / DM Sans / Azeret when regenerating assets.

## 8. Legacy v1 motion colour inventory

Shipped homepage MotionSlots (ADR-036) use **scene-mode** chapter backgrounds (coral drench, forest, acid, wine, lime, cream inks). These are **not** `theme.css` brand primaries; they remain until editorial page rebuilds.

**Physics (shipped slots):** ease-out quart in SVG loops; no bounce. `prefers-reduced-motion` → static.

**Hero plant-flow (A00)** stage now follows editorial white (`--hpf-bg: #ffffff`) and theme ink tokens; internal scene fills (forest, wine, etc.) in other slots are unchanged.

For the full hex slot map (A00–A12, solution HIW chromes), see git history of this section or `docs/openmontage-brand/references/homepage-animation-backlog.md`. When rebuilding a slot, migrate SVG type to Hanken / DM Sans / Azeret and align fills to §2 unless a scene-mode exception is explicitly designed.

## 9. ADR

Editorial v2 lock recorded as **ADR-050** in `DECISIONS.md` (supersedes warm beige + Space Grotesk / Inter / IBM Plex Mono for site chrome).

The scenes and the quality bar are recorded in **ADR-051 to ADR-056**.
