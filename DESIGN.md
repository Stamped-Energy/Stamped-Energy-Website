---
name: Stamped Editorial v2
description: Swiss editorial industrial marketing — verified with evidence.
locked: 2026-12-22
handoff: docs/design/v2-handoff/STAMPED_WEBSITE_DESIGN_SYSTEM.md
colors:
  primary: "#F75440"
  on-primary: "#ffffff"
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
---

# Design System: Stamped Energy (Editorial v2)

**Locked:** 22 Dec 2026 (Vinayak Raizada)  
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

**Visual vocabulary (one job each):**

1. Full-bleed dark ambient plant **video hero** (directional scrim, retracting frosted capsule nav, Hanken Grotesk Medium 500 headline). **No circular arcs** in hero.
2. **Vernier** datum rulers and calibration grids on white chapters (`v2-03-vernier-datum-ruler.svg`).
3. **Signal-path** orthogonal routing with square orange nodes (`v2-04-signal-path-world-model.svg`) — stroke-dashoffset draws.
4. **30° isometric anatomy** pure-vector plates (`stamped-external` `design/machine-anatomy/`); web highlight stroke ~1.4px on `#F75440`.
5. **16-band Beethoven** harmonic motif — **max one per page**, never in hero or closing orange CTA (`v2-01` / `v2-02` SVGs).

**Rejects:** beige/cream marketing grounds, purple SaaS gradients, glassmorphism defaults, bounce/elastic motion, amber/yellow UI, black text on orange fills, literal hex in public copy, Forgis glow gradients / fake live tickers.

**Key characteristics:**

- Pure `#FFFFFF` light canvas; obsidian `#0B0E11` for deliberate dark bands
- Hanken Grotesk (≥28px) + DM Sans (≤20px) + Azeret Mono (tabular data)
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

## 3. Typography

Loaded in `app/layout.tsx`; wired in `app/globals.css`.

| Role | Family | CSS | Weights | Use |
|------|--------|-----|---------|-----|
| Display | **Hanken Grotesk** | `--font-hanken-grotesk` → `--font-display` | 300, 400, 500, 600 | H1–H4, wordmark (`600`), display ≥28px |
| Body / UI | **DM Sans** | `--font-dm-sans` → `--font-sans` | 400, 500 | Body, buttons, forms, UI ≤20px |
| Plate / telemetry | **Azeret Mono** | `--font-azeret-mono` → `--font-mono` | 400, 500, 600 | Badges, LIVE chips, instrument data; `tabular-nums` |

**Scale boundary:** Hanken Grotesk at 28px and above; DM Sans at 20px and below.

**Banned:** Space Grotesk, Inter, IBM Plex Mono, Spline Sans Mono, Instrument Serif, Geist, Plus Jakarta Sans on marketing chrome.

`::selection` uses primary fill and on-primary text.

### Hierarchy (new editorial pages)

- **Monumental display:** Hanken 500 (Light 300 retired per Brand Book v1.1), 40–80px responsive hero scale, tracking ~-0.038em, leading ~1.01.
- **Section display:** Hanken 400–500, tracking ~-0.03em, leading ~1.06.
- **Body:** DM Sans 400, 1rem, max ~65–75ch.
- **Plate labels:** Azeret Mono uppercase, ~0.68–0.75rem, tracking ~0.12em.

**Legacy note:** Shipped v1 MotionSlot SVGs may still embed older family names in `fontFamily` attributes until those compositions are rebuilt; new work must use the stack above.

## 4. Motion & easing

Spec: [`docs/design/v2-handoff/FORGIS_MOTION_STUDY.md`](v2-handoff/FORGIS_MOTION_STUDY.md). Prototype: [`motion-prototype.html`](v2-handoff/motion-prototype.html).

```css
--ease-expo-out: cubic-bezier(0.19, 1, 0.22, 1);
--ease-quart-inout: cubic-bezier(0.77, 0, 0.175, 1);
```

| Pattern | Guidance |
|---------|----------|
| Hero video parallax | `translate3d(0, scrollY * 0.35, 0)` in clipped hero |
| Masked headline reveal | Line `translateY(108%) → 0`, ~0.95s, 0.09s stagger, expo-out |
| Signal-path / callout draw | `stroke-dashoffset`, 1.1s / 0.55s |
| Beethoven settle (rare) | 18° → 0°, ~1.4s, expo-out, once per page max |
| Reduced motion | Static stills; `data-motion-pending` cleared per ADR-049 |

No bounce, elastic, or layout-thrash animations on chrome.

## 5. Elevation & components

Flat / tonal. Depth from white vs `#F6F6F7` plates and 1px `#E5E7EB` borders — not stacked shadows.

- **Buttons:** Primary coral + white text; secondary obsidian + white; outline transparent + 2px primary border. Focus: `ring-primary`.
- **Section badge:** Mono uppercase label, thin bordered pill, primary ticks.
- **Navbar:** Fixed frosted bar at top; retracts on scroll down past `96px` to a centered `48px×48px` frosted capsule showing only the rotating vector mark; expands on scroll up, hover, focus, or tap (`EditorialNavbar.tsx`).
- **Rhythm:** `.section-y` and `.container-page` in `globals.css`.

Component behaviour for the **current** v1 homepage/nav is unchanged until editorial layouts land; tokens above apply immediately to chrome colours and type.

## 6. Do's and don'ts

### Do

- Change chrome colours only in `styles/theme.css`.
- Use handoff SVGs and anatomy vectors per restraint rules.
- Keep `--brand-*` / Tailwind `--color-*` aliases working for `/admin` and shipped routes.
- Preserve `data-motion-pending` SSR guard (ADR-049).

### Don't

- Don't use beige/cream grounds (`#f7faf5`, `#FAFAF9`, `#F3F2EE`, …).
- Don't put dark text on orange fills.
- Don't repeat Beethoven arcs or Vernier grids on every section.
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