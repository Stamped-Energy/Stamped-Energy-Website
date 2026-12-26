---
name: Stamped Editorial v2.0
locked: 2026-12-22
handoff: docs/design/v2-handoff/STAMPED_WEBSITE_DESIGN_SYSTEM.md
colors:
  surface: '#ffffff'
  surface-plate: '#f6f6f7'
  hairline-border: '#e5e7eb'
  obsidian: '#0b0e11'
  primary: '#f75440'
  on-primary: '#ffffff'
  accent-text: '#C2361F'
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
    weights: '300 400 500'
    minSizePx: 28
    letterSpacing: '-0.03em to -0.038em'
    lineHeight: '0.94 to 1.06'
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
  section-y-lg: 7.5rem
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

> How these tokens are used on a page is set by [`QUALITY_BAR.md`](QUALITY_BAR.md). Uppercase mono labels are retired from page design.

# Brand tokens — Editorial v2 (22 Dec 2026)

**Locked spec:** [`v2-handoff/STAMPED_WEBSITE_DESIGN_SYSTEM.md`](v2-handoff/STAMPED_WEBSITE_DESIGN_SYSTEM.md)  
**Motion study:** [`v2-handoff/FORGIS_MOTION_STUDY.md`](v2-handoff/FORGIS_MOTION_STUDY.md)  
**Runtime SSOT:** `styles/theme.css` → mapped in `app/globals.css`  
**Fonts:** `app/layout.tsx` (`next/font/google`)

## Brand & style

Swiss editorial industrial: pure white editorial chapters, obsidian dark bands, signal orange as the single brand accent, Vernier calibration grids, signal-path routing diagrams, and rare 16-band Beethoven harmonic motifs (max one per page). Full-bleed ambient plant video heroes with no circular arcs. Restraint over decoration.

## Colours

| Role | Hex | Notes |
|------|-----|--------|
| Primary light ground | `#FFFFFF` | Default page canvas. **No** beige/cream (`#FAFAF9`, `#F3F2EE`, `#F4F1EA`). |
| Cool surface / plate | `#F6F6F7` | Inset panels, subtle elevation |
| Hairline border | `#E5E7EB` | 1px rules, card edges |
| Obsidian | `#0B0E11` | Dark chapters, footer, hero scrim ground |
| Signal orange | `#F75440` | CTAs, accent, primary brand |
| On orange | `#FFFFFF` only | **Never** black/dark text on orange fills |
| Accent text | `#C2361F` | Small orange text (under 24px) on white or `#F6F6F7`. 5.47:1 on white, 5.06:1 on the plate |
| Brushed steel | `#334155` / `#475569` | Secondary ink, modelled state |
| Constraint | `#1D4ED8` | Product UI semantic |
| Verified improved | `#25774F` | Product UI semantic |
| Fault / stop | `#D0312D` | Product UI semantic |
| Modelled | `#334155` | Product UI semantic |

**Contrast on orange (26 Dec 2026):** white on `#F75440` is 3.33:1. Allowed on primary buttons as a brand exception (labels 14px weight 600 or larger), and on full orange bands or the orange footer only when the text is 24px or larger (WCAG AA large text, 3:1). Never put small white text on `#F75440`. Small orange text on light surfaces uses `#C2361F`.

**Brand colour pairing (Vinayak, 26 Dec 2026):** generally do not put orange on top of black or obsidian. Use orange on white, white on orange (buttons, or bands with 24px+ text), or white on black/obsidian.

No amber/yellow UI accents. Do not print literal hex codes in public-facing copy.

CSS variables: `--brand-*` in `theme.css`; semantic extras `--brand-semantic-*`; Tailwind `--color-*` aliases in `globals.css`.

## Typography

| Role | Family | Weights | Use |
|------|--------|---------|-----|
| Display | **Hanken Grotesk** | 300, 400, 500 | Headlines and display **≥ 28px**; Light 300 at hero/monumental scale |
| Body & UI | **DM Sans** | 400, 500 | Body and product UI **≤ 20px** (continuity with 7 Dec workbench) |
| Instrument / plate | **Azeret Mono** | 400, 500, 600 | Telemetry, plate metadata; `tabular-nums` |

**Azeret Mono role:** product telemetry and data (readings, timestamps, units, ids, tabular figures). Optional on marketing pages, where chart labels, times and captions may use Hanken Grotesk or DM Sans in sentence case. Never for uppercase eyebrows.

**Discrete type steps:** body and UI 12, 14, 16, 18, 20px; display 24, 28, 32, 40, 48, 56, 64, 80px and larger monumental sizes chosen per page. Avoid near-identical fluid sizes such as 14.08, 15.2, 16.32 and 17.92px; keep a clear step between hierarchy levels.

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
| 16-band Beethoven (dark/light) | `docs/design/v2-handoff/svg/`, `public/brand/v2/` |
| Vernier datum ruler | `v2-03-vernier-datum-ruler.svg` |
| Signal-path world model | `v2-04-signal-path-world-model.svg` |
| Motion prototype | `docs/design/v2-handoff/motion-prototype.html` |
| Machine anatomy isometrics | `Stamped-Energy/stamped-external` `design/machine-anatomy/` |

On web, bump anatomy highlight stroke from ~0.6px to ~1.4px for legibility on white.

## Layout & spacing

Fixed-fluid hybrid grid: max-width 1440px, `.container-page` and `.section-y` rhythm in `app/globals.css` (4rem / 5.5rem / 7.5rem vertical padding).

**Spacing scale:** 4, 8, 12, 16, 24, 32, 48, 64, 96px, shared with the product repo. Keep gaps inside a group (heading to its paragraph, label to its value) about half the gap to the next group or less, and section gaps about twice the gap between groups. Use whitespace before borders.

**Fixed nav mark:** a collapsed or fixed nav mark needs a solid backing and a top safe zone (mark height plus 16px), or docks to a top corner on phones, so it never overlaps headlines, charts or tables. Backing is white with the orange mark on light sections, obsidian with a white mark on dark sections.

## Elevation

Tonal layering + 1px hairlines (`#E5E7EB`). No glassmorphism default. Primary button may use a soft coral-tinted shadow; do not generalize shadows to cards.

## Legacy v1 motion slots

Shipped homepage MotionSlots (A00–A12, B01) may still use **scene-mode** chapter fills (forest, wine, acid, lime, coral drench) documented in `DESIGN.md` §8 until editorial page rebuilds. Those fills are not new brand primaries for nav, forms, or footer.