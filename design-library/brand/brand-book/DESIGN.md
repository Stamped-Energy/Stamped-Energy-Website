> **Superseded (26 Dec 2026).** This document describes the earlier Brand Book v1.1 system with Inter Tight and IBM Plex Mono. Do not build from it. The locked system is Hanken Grotesk, DM Sans and Azeret Mono: see [`DESIGN.md`](../../../DESIGN.md) and [`docs/design/brand-tokens.md`](../../../docs/design/brand-tokens.md).

# Stamped Brand & Design System (DESIGN.md)

Canonical brand, visual, and motion specification for **Stamped** (`stamped.work`, AI for plant operations).
Edition: Brand Book v1.1 (Pure white ground, IBM Plex Mono telemetry, editable Figma element boards)
Last updated: December 21, 2026

---

## 1. Brand Point of View

Stamped brings calibrated plant physics, calm industrial authority, and human-approved action to manufacturing operations.

- **What Stamped is:** Architectural documentary realism, museum-monograph negative space, hairline engineering precision, and honest operational proof.
- **What Stamped is not:** Generic SaaS gradients, dark-mode sci-fi neon HUDs, stock hard-hat photography, bouncy UI toys, or black-box AI hype.
- **Core rule of restraint:** Never paste a liked motif everywhere. Every visual device (photography, Signal Orange, Swiss Cadence Arcs, or the Isometric Digital Twin) must earn its place in the specific layout where it appears.

### Authoritative Copy & Voice Rules
- **H1:** `Turn plant data into action.`
- **Category line:** `AI for plant operations.`
- **Public line:** `Stamped finds what could run better in your plant, recommends improvements and tests them before the line changes.`
- **Proof lines:** `The AI proposes. Your plant's own physics decides.` and `Your team approves each change.`
- **Banned language:** Never say `ML` alone, `grey box`, or `AI models`. Never include client or prospect names, pricing, or fabricated ROI/savings claims. Never use em dashes (U+2014) anywhere in copy or UI.

---

## 2. Colour, Materiality & Surface Ratios

Light backgrounds are **pure white `#FFFFFF`**. The warm-stone beige grounds (`#FAFAF9`, `#F3F2EE`, `#F4F3F0`) are retired as of 21 Dec 2026. Surface balance: **about 50% Pure White**, **35% Obsidian**, **10% Stamped Signal Orange**, **5% Operational Semantics**.

### Core Brand Surfaces
| Token | Hex | Role | Ratio |
| :--- | :--- | :--- | :--- |
| `--surface-obsidian` | `#0B0E11` | Architectural depth, website hero, film frames, print monograph covers | 45% |
| `--surface-white` | `#FFFFFF` | Primary ground for brand pages, product UI canvas, editorial proof sections, decks | about 50% |
| `--surface-cool` | `#F6F6F7` / `#F8F9FA` | Subtle cool neutral, only where a card or panel needs separation from white | (part of white) |
| `--surface-card` | `#FFFFFF` | Cards and proof plates, separated from the ground by a `1px` hairline | (part of white) |
| `--brand-orange` | `#F75440` | Signal conviction: primary CTAs, Approve button, rare conviction bands, exhibition posters | 12% |
| `--ink-primary` | `#0B0E11` | Primary ink on light surfaces | - |
| `--ink-steel` | `#334155` | Brushed steel secondary ink and modelled state neutral | - |
| `--ink-muted` | `#64748B` | Muted captions and metadata on white | - |
| `--hairline` | `#E5E7EB` | 1px architectural borders and grid dividers on light surfaces | - |
| `--hairline-dark` | `rgba(255,255,255,0.12)` | 1px architectural dividers on Obsidian | - |

### Non-Negotiable Orange Contrast Rule
- **On `#F75440` (Stamped Signal Orange), ONLY pure white `#FFFFFF` typography and graphics are allowed.**
- **NEVER set black or dark ink on `#F75440`.**
- Button labels on `#F75440` must be `14px` weight `600` or larger. Full-bleed orange conviction bands use display type `24px` and above, at most once per page.
- Small inline proposed numbers under `18px` on light backgrounds use `--accent-text` `#C2361F` for AA legibility.

### 7 Dec Product UI Operational Semantics (5% Max)
Colour in the product workspace is strictly semantic. Normal running state is neutral ink and grey.
| Semantic State | Token | Hex | Meaning |
| :--- | :--- | :--- | :--- |
| Constraint / Bottleneck | `--state-constraint` | `#1D4ED8` | Cobalt blue: active line constraint or bottleneck |
| Verified Improved | `--state-improved` | `#25774F` | Forest green: proved outcome after plant verification |
| Fault / Hard Stop | `--state-fault` | `#D0312D` | Signal red: hard stop, fault, or safety refusal |
| Modelled / Simulated | `--state-modelled` | `#334155` | Brushed slate: simulated state (with `#F1F5F9` tint) |
| Proposed / Waiting | `--brand-orange` | `#F75440` | Proposed action or waiting on human approval |

- **Zero amber or yellow anywhere** in the product UI, digital twin, website, or graphics.

---

## 3. Typography & Display Font Finalists

### Display Weight Rule (Updated Dec 21, 2026)
- **Retired thin Light `300` on hero headlines.** Display and hero headlines use confident **Medium `500` / Semibold `600`** tight-tracked Swiss neo-grotesk (`-0.03em` to `-0.04em`, leading `0.98` to `1.06`) so Stamped reads as solid, muscular, and industrial.

### Display Font Review (Volume 01, Ch. 03). Fonts are not final; Vinayak has asked for independent judgement, and the current recommendation is below.
1. **01 / Quiet, Apple - `Inter Tight / Inter` (`500` / `600`, Paid target: `SF Pro`) - Recommended Lead:** Already proven on `PLANT PHYSICS FIRST.` and the ultra-clean Semibold `600` hero. Crisp Swiss tension with zero fragility.
2. **02 / Quiet, Linear - `Plus Jakarta Sans` (`500` / `600`, Paid target: `PP Neue Montreal`):** Warmer Linear/editorial calm with generous counters and confident display rhythm.
3. **03 / Geometric Industrial - `Outfit` (`500` / `600`, Paid target: `Aeonik`):** Crisp geometric industrial precision with clean circular bowls and hardware authority.
4. **04 / Product UI Baseline - `DM Sans` (`500` / `600`, Unified Single-Family):** Shared directly with the 7 Dec Industrial Workbench product UI.

### Core Pairing
| Family | Weights | Role | Optical Tracking & Rules |
| :--- | :--- | :--- | :--- |
| **Inter Tight** (Lead) | `500` Medium, `600` Semibold | Hero headlines, architectural display, editorial posters | Display `>= 48px`: `-0.03em` to `-0.04em` tracking, `0.98` to `1.06` leading |
| **DM Sans** | `400` Regular, `500` Medium, `600` Semibold | Body copy, editorial prose, and all Product UI interface text | Body `15px-18px`: `-0.01em` tracking, `1.45` to `1.55` leading |
| **IBM Plex Mono** (lead mono); `JetBrains Mono` as secondary comparison | `400` Regular, `500` Medium | Telemetry, timestamps, technical indices, section kickers, data tables | Always `font-variant-numeric: tabular-nums`; uppercase labels `11px`, `+0.08em` to `+0.12em` tracking |

---

## 4. Photography & Physical Art Direction

- **Subject matter:** Real industrial architecture, clerestory plant halls, precision machined steel, daylight concrete press floors.
- **Lighting & grade:** Cool-neutral industrial colour grade with deep natural shadow pockets designed to hold clean typography without heavy artificial dark boxes.
- **Framing:** Wide architectural horizons and tactile macro details. Never use stock hard-hat portraits, glowing blue circuit overlays, or generic robot arms.
- **Canonical bespoke assets:**
  - `/workspace/design/stamped/brand-moodboard/art-direction/hero-plant-hall.png`
  - `/workspace/design/stamped/brand-moodboard/art-direction/macro-machined-steel.png`
  - `/workspace/design/stamped/brand-moodboard/art-direction/floor-warm-stone-light.png`

---

## 5. Graphic Motifs & Strict Restraint Rules

### A. Swiss Cadence Arcs (Josef Muller-Brockmann 1955 Beethoven Lineage)
Concentric segmented circular arcs with progressive radial stroke widths and crisp butt linecaps.
- **Where it belongs:** Rare, high-impact brand moments: an exhibition or summit poster, a single keynote title cover, or the 24fps film ident / chapter bumper.
- **Where it is FORBIDDEN:** Never on the website hero. Never behind Product UI cards, proof panels, or dashboards. Never pasted across deck slides, brochures, or social templates.
- **Layout rule:** When used on Stamped Orange (`#F75440`), arcs and text must both be pure white (`#FFFFFF`) and separated cleanly in composition with zero text-over-arc collisions.

### B. Isometric Digital Twin (30-Degree Clay Standard)
Clay-grey machines in true 30-degree isometric projection on a pure white `#FFFFFF` floor, dashed process zones, thin flow arrows, colour strictly for 7 Dec semantic state.
- **Where it belongs:** Inside the Product UI (`Plant Twin`) and technical walkthroughs where showing a full multi-section plant line or bottleneck propagation genuinely explains the mechanism.
- **Where it is FORBIDDEN:** Never as default website hero wallpaper, never as decorative filler on posters, brochures, or unrelated marketing cards.

---

## 6. Website Architecture & Ultra-Clean Hero (`stamped.work`)

### Hero Rules (Museum-Grade Minimalism)
- Full-bleed architectural plant photography (`hero-plant-hall.png`).
- Whisper-quiet top navigation: Stamped mark + wordmark on the left, 3 quiet links on the right.
- **ONE** confident **Semibold `600`** tight-tracked headline (`Turn plant data into action.`).
- **ONE** crisp white-on-orange primary CTA (`Request walkthrough`).
- **Zero** eyebrow kickers, **zero** subhead paragraphs, **zero** secondary hero buttons, **zero** decorative arcs, **zero** floating telemetry pills.

### Full-Page Multi-Section Cadence
1. **Hero (Obsidian + Full-Bleed Photo):** Immediate physical gravity, one point, massive negative space.
2. **Editorial Thesis + Single Operational Proof (Pure White `#FFFFFF`):** Spacious thesis statement paired with one calm, legible Commit approval card.
3. **World-Model Architecture (Obsidian `#0B0E11`):** Clean 1px hairline flow explaining how Stamped models plant physics and tests changes before the line moves.
4. **Daylight Plant Floor Proof Spread (Pure White + `floor-warm-stone-light.png`):** `The AI proposes. Your plant's own physics decides.`
5. **Conviction CTA Band (Full-bleed `#F75440` + `#FFFFFF` type):** At most once per page; button inside is solid `#FFFFFF` with `#0B0E11` ink.
6. **Footer (Obsidian `#0B0E11`):** Quiet Swiss column grid.

---

## 7. Product UI Bridge

Moving from `stamped.work` into the Stamped Industrial Workbench must feel like stepping from the lobby into the control room of the same building.
- **Shared DNA:** `#FFFFFF` pure white ground, `#FFFFFF` cards, `1px solid #E4E4E2` hairlines, `3px` corner radius, `DM Sans` UI typography, `IBM Plex Mono` / `IBM Plex Mono` with `tabular-nums`, `#F75440` white-on-orange primary Approve CTA, and the exact 7 Dec semantic state tokens.
- **Workspace rule:** Product UI stays light (`#FFFFFF`). Never introduce heavy dark-mode slabs inside operational screens.

---

## 8. Video, Motion & Film Grammar

- **Scroll physics:** Smooth architectural inertia (Lenis `lerp: 0.08`).
- **Type reveals:** Baseline mask reveals using crisp mechanical deceleration `cubic-bezier(0.16, 1, 0.3, 1)` (420ms to 640ms).
- **Film pacing:** 24fps mechanical, audio-locked hard cuts. Quiet plant ambient soundscape over industrial cinematography.
- **UI-in-motion:** Calm `#FFFFFF` proof cards floating cleanly over darkened live-action floor footage with zero decorative arcs and zero glowing neon frames.
- **Lower thirds:** Whisper-thin `1px` hairline rule with mono index + clean `DM Sans` caption.

### Signature Motion: Cadence Arc Spin-Up & Phase-Lock
Reserved strictly for **launch film intros, chapter bumpers, and end-slate idents** (never spinning behind web sections or product UI).
- **0.0s Dispersed:** Segmented concentric arcs sit offset at staggered angular positions across the frame.
- **0.4s Staggered Angular Spin-Up:** Inner rings accelerate faster (`+180 deg/s`), outer heavy rings lag with industrial inertia (`+72 deg/s`).
- **0.9s Mechanical Deceleration:** Rings brake along `cubic-bezier(0.16, 1, 0.3, 1)` with zero overshoot and zero spring bounce.
- **1.3s Calibrated Phase-Lock:** All 6 harmonic bands snap cleanly into Swiss grid alignment as the Stamped wordmark or chapter title locks in.

### Banned Motion
- Bouncy SaaS springs, elastic overshoots, glowing holographic HUDs, particle trails, or frantic kinetic zooms.

---

## 9. Print, Decks & Social Applications

- **Posters:** Default to pure architectural photography + quiet Swiss typography. Reserve Signal Orange + White Cadence Arcs for rare exhibition or summit editions.
- **Executive & Investor Decks:** Calm `#FFFFFF` pure white ground, crisp `1px` hairlines, sharp typographic hierarchy, mono `tabular-nums` metrics. Zero decorative arcs.
- **Technical Monographs & Brochures:** Matte Obsidian `#0B0E11` covers with tightly framed steel or architecture plates and disciplined Semibold `Inter Tight` titles.
- **LinkedIn & Social Cards:** Clean `#FFFFFF` or `#0B0E11` architectural layouts with one crisp focal point and at most one small white-on-orange accent pill.

---

## 10. Anti-Patterns (Strict Lint Checklist)

- [ ] Thin Light `300` weight used on hero headlines
- [ ] Black or dark text placed on `#F75440` Signal Orange
- [ ] Concentric Cadence Arcs placed on web heroes, UI cards, decks, or repeated across layouts
- [ ] Isometric Digital Twin used as generic wallpaper where whole-line context is not needed
- [ ] Cluttered hero containing eyebrow + headline + paragraph + multiple buttons
- [ ] Any amber or yellow colour in product UI or brand visuals
- [ ] Any em dash (U+2014) in copy
- [ ] Generic SaaS gradients, glowing glassmorphism, or bouncy spring animations
- [ ] Banned copy terms (`ML` alone, `grey box`, `AI models`, invented ROI numbers, client names)

---

## 5C. Agency-Craft Visual Devices (Added 21 Dec 2026)

Pulled from the moodboard research (Ethiack / Burocratik, Obys, Teenage Engineering, Polestar, Braun). Each device is used one at a time, only where it earns its place.

1. **Calibrated `1px` hairline grids, `+` registration crosshairs and coordinate index stamps** (`01 / 04`). Gives white and obsidian layouts a precision-instrument structure with no clutter.
2. **Isolated physical hardware macro crops** on pure `#FFFFFF` or obsidian `#0B0E11`. Machined steel, valves and tooling detail isolated on a clean ground.
3. **Split-scale editorial numerals and compact uppercase spec strips.** A large tight-tracked index or reading paired with small uppercase mono spec rows.
4. **Braun-style recessed `6px` status dots and `1px` operational pills**, zero glow, in the 7 Dec operational colours. Bridges marketing layouts and the product UI.

Plus the existing **Swiss Cadence Arcs** and **Stamped wordmark / stamp mark lockups**, shown together as a reusable kit in board `04-agency-visual-devices`.

## 5B rework. Choosing the visual

Chapter 05 Part B is reworked as a four-column visual decision matrix plus a "where the isometric digital twin belongs" section:
- **Full-bleed photography:** when the page needs place and scale. Avoid staged actors and neon overlays.
- **Hardware macro crop:** one physical object carries the point. Avoid busy backgrounds.
- **Isometric digital twin:** only when the whole plant line is the point (Plant Twin workspace, technical walkthroughs), on pure `#FFFFFF`, clay-grey 30 degree isometric, dashed process zones, thin flow arrows, colour only for state. Avoid hero wallpaper, posters, social filler, decoration behind copy.
- **Swiss cadence arcs:** a rare brand moment (exhibition poster, keynote cover, film ident). Avoid the website hero, product UI proof cards, repeated deck slides.

## 11. Editable Figma Element Boards

Native vector boards live in `/workspace/design/stamped/figma-elements/`. Each imports into Figma as separate, individually editable frames, vectors and text layers (named groups, inline attributes, live text, no embedded rasters).
- Page 02 Style Tiles and Foundations: `01-brand-cover-and-pov`, `02-colour-system-swatches`, `03-typography-and-mono-system`, `04-agency-visual-devices`, `05-visual-restraint-and-twin-rules`, `06-minimal-hero-and-motion`, `07-applications-kit`.
- Page 03 Components and Visuals: `ui-01-primitives-and-states`, `ui-02-telemetry-and-kpi-cards`, `ui-03-ai-proposal-approval-card`, `ui-04-workbench-screen-frame`. Product UI components are drafts; the UI is still evolving.

## Anti-pattern additions
- [ ] Any beige or warm-stone ground (`#FAFAF9`, `#F3F2EE`)
- [ ] `Spline Sans Mono` used anywhere
