---
name: Stamped Editorial v2.0
locked: 2026-12-22
handoff: docs/design/v2-handoff/STAMPED_WEBSITE_DESIGN_SYSTEM.md
colors:
  surface: '#ffffff'
  surface-plate: '#f6f6f7'
  hairline-border: '#e5e7eb'
  hairline-on-plate: '#d1d5db'  # or rgba(11, 14, 17, 0.14) inside #F6F6F7 plates
  obsidian: '#0b0e11'
  primary: '#f75440'
  on-primary: '#ffffff'
  accent-text: '#C2361F'  # Pending runtime wire-up in styles/theme.css.
  steel: '#334155'
  steel-muted: '#475569'
  on-surface: '#0b0e11'
  on-surface-variant: '#475569'
  outline: '#334155'
  outline-variant: '#e5e7eb'
  inverse-surface: '#0b0e11'
  inverse-on-surface: '#ffffff'
  semantic-constraint: '#1d4ed8'
  semantic-verified: '#25774f'
  semantic-fault: '#d0312d'
  semantic-modelled: '#334155'
  background: '#ffffff'
  on-background: '#0b0e11'
  surface-dim: '#e5e7eb'
  surface-bright: '#ffffff'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#f6f6f7'
  surface-container: '#f6f6f7'
  surface-container-high: '#f6f6f7'
  surface-container-highest: '#e5e7eb'
  surface-variant: '#f6f6f7'
  secondary: '#0b0e11'
  on-secondary: '#ffffff'
  error: '#d0312d'
motion-easing:
  expo-out: 'cubic-bezier(0.19, 1, 0.22, 1)'
  quart-inout: 'cubic-bezier(0.77, 0, 0.175, 1)'
typography:
  display:
    fontFamily: Hanken Grotesk
    weights: '400 500 600'
    minSizePx: 24
    letterSpacing: '-0.03em to -0.038em'
    lineHeight: '1.05 to 1.15'
  body-ui:
    fontFamily: DM Sans
    weights: '400 500'
    maxSizePx: 20
  mono:
    fontFamily: Azeret Mono
    weights: '400 500 600'
    fontVariantNumeric: tabular-nums
rounded:
  sm: 0.25rem
  md: 0.5rem
  lg: 0.75rem
spacing:
  section-y-sm: 4rem
  section-y-md: 5.5rem
  section-y-lg: 7.5rem  # 88px and 120px: allowed 8px multiples for page-band vertical rhythm
  space-1: 4px
  space-2: 8px
  space-3: 12px
  space-4: 16px
  space-5: 24px
  space-6: 32px
  space-7: 48px
  space-8: 64px
  space-9: 96px
  container-inline-sm: 1.25rem
  container-inline-lg: 2.5rem
---

> How these tokens are used on a page is set by [`QUALITY_BAR.md`](QUALITY_BAR.md). Positive visual-weight primitives, static-canvas layout archetypes, neutral bar-fill rules, and medium translation are in [`STATIC_CANVAS_AND_VISUAL_WEIGHT.md`](STATIC_CANVAS_AND_VISUAL_WEIGHT.md). Uppercase mono labels are retired from page design.

# Brand tokens — Editorial v2 (22 Dec 2026)

**Locked spec:** [`v2-handoff/STAMPED_WEBSITE_DESIGN_SYSTEM.md`](v2-handoff/STAMPED_WEBSITE_DESIGN_SYSTEM.md)  
**Motion study:** [`v2-handoff/FORGIS_MOTION_STUDY.md`](v2-handoff/FORGIS_MOTION_STUDY.md)  
**Runtime SSOT:** `styles/theme.css` → mapped in `app/globals.css`  
**Fonts:** `app/layout.tsx` (`next/font/google`)

## Brand & style

Swiss editorial industrial: pure white editorial chapters, obsidian dark bands, and signal orange as the single brand accent. Vernier rulers, the Beethoven motif and signal-path routing from the first handoff are retired from page design (see `DESIGN.md`). Full-bleed ambient plant video heroes with no circular arcs. Restraint over decoration.

## Colours

| Role | Hex | Notes |
|------|-----|--------|
| Primary light ground | `#FFFFFF` | Default page canvas. **No** beige/cream (`#FAFAF9`, `#F3F2EE`, `#F4F1EA`). |
| Cool surface / plate | `#F6F6F7` | Inset panels, subtle elevation |
| Hairline border (on `#FFFFFF`) | `#E5E7EB` | 1px rules and outer card edges strictly on `#FFFFFF` grounds |
| Plate-interior hairline | `rgba(11, 14, 17, 0.14)` / `#D1D5DB` | 1px dividers and table rules inside `#F6F6F7` plates |
| Obsidian | `#0B0E11` | Dark chapters, footer, hero scrim ground |
| Signal orange | `#F75440` | CTAs, accent, primary brand |
| On orange | `#FFFFFF` only | **Never** black/dark text on orange fills |
| Accent text | `#C2361F` | Small orange text (under 24px) on white or `#F6F6F7`. 5.47:1 on white, 5.06:1 on the plate. Pending runtime wire-up in `styles/theme.css`. |
| Brushed steel | `#334155` / `#475569` | Secondary ink, thin outlines, modelled state. Not for wide filled chart baseline bars on slides (see note below). |
| Constraint | `#1D4ED8` | Product UI semantic |
| Verified improved | `#25774F` | Product UI semantic |
| Fault / stop | `#D0312D` | Product UI semantic |
| Modelled | `#334155` | Product UI semantic |

**Contrast on orange (26 Dec 2026):** On `#F75440` orange fills, white text only: primary buttons >= 14px weight 600 (brand exception), full orange bands/footer >= 24px (3.33:1 WCAG large text). No small white text on orange, and no dark/obsidian text or buttons on orange. Small orange text on light surfaces uses `#C2361F`.

**Deck and static collateral palette (Vinayak, 28 Dec 2026):** decks, one-pagers and PDFs carry zero blue or green, even when they rebuild product UI surfaces. Product constraint blue (`#1D4ED8`) becomes `#0B0E11` ink with `#EEEFF1` tint and `#9BA0A6` border; product verified green (`#25774F`) becomes `#C2361F` with `#FFF2F0` tint and `#FBB4AB` border; blue-slate greys become true neutrals (`#3F4246`, `#575B60`, `#5C6168`, `#727272`, `#9BA0A6`, `#D6D8DC`, `#E6E8EB`, `#EEEFF1`, `#F6F6F7`). Never put a white-out Stamped logo on an obsidian cover. Mapping and reference: [`STATIC_CANVAS_AND_VISUAL_WEIGHT.md`](STATIC_CANVAS_AND_VISUAL_WEIGHT.md) sections 9c and 9d.

**Neutral bar-fill and blue-slate note (27 Dec 2026):** `#334155` and `#475569` are current runtime tokens in `styles/theme.css`, but they belong to Tailwind's cool blue-slate ramp and read off-brand when used as large filled baseline bars next to `#0B0E11` obsidian and `#F75440` orange. Until any future `styles/theme.css` update moves them to pure neutral greys, use `#0B0E11` obsidian (or `#E5E7EB` plate with `#0B0E11` label) for baseline chart bars, reserve `#334155`/`#475569` for ink, thin outlines and `semantic-modelled`, and never invent unapproved slates (`#1E293B`, `#0F172A`, `#64748B`, `#94A3B8`, `#CBD5E1`). Full details: [`STATIC_CANVAS_AND_VISUAL_WEIGHT.md`](STATIC_CANVAS_AND_VISUAL_WEIGHT.md) section 7.

**Brand colour pairing (Vinayak, 26 Dec 2026):** **DO NOT put `#F75440` orange on top of `#0B0E11` black/obsidian.** Even though `#F75440` on `#0B0E11` passes WCAG at 5.80:1, it is disallowed by Stamped's brand pairing rule. Use orange on white, white on orange (buttons >= 14px weight 600, or bands >= 24px), or white on black. `design-library/kit/reference/home-limits-desktop.jpg` and `design-library/kit/reference/home-limits-phone.jpg` are legacy frames from before 26 Dec 2026 that show orange on an obsidian chapter. They are pending Vinayak's call and must NOT be copied for new work.

**WCAG 2.2 AA contrast table (verified 26 Dec 2026):** normal text >= 4.5:1; large text (>= 24px regular or >= 18.66px bold) and non-text UI components, icons, meaningful borders and focus rings >= 3:1. The `#F75440` focus ring is 3.33:1 and passes 3:1 on light surfaces. Focus rings and outline button borders on `#0B0E11` obsidian sections switch to `#FFFFFF`, never `#F75440`. Outline button labels under 24px on light surfaces use `#0B0E11` or `#C2361F`. The `#E5E7EB` hairline is 1.24:1 and is decorative only.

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
| `#E5E7EB` | `#FFFFFF` | 1.24:1 | Decorative hairline strictly on `#FFFFFF` |
| `#D1D5DB` / `rgba(11, 14, 17, 0.14)` | `#F6F6F7` | 1.38:1 | Plate-interior hairline inside `#F6F6F7` plates |


No amber/yellow UI accents. Do not print literal hex codes in public-facing copy.

CSS variables: `--brand-*` in `theme.css`; semantic extras `--brand-semantic-*`; Tailwind `--color-*` aliases in `globals.css`.

## Typography

| Role | Family | Weights | Web / UI (1440px viewport) | 1920x1080 Static Slides |
|------|--------|---------|----------------------------|-------------------------|
| Display | **Hanken Grotesk** | 400, 500, 600 | Headlines and display **>= 24px**; weight 300 is retired | Display and headings **>= 28px** |
| Body & UI | **DM Sans** | 400, 500 | Body and product UI **<= 20px** (continuity with 7 Dec workbench) | Body and standfirsts **20-28px** |
| Instrument / plate | **Azeret Mono** | 400, 500, 600 | Telemetry, plate metadata; `tabular-nums` | Ledger cells **18-24px**; `tabular-nums` |

**Azeret Mono role:** product telemetry and data (readings, timestamps, units, ids, tabular figures). Optional on marketing pages, where chart labels, times and captions may use Hanken Grotesk or DM Sans in sentence case. Never for uppercase eyebrows.

**Discrete type steps:** Web / UI body 12, 14, 16, 18, 20px and display 24, 28, 32, 40, 48, 56, 64, 80px (plus larger monumental sizes per page). 1920x1080 static slides: `20, 24, 28, 32, 40, 48, 56, 64, 80px` (plus `18px` for dense mono ledger cells and monumental hero figures). Avoid near-identical fluid sizes such as 14.08, 15.2, 16.32 and 17.92px; keep a clear step between hierarchy levels.

**Banned on site chrome:** Spline Sans Mono, IBM Plex Mono, Instrument Serif, Space Grotesk, Geist.

CSS: `--font-display`, `--font-sans`, `--font-mono` in `app/globals.css`; Next variables `--font-hanken-grotesk`, `--font-dm-sans`, `--font-azeret-mono` on `<html>`.

## Motion easing

```css
--ease-expo-out: cubic-bezier(0.19, 1, 0.22, 1);
--ease-quart-inout: cubic-bezier(0.77, 0, 0.175, 1);
```

Use for reveals, wipes, and SVG stroke draws. Always honour `prefers-reduced-motion: reduce` (static fallbacks, no pin/scrub). Reject bounce/elastic and Forgis-style glow gradients.

## Visual vocabulary (handoff assets)

| Asset | Path |
|-------|------|
| 16-band Beethoven (dark/light) | `docs/design/v2-handoff/svg/`, `public/brand/v2/` (retired from page design, reference only) |
| Vernier datum ruler | `v2-03-vernier-datum-ruler.svg` (retired from page design, superseded) |
| Signal-path world model | `v2-04-signal-path-world-model.svg` (retired from page design, superseded) |
| Motion prototype | `docs/design/v2-handoff/motion-prototype.html` (superseded: Inter Tight and IBM Plex Mono, retired motifs) |
| Machine anatomy isometrics | 18 machines in `design-library/machines/anatomy/` (including `forging-press`, `rotary-kiln`, `heat-exchanger`, `control-cabinet`); web-ready light + exploded SVGs in `public/brand/v2/machines/` |

On web and static light grounds, bump anatomy highlight stroke from `0.6px` to `1.4px` to `2.2px` for legibility (`public/brand/v2/machines/rotary-kiln-light.svg` uses `2.2`). On `#0B0E11` obsidian, lift structural strokes in `assembled-dark.svg` to `0.9-1.2px` (`#6B7280` or `rgba(255,255,255,0.35)`), recolour inline `#f75440` highlight strokes to `1.6-2.0px` `#FFFFFF`, and strip warm-red sensor fills (`#1c1517`, `#211a1c`) so zero orange remains on obsidian. Cap static decks at 1 to 2 anatomy drawings per deck; never import `design-library/` into the live site bundle.

## Layout & spacing

Fixed-fluid hybrid grid: max-width 1440px, `.container-page` and `.section-y` rhythm in `app/globals.css` (4rem / 5.5rem / 7.5rem vertical padding).

**Spacing scale:** 4, 8, 12, 16, 24, 32, 48, 64, 96px, shared with the product repo. `section-y-md` (`5.5rem`, 88px) and `section-y-lg` (`7.5rem`, 120px) are allowed 8px multiples for page-band vertical rhythm, used alongside the 4 to 96px component spacing scale. Keep gaps inside a group (heading to its paragraph, label to its value) about half the gap to the next group or less, and section gaps about twice the gap between groups. Use whitespace before borders.

**Fixed nav mark:** a collapsed or fixed nav mark needs a solid backing and a top safe zone (mark height plus 16px), or docks to a top corner on phones, so it never overlaps headlines, charts or tables. Backing is white with the orange mark on light sections, obsidian with a white mark on dark sections. On phones, dock it to a top corner with a 16px inset from the top and side edges. Keep its tap target at least 48x48px. Check at 0, 25, 50, 75 and 100% of scroll progress at 1440px and 390px.

## Core Fundamentals (Enforceable Rules), summary

The full DO / DO NOT rules and the numbered Pre-Ship Verification Checklist are in [`../../DESIGN.md`](../../DESIGN.md), sections 5b and 5c. Summary:

- **Hierarchy:** 1 primary focal point per screen or section; 3 to 4 levels using size plus weight plus value or colour; pass the 25% squint test; never two competing primary CTAs in one viewport.
- **Restraint:** keep 85 to 90% of every viewport in neutral white or obsidian ground and ink; reserve `#F75440` strictly for primary CTAs, active state and single focal points.
- **Consistency:** same job = same look; different job = different look. Same-role components share identical styling, spacing and radii; distinct roles (primary vs secondary action, status badge vs clickable filter) must look clearly different. No mismatched corner radii and no cramped margins.
- **Proximity:** 4/8px scale (4, 8, 12, 16, 24, 32, 48, 64, 96px); inner gaps <= 0.5x the gap between groups (inner <= 16px, groups >= 32px, sections >= 64px); whitespace before borders; heavy dividers only at major section breaks; bank freed whitespace into margins.
- **Grid:** one column grid and consistent outer margins; shared baselines across sibling and footer columns; optical alignment for curves, circles, icons and hanging punctuation; left-aligned prose, never justified; centred text at most 2 to 3 short display lines; matching frame margins across pages.
- **Type:** 45 to 75ch on desktop, 30 to 50ch on phones; display leading 1.05 to 1.15, body 1.45 to 1.6; scale ratio 1.2 to 1.25 UI, 1.25 to 1.333+ editorial; discrete steps, no sibling roles within 2px; `tabular-nums` when Azeret Mono is omitted on marketing charts; no silent clipping with `overflow: hidden`.
- **Contrast:** >= 4.5:1 normal text, >= 3:1 large text and UI marks or focus rings; protect figure-ground over busy photography or video.
- **Pairing:** DO NOT put `#F75440` orange on `#0B0E11` black or obsidian.
- **Fixed nav mark:** opaque backing, top safe zone, 16px phone corner inset, 48x48px tap target, checked at 0, 25, 50, 75 and 100% scroll at 1440px and 390px.

## Elevation

Tonal layering + 1px hairlines (`#E5E7EB` on `#FFFFFF`, `rgba(11, 14, 17, 0.14)` / `#D1D5DB` inside `#F6F6F7` plates). No one-edge accent stripes (`border-left` / `border-right` > 1px), no white cards nested inside `#F6F6F7` plates, no glassmorphism default. Primary button may use a soft coral-tinted shadow; do not generalize shadows to cards.

## Legacy v1 motion slots

Shipped homepage MotionSlots (A00–A12, B01) may still use **scene-mode** chapter fills (forest, wine, acid, lime, coral drench) documented in `DESIGN.md` §8 until editorial page rebuilds. Those fills are not new brand primaries for nav, forms, or footer.