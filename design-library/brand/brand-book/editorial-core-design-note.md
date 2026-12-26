> **Superseded (26 Dec 2026).** This document describes the earlier Brand Book v1.1 system with Inter Tight and IBM Plex Mono. Do not build from it. The locked system is Hanken Grotesk, DM Sans and Azeret Mono: see [`DESIGN.md`](../../../DESIGN.md) and [`docs/design/brand-tokens.md`](../../../docs/design/brand-tokens.md).

# Stamped Core Agency-Editorial Design Note

Date: 21 Dec 2026
Owner: Design (for Vinayak Raizada)
Scope: Core editorial design system, asset hierarchy, visual craft, and Figma cleanup for `stamped.work`, investor/sales decks, product bridge, and launch film.
Sources read: `design/figma-elements/ASSET-KIT-BRIEF.md`, `design/brand-directions-v3/BRIEF.md`, Boards 01 to 11, UI Boards 01 to 04, and prior Stamped Brand Book v1.1 decisions.

---

## 1. Problem, User, and Goal

- **Who is affected:** Plant CEOs, plant heads, and operations leaders evaluating Stamped on `stamped.work`, in pitch decks, and in launch films, plus Stamped's own design and web bots building from Figma and `stamped-external/design/` [fact: Vinayak's positioning notes and ASSET-KIT-BRIEF.md].
- **Problem:** Stamped's v1.1 foundations (Boards 01 to 07) are clean and disciplined, and PR #323 (Boards 08 to 11) added strong single-weight CAD drawings and editorial web sections [fact: visual audit of Boards 01 to 11]. However, without a clear agency-level editorial grammar that governs *how* photography, CAD drawings, typography, negative space, and live UI proofs alternate across a full page, the system risks collapsing into either a sterile B2B documentation template or an over-decorated "tech agency" gimmick [judgement].
- **Goal (what must be true when this ships):** Every Stamped surface looks unmistakably designed by a top European/Swiss design studio (Burocratik/Ethiack, Obys, Pentagram, Studio Dumbar, Polestar, Teenage Engineering, Forgis) while remaining grounded in real factory physics. A plant CEO should feel immediate industrial authority in 3 seconds, not "another AI SaaS startup" [judgement].
- **How we will notice:** Every homepage band lands one solid point per viewport with 40% to 55% open negative space, zero generic SaaS card grids, zero repeated decorative motifs, and zero visual discrepancies between Figma frames and repo SVGs [judgement].

---

## 2. Constraints (Fixed vs Open)

- **Fixed colours:** Pure white `#FFFFFF` primary ground (zero beige or warm stone), Obsidian `#0B0E11` depth chapters, Stamped Signal Orange `#F75440` rare conviction accent (always pure white `#FFFFFF` type/marks on orange, never dark ink), Brushed Slate `#334155`, Muted `#64748B`, Hairline `#E5E7EB`, Obsidian Hairline `#262B31`. Product UI semantics locked to 7 Dec system: Cobalt Constraint `#1D4ED8`, Verified `#25774F`, Fault `#D0312D`, Modelled `#334155`, zero amber or yellow [fact: Brand Book v1.1, Vinayak feedback 21 Dec 2026].
- **Fixed copy anchors:** H1 `Turn plant data into action.`, category `AI for plant operations.`, trust line `The AI proposes. Your plant's own physics decides. Your team approves each change.`, primary CTA `Request walkthrough`. Never say `ML` alone, `grey box`, `AI models`, `autonomous`, `closed loop`, or `Stamped Energy`. Zero em dashes [fact: ASSET-KIT-BRIEF.md].
- **Fixed visual restraint:** Swiss Cadence Arcs are reserved for rare brand moments (exhibition poster, keynote cover, 1.3s film ident). Isometric 2.5D digital twin is reserved for the Plant Twin workspace and whole-line topology walkthroughs, never hero wallpaper [fact: Vinayak feedback 20 to 21 Dec 2026].
- **Open for final lock:** Display/body/mono typography currently uses `Inter Tight` (500/600) + `DM Sans` (400/500) + `IBM Plex Mono` (400/500), with `JetBrains Mono` as alternate and `Suisse Int'l` / `Neue Haas Grotesk` as future paid display upgrade. `Spline Sans Mono` is permanently retired [fact: Vinayak feedback 21 Dec 2026].

---

## 3. Core Asset Stack (What Assets Stamped Actually Needs and Uses)

To achieve a genuine modern agency-crafted editorial feel without relying on SaaS gradients or generic 3D blobs, Stamped's visual system rests on a strict 7-tier asset hierarchy [judgement]:

1. **Bespoke medium-format documentary plant photography (Tier 1, Hero and Chapter Openers):** Real clerestory plant halls, daylight concrete, machined furnace doors, rolling stands, and natural shadow pockets. Zero stock hard-hat portraits, zero neon lighting, zero staged actors. Used full-bleed on Obsidian hero and dark chapter transitions (Forgis / Polestar register).
2. **Isolated macro hardware and material studies (Tier 2, Editorial Proof and Cards):** Crisp studio crops of machined steel shafts, hydraulic valves, refractory brick, quenched gears, and brushed turbine blades isolated on pure `#FFFFFF` or `#0B0E11` (Teenage Engineering / Polestar register). Anchors the brand in physical matter.
3. **Single-weight CAD technical elevation drawings + Signal Orange revision clouds (Tier 3, Explanation and Architecture):** Board 08 equipment elevations (1.25px object lines, 1px dashed hidden lines, 0.75px dash-dot centrelines, ISA instrument balloons, mm dimension lines) paired with 2px `#F75440` revision clouds strictly for *proposed changes* (Board 09). Explains plant mechanics better than any stock illustration.
4. **Calibrated hairline grids and `+` registration marks (Tier 4, Structural Scaffolding):** 1px structural rules, `+` fiducial crosshairs at grid intersections, and uppercase mono coordinate stamps (`01 / 09`, `LINE 02`, `SHIFT B`) on pure white and obsidian grounds (Burocratik / Braun register). Replaces heavy boxed card grids.
5. **Split-scale editorial numerals and spec strips (Tier 5, Pacing and Drama):** Monumental tight-tracked `Inter Tight 600` section indices (`01`, `03`) or physical readings (`100 MIN`, `67.0 C`) paired with compact uppercase `IBM Plex Mono` spec strips (Obys / Swiss exhibition register). Creates agency-grade scale tension using pure typography.
6. **Live UI approval cards and Braun recessed status indicators (Tier 6, Product Bridge):** Real `ui-03` proposal cards (`CHG-114 / FURNACE F1`, signed safety window, `Approve` / `Decline`) and 6px recessed operational dots with zero glow. Bridges marketing directly into the real product.
7. **Swiss Cadence Arcs (Tier 7, Rare Signature Motif):** Strictly limited to the 1.3s spin-up/phase-lock film ident, exhibition poster, and keynote cover. Never behind body text, never repeated across website sections.

**Immediate visual asset sourcing priorities (to grab next) [judgement]:**
- 6 to 8 high-resolution architectural industrial plant hall photographs (daylight clerestory steel mills, heat-treatment bays, forging halls, clean modern cement/chemical facilities with strong geometric perspective and dark shadow zones for white type).
- 6 to 8 isolated macro industrial hardware photographs (machined steel cylinders, precision gauges/valves, brushed aluminium heat sinks, raw cast-iron/steel textures on neutral light or dark backgrounds).
- 3 to 4 editorial architectural reference crops (minimalist concrete/steel galleries, Swiss industrial typography in physical space) for poster and deck backgrounds.

---

## 4. Three Real Editorial System Shapes (Alternatives)

### Option A: Architectural Monograph (Safe, Gallery-Paced)
- **Shape:** Pure `#FFFFFF` dominates 80% of the page. Wide 12-column Swiss grid with 50%+ open white space. Full-bleed dark plant photography appears only in the Hero (S01) and Footer (S09). Middle sections alternate quietly between hairline-divided editorial prose, Board 08 black-ink CAD elevations on white, and clean product approval cards.
- **Pros:** Effortlessly calm, timeless, easiest for plant CEOs to read, zero risk of looking gimmicky or "try-hard agency", fastest to engineer and maintain on mobile.
- **Cons:** Can feel slightly austere or academic if photography is weak; lower emotional contrast between sections than Ethiack or Forgis.
- **What it rules out:** High-drama dark/light chapter flips and bold kinetic scroll choreography.

### Option B: Kinetic Engineering Ledger (Recommended, Balanced High-Craft Agency)
- **Shape:** Alternates pure `#FFFFFF` explanation chapters with full-bleed Obsidian `#0B0E11` proof/architecture chapters (60% white / 35% obsidian / 5% Signal Orange conviction band, matching Board 10's cadence). Uses crisp 1px hairline grids + `+` crosshairs, oversized `Inter Tight 600` display statements paired with whisper-scale `IBM Plex Mono` telemetry in corners, interactive Board 08 CAD line drawings (with orange hotspots and anchored approval cards that reveal on scroll), and Forgis-style macro-to-micro camera zoom (whole plant plan -> line elevation -> furnace F-101 redline detail).
- **Pros:** Hits the exact modern agency craft standard (Ethiack/Burocratik + Forgis + Polestar) while staying 100% faithful to Stamped's engineering DNA. Every visual device earns its place by explaining how Stamped works. Works seamlessly across website, launch film, and executive decks.
- **Cons:** Demands strict discipline on scroll pacing and responsive mobile adaptation of CAD drawings; requires genuinely strong documentary photography for the dark hero and photo CTA cards.
- **What it rules out:** Generic boxed SaaS card grids, decorative illustrations, and cluttered multi-CTA heroes.

### Option C (Bold): Industrial Broadsheet / Technical Exhibition
- **Shape:** Asymmetric Swiss exhibition poster grid (Studio Dumbar / Obys register). Monumental split-scale numerals and physical plant readings (180px to 240px `Inter Tight 600`) act as hero visual architecture on stark white and obsidian grounds, punctuated by sharp full-bleed Signal Orange `#F75440` architectural blocks, stark black-and-white macro steel photography, and bold kinetic cadence-arc transitions between chapters.
- **Pros:** Maximum memorability and design-award differentiation; looks like a cultural/hardware icon rather than a B2B software vendor.
- **Cons:** High risk of feeling too avant-garde or "design portfolio" for pragmatic Indian/global plant CEOs who want operational reliability; Signal Orange full-bleed blocks can fatigue readers if overused; hardest to translate cleanly into day-to-day product UI and sales decks.
- **What it rules out:** Quiet, understated utility; violates the strict restraint rule if cadence arcs appear between web sections.

---

## 5. Chosen Option and Tradeoff

- **Chosen option:** **Option B (Kinetic Engineering Ledger)**, using Option A's generous 50% negative space on white explanation bands and borrowing Option C's split-scale numerals selectively for chapter indices and single-reading proof blocks [judgement].
- **Accepted tradeoff:** We accept slightly higher front-end and art-direction craft effort (curating real documentary photography + animating clean SVG CAD elevation reveals on scroll) in exchange for a site that looks unmistakably agency-crafted and cannot be confused with any generic AI SaaS template [judgement].
- **What would make us change our mind:** If real documentary plant photography cannot be sourced or shot in time for launch, fall back to **Option A** (white-dominant CAD elevations + typographic monograph) rather than shipping weak stock photos on dark bands.

---

## 6. Premise Check

- **Honest pushback on "grabbing more visual assets" and agency polish [judgement]:** More assets do not automatically make a brand look agency-crafted. What makes Burocratik, Obys, and Forgis feel expensive is **editing down to 1 strong visual per viewport** and enforcing ruthless consistency in line weights, grid margins, type scale, and photo lighting. Grabbing 40 mismatched stock photos will dilute Stamped immediately. We should source a tight, cohesive set of 12 to 16 high-craft architectural plant and macro hardware photographs that share one lighting language (natural directional light, cool steel/concrete palette, high contrast, zero staged people), and pair them with our already-strong Board 08 CAD drawings.

---

## 7. Five Concrete Failure Modes (and How to Prevent Each)

1. **Weak stock photography breaks the dark hero and CTA cards:** Putting generic smiling hard-hat stock photos into Board 10's Obsidian hero or Board 11's Photo CTA cards immediately turns an agency site into a cheap template [judgement]. *Prevention:* Require real architectural/industrial photography with natural shadow pockets; reject any image with posed people or artificial colour grading.
2. **CAD drawings become unreadable spaghetti on mobile (375px):** Full-width multi-machine elevations (Board 09 Diagram 01, Board 10 S04) shrink to hairline fuzz on phones [estimate]. *Prevention:* On mobile, crop CAD walkthroughs to one focused machine frame (e.g., Furnace F-101 redline) with horizontal pan or stepped cards instead of shrinking the whole 6-machine line.
3. **Orange contrast or overuse erodes Signal Orange's conviction power:** Using `#F75440` for decorative icons, multiple buttons per viewport, or small body text on white fails accessibility (3.3:1 on white) and cheapens the colour [fact: Board 11 C11 contrast note]. *Prevention:* Enforce Board 02 and C11 rules strictly: pure white `#FFFFFF` on `#F75440` for primary CTAs (14px 600+ only), `#C2361F` for small mono kickers on white, and at most one full-bleed orange conviction band per page.
4. **Figma-to-code drift from uncleaned legacy frames:** Leaving old flattened PNGs, v3 rejected direction boards, or buggy SVG versions alongside Boards 01 to 11 causes designers and web bots to copy wrong tokens or old spacing [fact: current Figma discrepancies flagged by Vinayak on 21 Dec 2026]. *Prevention:* Execute the Figma Cleanup Plan below immediately so Page 2 and Page 3 have one single clean source of truth.
5. **Agency motion slows down or distracts a busy plant CEO:** Over-engineered scroll hijacking or bouncy physics makes the site feel like a toy and frustrates executive buyers [judgement]. *Prevention:* Keep all motion strictly mechanical (0.3s to 1.3s ease-out, zero bounce, zero scroll hijacking) and ensure every section is immediately legible even with reduced motion enabled.

---

## 8. Figma Cleanup Plan (Page 2 and Page 3)

Target Figma file: `01-Stamped-Brand---Foundations` (`aJM33Oss85AWqtaUQ27hvB`)

### Page 2: `02 Style Tiles & Foundations` (`node-id=12-3`)
- **Replace (re-import fixed SVGs from `/workspace/design/stamped/figma-elements/`):**
  - `01-brand-cover-and-pov.svg` (fixed cover subtitle clearance + preserved mono double spaces)
  - `02-colour-system-swatches.svg` (fixed clipped swatch descriptions + orange DO/DON'T leading)
  - `03-typography-and-mono-system.svg` (fixed 58px specimen leading on both Inter Tight & DM Sans)
  - `04-agency-visual-devices.svg` (centered Swiss Cadence Arcs cleanly inside all 3 tiles)
  - `05-visual-restraint-and-twin-rules.svg` (fixed isometric twin overflow in Matrix Card 03 and Part B Panel 1; fixed mini hero photo-tag overlap in Part B Panel 2)
  - `06-minimal-hero-and-motion.svg` (fixed overlapping 64px hero headline text flagged in PR #323)
  - `07-applications-kit.svg` (fixed header kicker overlap, LinkedIn card leading, Monograph cover footer collision, Exhibition poster leading, and System Notes collision)
- **Add as Row 5 (Asset Kit from PR #323, audited & upgraded):**
  - `08-technical-drawing-library.svg` (upgraded authentic CAD elevations for K-101 Rotary Kiln and CV-101 Belt Conveyor; all 12 machines + drawing furniture + obsidian strip)
  - `09-diagrams-and-line-walkthrough.svg` (whole-line redline diagram, 6-step pipeline, world-model hub, plant-to-machine zoom)
  - `10-homepage-section-system.svg` (fixed hero leading + fixed giant footer wordmark/telemetry collision)
  - `11-editorial-web-components.svg` (upgraded C04 Hotspot Marker with real F-101 Reheat Furnace CAD elevation)
- **Archive / Remove:** Move any leftover legacy PNGs or rejected v3 direction boards off Page 2 into an `Archive` section or page so Page 2 contains only the 11 authoritative, editable vector boards + standalone photography assets.

### Page 3: `03 Components & Visuals` (`node-id=1-3`)
- **Replace (re-import fixed SVGs with `xml:space="preserve"` on all mono labels):**
  - `ui-01-primitives-and-states.svg`
  - `ui-02-telemetry-and-kpi-cards.svg`
  - `ui-03-ai-proposal-approval-card.svg`
  - `ui-04-workbench-screen-frame.svg`
- **Verify:** Ensure every imported frame is native editable vector/text (no flattened rasters), uses `#FFFFFF` ground (zero beige), and has `IBM Plex Mono` (zero `Spline Sans Mono`).
