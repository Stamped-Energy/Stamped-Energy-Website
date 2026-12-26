---
version: alpha
name: Stamped Frame (video / frame layer)
status: DRAFT. Modelled on HyperFrames' frame.md presets (e.g. skills/hyperframes/assets/frame-presets/coral/FRAME.md). Not yet validated by `npx hyperframes check`. brand.json is the source of numbers; this file is the agent-facing prose.
description: >
  Video companion to the Stamped investor-deck look. The unit is the frame (1920x1080), not the slide.
  Atoms are sacred: warm off-white canvas, ink text, brand coral as accent, near-black green title and
  closing bands, Space Grotesk headlines with tight tracking, Geist body, Geist Mono labels, hairline
  borders, tight radii (4 and 6). Composition is free. Numbers come from the script.
unit: the frame, 1920x1080 primary; 1080x1920 and 1080x1080 documented in brand.json
principle: atoms are sacred · composition is free · numbers come from the script

colors:
  canvas: "#FAFAF9"
  surface: "#FFFFFF"
  band: "#F1F1EF"
  border: "#E2E2DF"
  ink: "#191C1A"
  ink-2: "#4B4D4A"
  muted: "#6E706C"
  coral: "#F75440"
  coral-700: "#C2361F"
  coral-50: "#FFF3F0"
  green-band: "#000A07"
  on-dark-wordmark: "#F4F2EE"
  on-dark-mark: "#FF6A55"

typography:
  headline:   { fontFamily: "Space Grotesk", cqw: 4.58, weight: 500, lineHeight: 1.0, tracking: "-0.035em" }
  subline:    { fontFamily: "Geist", cqw: 1.67, weight: 400, lineHeight: 1.4 }
  stat:       { fontFamily: "Space Grotesk", cqw: 7.08, weight: 500, lineHeight: 0.9, tracking: "-0.05em" }
  card-title: { fontFamily: "Space Grotesk", cqw: 1.67, weight: 500, tracking: "-0.02em" }
  body:       { fontFamily: "Geist", cqw: 1.46, weight: 400, lineHeight: 1.4 }
  label:      { fontFamily: "Geist Mono", cqw: 1.25, weight: 400, tracking: "0.06em", upper: true }
  category:   { fontFamily: "Geist Mono", cqw: 1.25, weight: 400, tracking: "0.24em", upper: true }
  wordmark:   { fontFamily: "Space Grotesk", cqw: 10.42, weight: 600, tracking: "-0.045em" }

spacing:
  pad-x: "6.67cqw"      # 128px
  pad-top: "5cqw"       # 96px
  footer-baseline: "2.08cqw"   # 40px from bottom
  gap: "2.5cqw"

components:
  title-frame:
    ground: "{colors.green-band}"
    layout: "Centre: mark (168px) + wordmark (200px, 40px gap). Below: one-liner in 56px with the key word in coral. Bottom: category line in mono caps flanked by two short rules."
  content-frame:
    ground: "{colors.canvas}"
    layout: "Kicker (mono category tag in a 1px coral hairline box), headline, subline, then one dominant visual. Footer: mark 28px + 'Stamped' 24px left, page counter in mono coral-700 right."
  panel:
    backgroundColor: "{colors.surface}"
    border: "1px solid {colors.border}"
    borderTop: "4px solid {colors.coral}   # deck look; see brand.json shape.panel_top_border_conflict"
    rounded: "6px"
    shadow: "none"
  tinted-card:
    backgroundColor: "{colors.coral-50}"
    border: "1px solid coral at 40%"
    rounded: "6px"
    description: "Quality / Process style cards. Title in coral-700, body in ink."
  chain-row:
    layout: "Mono index in coral, display name, one plain line. 1px hairline under each row, row height 92px at 1080p."
  stat-pair:
    description: "Two bars, one muted (faint) and one coral. Numbers in the stat style. Source line underneath in label style."
  closing-frame:
    ground: "{colors.green-band}"
    layout: "Same as title-frame. Optional single call to action in subline style."
---

> **Superseded 26 Dec 2026.** This clapboard video brand pack is history only. It still holds retired copy, including "Turn plant data into action" and "upwards of 10% lower energy costs". Do not take copy, figures or type choices from it. Use `Stamped-Energy/stamped-external` `copy/STAMPED_COPY_GUIDE.md` and `lib/content/v2-home.ts` for current copy and figures, and `DESIGN.md` for the locked design system.

# Stamped Frame (video / frame layer)

## Overview

Stamped at frame scale is calm and editorial. A frame is mostly canvas. One headline, one support line,
one dominant visual. Coral is the only accent, and it marks what matters: an index, a rule, the key word, the
after-value. Title and closing frames drop to near-black green so the mark and coral read at full strength.

### Frame craft bar

- **Squint.** One element is 3 to 6 times the size of its neighbour: the headline or the stat.
- **Silence.** Content frames read 40 to 55 percent empty. If a frame is underfilled, make the dominant visual bigger, never add content.
- **Restraint.** One coral idea per frame. No gradients, glass, glow or neon. Flat, hairline, tonal.
- **Reference.** An annual-report spread in motion, not a SaaS landing page.

## Motion

Ease-out only: `cubic-bezier(0.22, 1, 0.36, 1)` (GSAP `expo.out`). No bounce, elastic or overshoot.
Scene scale, not UI scale: entrances 0.5 to 0.7 s, stagger 40 to 80 ms, scene transitions 0.35 to 0.5 s,
holds of 2.5 s or more, text cards 3 to 4 s. The 120 ms and 180 ms product tokens are for UI micro-interactions
inside product footage only. Animate transform and opacity, never layout properties.

## Copy

Use only the strings in `brand.json > copy`. H1 "Turn plant data into action". Category "AI for plant operations".
One-liner "Making industrial plants smarter". Client energy wording "upwards of 10% lower energy costs".
British spelling, no em dashes. Banned terms are listed in `brand.json > copy.banned` and enforced by copy-lint.

## Logo

The SVG is the mark only. The wordmark is live Space Grotesk 600 text. On green-band use the mark in `#FF6A55`
(`assets/logo/stamped-mark-on-dark.svg`), the wordmark in `#F4F2EE`. On canvas use `#F75440`.
