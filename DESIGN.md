---
name: Stamped Editorial v2
description: Swiss editorial industrial marketing — verified with evidence.
locked: 2026-12-22
updated: 2026-12-24
quality-bar: docs/design/QUALITY_BAR.md
scene-guide: docs/design/SCENE_GUIDE.md
handoff: docs/design/v2-handoff/STAMPED_WEBSITE_DESIGN_SYSTEM.md
colors:
  primary: "#F75440"
  on-primary: "#ffffff"
  accent-text: "#C2361F"
  secondary: "#0B0E11"
  on-secondary: "#ffffff"
  surface: "#FFFFFF"
  surface-plate: "#F6F6F7"
  hairline: "#E5E7EB"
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
    weightsLoaded: "300 400 500 600"
    minSizePx: 28
  body:
    fontFamily: "DM Sans, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.65
    weightsLoaded: "400 500"
    maxSizePx: 20
  label:
    fontFamily: "Azeret Mono, ui-monospace, monospace"
    fontSize: "0.68rem"
    fontWeight: 500
    letterSpacing: "0.12em"
    fontVariantNumeric: tabular-nums
    weightsLoaded: "400 500 600"
rounded:
  sm: "2px"
  md: "6px"
  lg: "8px"
spacing:
  section-y-sm: "4rem"
  section-y-md: "5.5rem"
  section-y-lg: "7.5rem"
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

# Design System: Stamped Energy (Editorial v2)

**Start here:** [`docs/design/QUALITY_BAR.md`](docs/design/QUALITY_BAR.md) for the look and the tests, [`docs/design/SCENE_GUIDE.md`](docs/design/SCENE_GUIDE.md) for building scenes. Where an older document disagrees with this file or those two, these win.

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
4. Real plant photographs, wide and sharp.
5. One or two obsidian chapters on a page for contrast.

Vernier rulers, the Beethoven motif and signal-path routing from the first handoff are retired from page design. Their files remain for reference.

**Rejects:** beige/cream marketing grounds, purple SaaS gradients, glassmorphism defaults, bounce/elastic motion, amber/yellow UI, black text on orange fills, literal hex in public copy, glow gradients, fake live tickers, uppercase mono labels above headings, equal card grids, moving dots, and any picture used twice.

**Key characteristics:**

- Pure `#FFFFFF` light canvas; obsidian `#0B0E11` for deliberate dark bands
- Hanken Grotesk 500 for headlines, short labels and names; DM Sans for reading text
- Signal orange `#F75440` with **white-only** on-orange text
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
- **Hairline** `#E5E7EB`: `outline-variant`, rules.
- **On-surface** `#0B0E11`; **variant** `#475569`.
- **Brushed steel** `#334155`: Stronger outlines, modelled semantic.

### Product UI semantics (panels only)

| Token | Hex | Role |
|-------|-----|------|
| Constraint | `#1D4ED8` | `--brand-semantic-constraint` |
| Verified improved | `#25774F` | `--brand-semantic-verified` |
| Fault / stop | `#D0312D` | `--brand-semantic-fault` |
| Modelled | `#334155` | `--brand-semantic-modelled` |

### Rules

- **One orange rule:** Orange means action/accent; large fills are obsidian or editorial white, except short CTA bands and legacy motion scene modes (§8).
- **White ground rule:** No warm green-grey or cream page backgrounds on new editorial pages.
- **Contrast on orange:** White text/graphics only on `#F75440`.
- **Orange contrast ratio (26 Dec 2026):** White on `#F75440` is **3.33:1**. It is allowed on primary buttons as a brand exception (keep labels 14px weight 600 or larger). On full orange bands and the orange footer it is allowed **only when the text is 24px or larger** (WCAG AA large text, 3:1). Never put small white text (under 24px) on `#F75440`; use a larger size, or move that text onto white or obsidian.
- **Small orange text:** Use `--accent-text` `#C2361F` for orange text under 24px on light surfaces. It is 5.47:1 on `#FFFFFF` and 5.06:1 on `#F6F6F7`, so it passes WCAG AA. Keep `#F75440` for fills, marks, and large text (24px or larger).
- **Brand colour pairing (Vinayak, 26 Dec 2026):** Generally do **not** put orange on top of black or obsidian. Use orange on white, white on orange (buttons, or bands with 24px+ text), or white on black/obsidian. Orange marks, icons, or text sitting on an obsidian chapter should be recoloured white, or the chapter kept for white-on-black only.

## 3. Typography

Loaded in `app/layout.tsx`; wired in `app/globals.css`.

| Role | Family | CSS | Weights | Use |
|------|--------|-----|---------|-----|
| Display | **Hanken Grotesk** | `--font-hanken-grotesk` → `--font-display` | 300, 400, 500, 600 | H1–H4, wordmark (`600`), display ≥28px |
| Body / UI | **DM Sans** | `--font-dm-sans` → `--font-sans` | 400, 500 | Body, buttons, forms, UI ≤20px |
| Plate / telemetry | **Azeret Mono** | `--font-azeret-mono` → `--font-mono` | 400, 500, 600 | Badges, LIVE chips, instrument data; `tabular-nums` |

**Scale:** Hanken Grotesk for headlines and for short names and labels at any size; DM Sans for sentences.

**Banned:** Space Grotesk, Inter, IBM Plex Mono, Spline Sans Mono, Instrument Serif, Geist, Plus Jakarta Sans on marketing chrome.

`::selection` uses primary fill and on-primary text.

### Hierarchy (new editorial pages)

- **Monumental display:** Hanken 500 (Light 300 retired per Brand Book v1.1), 40–80px responsive hero scale, tracking ~-0.038em, leading ~1.01.
- **Section display:** Hanken 400–500, tracking ~-0.03em, leading ~1.06.
- **Body:** DM Sans 400, 1rem, max ~65–75ch.
- **Labels on drawings:** Hanken 500 in sentence case, 14 to 15px on desktop and 11px or more on phones. Uppercase mono labels are retired.

### Type steps and data type (26 Dec 2026)

- **Discrete steps:** Pick sizes from a fixed set instead of near-identical fluid values. Body and UI steps: 12, 14, 16, 18, 20px. Display steps: 24, 28, 32, 40, 48, 56, 64, 80px, plus larger monumental sizes chosen per page. Do not let neighbouring roles land on values such as 14.08, 15.2, 16.32 and 17.92px. When a size is fluid, clamp it between two steps of this set and keep at least one clear step between hierarchy levels.
- **Leading:** Display 1.05 to 1.25 for multi-line headlines (monumental single lines may sit near 1.0). Body 1.45 to 1.65.
- **Azeret Mono role:** Azeret Mono is for product telemetry and data: readings, timestamps, units, ids and tabular figures, with `tabular-nums`. On marketing pages it is optional; chart labels, times and captions may use Hanken Grotesk or DM Sans in sentence case. Never use it for uppercase eyebrows above headings.

**Legacy note:** Shipped v1 MotionSlot SVGs may still embed older family names in `fontFamily` attributes until those compositions are rebuilt; new work must use the stack above.

## 4. Motion & easing

Spec: [`docs/design/v2-handoff/FORGIS_MOTION_STUDY.md`](v2-handoff/FORGIS_MOTION_STUDY.md). Prototype: [`motion-prototype.html`](v2-handoff/motion-prototype.html).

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

Flat / tonal. Depth from white vs `#F6F6F7` plates and 1px `#E5E7EB` borders — not stacked shadows.

- **Buttons:** Primary coral + white text; secondary obsidian + white; outline transparent + 2px primary border. Focus: `ring-primary`.
- **Navbar:** Fixed frosted bar at top; retracts on scroll down past `96px` to a centered `48px×48px` frosted capsule showing only the rotating vector mark; expands on scroll up, hover, focus, or tap (`EditorialNavbar.tsx`).
- **Rhythm:** `.section-y` and `.container-page` in `globals.css`.


## 5a. Spacing, proximity and fixed chrome

### Spacing scale

Use the 4/8px scale shared with the product repo (`stamped/docs/product-shape/DESIGN.md`): 4, 8, 12, 16, 24, 32, 48, 64, 96px. Avoid one-off nudges between these steps.

### Proximity

- Keep space inside a group tighter than space between groups. The gap from a heading to its own paragraph, or a label to its value, should be clearly smaller than the gap to the next group, about half or less (for example 8 to 16px inside a group, 32 to 48px between groups).
- Section gaps are larger again, about twice the gap between groups inside a section, using the `.section-y` rhythm.
- Separate groups with whitespace before adding borders. Keep hairlines for rows and cards; reserve strong breaks for true section changes.

### Fixed nav mark

The navigation bar retracts to a centred mark on scroll (`EditorialNavbar.tsx`). A collapsed or fixed nav mark must never overlap headlines, body text, charts, tables or drawings.

- Give the mark a solid backing, not a transparent or see-through capsule: opaque white with the orange mark on light sections, and opaque obsidian with a white mark on dark sections (no orange on black).
- Keep a top safe zone at least as tall as the mark plus 16px, and lay out sticky scenes so their content starts below it.
- On phones, if content runs edge to edge under the centre, dock the collapsed mark to a top corner instead.
- Check this while scrolling, not only on settled frames: capture the page mid-scroll at 1440px and 390px.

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
- Don't put orange on top of black or obsidian; use white there.
- Don't use the isometric machines as wallpaper, or the same picture on two pages.
- Don't add amber/yellow semantic colours.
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
