> **First handoff, 22 Dec 2026.** Colours and typefaces still hold. The look has moved on: follow [`../QUALITY_BAR.md`](../QUALITY_BAR.md) and [`../../DESIGN.md`](../../DESIGN.md) where they differ. Updated 26 Dec 2026: weight 300 is retired, Hanken Grotesk starts at 24px, and Vernier rulers, the Beethoven motif and signal-path routing are retired from page design.

# Stamped Website Editorial Design System (Handoff — 22 Dec 2026)

**Status:** Locked by Vinayak Raizada (22 Dec 2026) for the new `Stamped-Energy/Stamped-Energy-Website` (`stamped.work`) redesign.
**Workflow decision:** Update the design system and references inside `Stamped-Energy/Stamped-Energy-Website` FIRST, build and finalize the entire new website there, and only back-port finalized design docs into `Stamped-Energy/stamped-external` afterward.

---

## 1. Locked Typography Stack (Google Fonts + Figma Native)
- **Display (24px and up):** `Hanken Grotesk`, Regular `400`, Medium `500`. Weight `300` is retired. Tight tracking (`-0.03em` to `-0.038em`), tight leading (`1.05` to `1.15`).
- **Body & Product UI (20px and under):** `DM Sans`: Regular `400`, Medium `500`. Keeps 100% visual continuity with the 7 Dec Stamped Industrial Workbench product UI. Keep a strict scale boundary (`Hanken Grotesk` >= 24px, `DM Sans` <= 20px).
- **Instrument Data, Telemetry & Plate Metadata:** `Azeret Mono` — Regular `400`, Medium `500`, SemiBold `600`, `font-variant-numeric: tabular-nums`. Chosen for authentic CNC / industrial hardware readout character.
- **Explicitly Banned / Dropped:** `Spline Sans Mono`, `IBM Plex Mono`, `Instrument Serif`, `Space Grotesk`, `Geist`.

---

## 2. Locked Colour Palette & Strict Contrast Rules
- **Pure White (Primary light ground):** `#FFFFFF` (ZERO beige/cream `#FAFAF9`, `#F3F2EE`, `#F4F1EA` anywhere).
- **Cool Surface (Subtle inset / plate ground):** `#F6F6F7`
- **Hairline Border:** `#E5E7EB`
- **Obsidian (Dark chapters, hero ground, footer):** `#0B0E11`
- **Stamped Signal Orange (Single brand accent & primary CTA):** `#F75440`
  - **Hard contrast rule:** On `#F75440` orange fills, white text only: primary buttons >= 14px weight 600 (brand exception), full orange bands/footer >= 24px (3.33:1 WCAG large text). No small white text on orange, and no dark/obsidian text or buttons on orange.
  - **Small orange text:** orange text under 24px on light surfaces uses `--accent-text: #C2361F` (5.47:1 on `#FFFFFF`, 5.06:1 on `#F6F6F7`). Pending runtime wire-up in `styles/theme.css`.
  - **Brand pairing rule:** **DO NOT put `#F75440` orange on top of `#0B0E11` black/obsidian.** Even though `#F75440` on `#0B0E11` passes WCAG at 5.80:1, it is disallowed by Stamped's brand pairing rule. Use orange on white, white on orange (buttons >= 14px weight 600, or bands >= 24px), or white on black.
- **Brushed Steel / Secondary ink:** `#334155` / `#475569`
- **7 Dec Product UI Semantic Colours (verification/UI panels only, ZERO amber/yellow, ZERO literal hex codes printed in public UI):**
  - Constraint: `#1D4ED8` (Cobalt)
  - Verified improved: `#25774F` (Green)
  - Fault / Stop: `#D0312D` (Red)
  - Modelled: `#334155` (Slate)

---

## 3. Four-Element Visual Vocabulary & Restraint Rules
Every visual device has one clear job. Do NOT repeat motifs across every section:

1. **Full-Bleed Ambient Plant Video Hero (Hero only):**
   - Full-bleed dark-graded looping industrial plant footage (molten steel / press hall / real plant floor), directional bottom-left dark scrim for >= 9:1 contrast, floating translucent dark top nav, monumental `500` `Hanken Grotesk` headline overlaid cleanly on top, concise 2-line subline.
   - **Zero circular arcs in the hero.**
2. **Vernier & Calibration Scales (retired from page design, reference only):**
   - 12-column datum ruler (`svg/v2-03-vernier-datum-ruler.svg`), fine 1px hairline grids, L-bracket corner registration marks, and subtle stepped ticks.
3. **Signal-Path Plant Routing (retired from page design, reference only):**
   - Orthogonal + 45-degree precision traces with square `#F75440` node markers (`svg/v2-04-signal-path-world-model.svg`), built specifically for scroll-triggered SVG `stroke-dashoffset` draw animation.
4. **30° Isometric Equipment Monograph Plates (`anatomy` standard):**
   - Pure-vector light SVGs from `Stamped-Energy/stamped-external` (`design/machine-anatomy/`, PR #325 — 12 Twin Line A machines, PR #326 — 6 plant-wide machines: `rotary-kiln`, `steam-boiler`, `heat-exchanger`, `injection-moulding`, `cooling-tower`, `control-cabinet`).
   - Note: bump `#f75440` highlight stroke weight visually on web display (from `0.6px` to ~`1.4px`) for crisp legibility on `#FFFFFF`.
5. **Restored 16-Band Beethoven Harmonic System (retired from page design, reference only):**
   - Faithful Josef Muller-Brockmann (1955) density: 16 nested concentric bands (`1.1px` hairlines to `52px` chords), flat radial butt caps, shared angular steps (`58° · 90° · 128° · 162°`), single `#F75440` focal chord (`svg/v2-01-beethoven-16band-dark.svg`, `svg/v2-02-beethoven-16band-light.svg`).
   - Retired from page design on 24 Dec 2026 (see `DESIGN.md`). Do not add it to new pages.

---

## 4. Forgis-Inspired Motion & Animation System
Full live DOM/CSS/GSAP audit of `https://www.forgis.com` is included in `./FORGIS_MOTION_STUDY.md`, and a working interactive reference prototype is at `./motion-prototype.html` (superseded).
- **Primary easing:** `--ease-expo-out: cubic-bezier(0.19, 1, 0.22, 1)` (instant takeoff, zero bounce, calm mechanical settle).
- **Wipe / band easing:** `--ease-quart-inout: cubic-bezier(0.77, 0, 0.175, 1)`.
- **Hero video scroll parallax:** `translate3d(0, scrollY * 0.35, 0)` inside overflow-clipped hero container.
- **Masked headline reveal:** Line-by-line `translateY(108%) -> 0` inside `overflow: hidden` masks (`0.95s`, `0.09s` stagger, `--ease-expo-out`).
- **Scroll-triggered SVG draws:** `stroke-dashoffset` draw on Signal-Path topology lines (`1.1s`, retired from page design) and monograph plate callouts (`0.55s`).
- **Rare Beethoven settle (retired from page design):** Single `18deg -> 0deg` angular settle on viewport entry / scroll scrub (`1.4s`, `--ease-expo-out`).
- **Respect `prefers-reduced-motion: reduce`.**
- **Reject from Forgis:** yellow/orange glow gradients, floating spinning asterisk badge, fake live footer telemetry ticker, rounded grey pill cards.

---

## 5. Copy & Positioning Grounding
- Retire `"Turn plant data into action."` (marked previous on 14 Oct 2026 in `stamped-external/copy/POSITIONING_PREFERENCES.md`).
- Coordinate final page copy with `Stamped Positioning & Marketing` (21 Dec Machyniq + Forgis positioning blend + `stamped-external/copy/STAMPED_COPY_GUIDE.md` & `STAMPED.md`). The 21 Dec Machyniq + Forgis blend is history, not a copy source; take current copy from `lib/content/v2-home.ts` and `stamped-external/copy/STAMPED_COPY_GUIDE.md`.
- Standing copy rules: no em dashes, no `"ML"` alone, no `"grey box"`, no `"AI models"`, `"scrap"` (not `"rejections"`), `"the whole plant"` (not `"the whole line"`), no client names or unapproved ROI claims without Vinayak's sign-off.
- Hero direction currently mocked: *"Find and test better ways to run your plant"* + *"AI for plant operations. Stamped recommends improvements and tests them on your plant's physics before the line changes."* (Runner-up: *"Every change tested before your plant runs it"*). **Superseded subline:** the mocked subline above is retired. The live hero is *"Find and test better ways to run your plant."* and the locked main public line is *"Stamped finds what could run better in your plant, recommends improvements and tests them before the line changes."*

---

## 6. Reference Files & Figma Source of Truth
- **Figma Brand File (Page 2 — `02 Style Tiles & Foundations`, v2 section at `Y=14200`):**
  `https://www.figma.com/design/aJM33Oss85AWqtaUQ27hvB/01-Stamped-Brand---Foundations?node-id=12-3`
- **This Handoff Folder (shared box):** `/workspace/design/stamped/website-handoff-2026-12-22/`
  - `STAMPED_WEBSITE_DESIGN_SYSTEM.md` (this spec)
  - `FORGIS_MOTION_STUDY.md` (live Forgis layout & animation audit)
  - `motion-prototype.html` (superseded)
  - `svg/` (`v2-01-beethoven-16band-dark.svg`, `v2-02-beethoven-16band-light.svg`, `v2-03-vernier-datum-ruler.svg`, `v2-04-signal-path-world-model.svg`)
  - `previews/` (6 high-res PNG reference boards & spreads)
- **PR #325 & #326 Machine Anatomy SVGs:** `Stamped-Energy/stamped-external` (`origin/main`, `design/machine-anatomy/`) and local box copies at `/workspace/design/stamped/pr-325/` and `/workspace/design/stamped/pr-326/`.
