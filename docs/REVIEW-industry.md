# Industry page review: `/industries/automotive` vs stamped.work

**Date:** 30 Dec 2026  
**Base branch:** `cursor/industry-pages-8b5e-8b5e` (PR #57)  
**Fixes branch:** `cursor/industry-review-fixes-bd4c`  
**Scope:** Automotive vertical page (`lib/content/industry-pages/automotive.ts`, `components/industries/*`) compared with homepage, `/platform`, `/agents`, `/solutions`, `/industries`, `/about`, and field-notes patterns.

**Overall:** The automotive page is largely aligned in palette, copy canon (world-model sentence, no ML/digital-twin language on auto content), and scroll-scrubbed figures via `IndustryScrollScene` + `useTrack`. Gaps are mostly **editorial shell** (hero photograph treatment, theme tokens vs raw hex), **results band copy/layout** vs `FloorFigures`, and **duplicated FAQ markup** instead of shared `FaqSection`. Several choices are **intentional** industry-page patterns (static results bento, simplified agent rows, document-style worked decision).

---

## Severity legend

| Severity | Meaning |
|----------|---------|
| **P0** | Violates quality bar, brand constraints, or misleading copy |
| **P1** | Visible craft mismatch visitors will notice |
| **P2** | Maintainability / token consistency / minor motion differences |
| **P3** | Intentional pattern or out-of-scope |

---

## Findings

### Hero and page shell

| Sev | Area | What differs | File(s) | Fix |
|-----|------|----------------|---------|-----|
| P1 | Hero photo | **Platform / solutions / about** use `EditorialPageHero`: full-width image with scroll-driven `clip-path` widening and `useTrack` parallax (`top bottom` → `bottom top`). **Automotive** uses `IndustryHero` with a **rounded 16:9 card** (`max-h-[640px]`), smaller top padding (`md:pt-40` vs `md:pt-44`), and `ScrollParallax` (GSAP scrub) instead of the editorial frame. | `IndustryHero.tsx`, `EditorialPageHero.tsx` | **Recommended:** Reuse `EditorialPageHero` with breadcrumb slot, or port the clip-path `useTrack` behaviour into `IndustryHero` so industry pages feel like other v2 editorial opens. Not changed here (larger visual change). |
| P2 | Colour tokens | Industry sections use literal `#0B0E11`, `#5C6168`, `#F75440`, `#E6E8EB`. Rest of v2 prefers `text-on-surface`, `text-on-surface-variant`, `border-outline-variant`, `text-primary`. | `IndustryBodySections.tsx`, `IndustryHero.tsx`, `IndustryWorkedDecision.tsx` | **Recommended:** Gradual migration to semantic Tailwind tokens from `theme.css` / `globals.css`. |
| P3 | H1 reveal | Industry hero renders plain `<h1>` (good for no-JS). Other pages use `RevealHeading` with `immediate` on H1. | `IndustryHero.tsx` | **Intentional** for industry pages; `RevealHeading` with `immediate` would also be fine. |

### Loss stages and process strings

| Sev | Area | What differs | File(s) | Fix |
|-----|------|----------------|---------|-----|
| P3 | Motion | `ProcessStringsVisual` wraps panels in `IndustryScrollScene` (`useTrack`, `--sp`). Homepage analog (order strings) is canvas/chapter-driven inside tall sticky scenes. | `ProcessStringsVisual.tsx`, `IndustryScrollScene.tsx` | **Intentional:** CSS `--sp` draw is appropriate for inline SVG; matches QUALITY_BAR “scroll drives story” without full homepage scene height. |
| P2 | Enter motion | Stage cards use `ScrollDriftCard` (GSAP ScrollTrigger fade-up). Homepage cards often use chapter scrub or no drift. | `IndustryBodySections.tsx`, `ScrollMotion.tsx` | **Acceptable**; optional alignment: use `useTrack` only for scrubbed data, keep drift for entrance. |
| P2 | Code | Duplicate `key={stage.id}` on wrapper and inner `article`. | `IndustryBodySections.tsx` | **Fixed** (removed inner key). |

### Records / world model

| Sev | Area | What differs | File(s) | Fix |
|-----|------|----------------|---------|-----|
| P0 | Copy | Required world-model line for Section 3 must be exact. Automotive `records.intro` matches spec. | `automotive.ts` | **No change needed.** |
| P3 | vs homepage | Homepage `V2RecordsToModel` is a tall sticky canvas (six sheets → clock → forge assembly). Industry uses `RecordsClockVisual` (five lanes → model panel), SSR-first with `--sp` lanes. | `RecordsClockVisual.tsx`, `V2RecordsToModel.tsx` | **Intentional** industry pattern; same story, different density. |
| P2 | Other verticals | `steel`, `cement`, etc. append `WORLD_MODEL_DIGITAL_TWIN_GLOSS` (“digital twin” language). Automotive does **not** (correct for brand rules). | `world-model-gloss.ts`, other `industry-pages/*.ts` | **Out of scope** for automotive; flag for other-agent industry content. |

### Agents grid

| Sev | Area | What differs | File(s) | Fix |
|-----|------|----------------|---------|-----|
| P1 | Content depth | `automotive.ts` defines two `bullets[]` per agent; UI only shows `shortAction` (one line). `/solutions` hub shows richer agent copy and figures. | `IndustryBodySections.tsx` (`IndustryAgentsGrid`), `automotive.ts` | **Recommended:** Add a quiet second line from `bullets[1]` or collapse unused bullets in content SSOT. |
| P2 | Charts | `AgentMiniChart` reimplements agent visuals instead of sharing `/agents` mark canvases. Palette stays ink/orange/grey (no blue/green). | `AgentMiniChart.tsx` | **Intentional** for illustrative contour/SPC/schedule charts; reuse would be a large refactor. |
| P2 | Typography | Chart SVG used `--font-dm-sans` / `--font-azeret-mono` directly while sibling diagrams use `--font-sans` / `--font-mono`. | `AgentMiniChart.tsx` | **Fixed** (aligned CSS variables). |

### Worked decision / verification

| Sev | Area | What differs | File(s) | Fix |
|-----|------|----------------|---------|-----|
| P0 | Counts | Lifecycle strip said “Best of **30** fixes” at Proposed; copy must reflect **11 safe** / `bestLabel`. | `IndustryWorkedDecision.tsx` | **Fixed** (`worked.bestLabel` / `worked.passed`). |
| P3 | vs homepage | Homepage `V2VerificationBand` is scroll-scrubbed canvas (30 traces, 4 gates). Industry uses static counted-column SVG + approval record (deck-like). | `IndustryWorkedDecision.tsx`, `V2VerificationBand.tsx` | **Intentional** static translation per QUALITY_BAR static-canvas guidance. |
| P3 | “Meta UI” | Operator sign-off line (“Approve / Change the value / Decline”) is typographic, not interactive. | `IndustryWorkedDecision.tsx` | **Intentional** document metaphor; not the forbidden fake button chrome. |

### Results / figures

| Sev | Area | What differs | File(s) | Fix |
|-----|------|----------------|---------|-----|
| P1 | Heading | UI hardcoded “Results from plants like yours” while `page.results.heading` and site canon use **“Seen across plants using Stamped”** (also `v2HomeContent.figures.source`). | `IndustryBodySections.tsx`, `automotive.ts`, `v2-home.ts` | **Fixed** (render `page.results.heading`). |
| P1 | Order | List re-sorted figures by numeric value (30, 20, 20, 15). Homepage `FloorFigures` order is 40 → 30 → 15 → 20 energy → 20 planning. | `IndustryBodySections.tsx` | **Fixed** (preserve `v2HomeContent.figures.items` order). |
| P1 | Layout & motion | Homepage: sticky `min-h-[370svh]` chapter scene, canvas mark layouts per metric, “Up to” typography, CTA link to `/contact`. Industry: static bento + simple 10×10 scrap grid with clip reveal. | `FloorFigures.tsx`, `IndustryResultsSection` | **Intentional** “deck-results” editorial layout (comment in code). **Recommended:** add optional “Book a site survey” link under results to match home footer row. |
| P2 | Scrap visual | Industry grid: rows ≥6 orange = 40% metaphor; home animates exactly 40 marks changing. Counts align with approved 40% figure. | `IndustryBodySections.tsx` | OK; motion is simpler on industry page. |

### Start band (obsidian)

| Sev | Area | What differs | File(s) | Fix |
|-----|------|----------------|---------|-----|
| P3 | Copy | When `showFloorFigures`, heading matches platform: “Start with one line and the records you have.” | `IndustryStartBand` | **Aligned** with `/platform` START chapter pattern. |
| P3 | Styling | Uses raw `#0B0E11` and `white/75` (matches platform dark sections). | `IndustryBodySections.tsx` | OK. |

### FAQ and hub

| Sev | Area | What differs | File(s) | Fix |
|-----|------|----------------|---------|-----|
| P1 | Component reuse | Industry FAQ duplicated `FaqSection` markup with hardcoded colours and `py-20` instead of shared component (`py-16 md:py-32`, semantic tokens, `RevealHeading`). | `IndustryBodySections.tsx`, `FaqSection.tsx` | **Fixed** (wrap `FaqSection` + `OtherIndustriesStrip` footer). |
| P3 | Index vs vertical | `/industries` hub FAQ title “Before you decide it fits” on `bg-[#F6F6F7]`; vertical uses “Common questions” on white — appropriate. | `IndustriesHubPage.tsx` | **Intentional**. |

### Closing, SEO, wiring

| Sev | Area | What differs | File(s) | Fix |
|-----|------|----------------|---------|-----|
| P3 | Closing | Reuses `V2ClosingBand` with page-specific heading/CTA — same as other v2 pages. | `IndustryVerticalPage.tsx` | OK. |
| P3 | Field notes | No field-notes block on industry vertical (present on home `V2FieldNotesBento`, press on about). | — | **Intentional** scope; not required on ICP verticals. |

### Animation infrastructure

| Sev | Area | What differs | File(s) | Fix |
|-----|------|----------------|---------|-----|
| P2 | Scrub helper | `IndustryScrollScene` correctly uses `useTrack` with `restAt: 1` and inline `--sp: 1` for SSR/reduced motion. Matches `lib/motion/useTrack.ts` contract used on home/platform. | `IndustryScrollScene.tsx` | OK. |
| P2 | Mixed GSAP | Hero parallax and `ScrollDriftCard` use `useGSAP` + ScrollTrigger; figures use `useTrack`. Homepage also mixes both. | `ScrollMotion.tsx`, `IndustryScrollScene.tsx` | OK. |

### Brand and copy constraints (automotive)

| Check | Status |
|-------|--------|
| Orange `#F75440`, ink, greys, no blue/green glow in industry components | Pass |
| World-model intro sentence | Pass (`automotive.ts` `records.intro`) |
| No ML / AI model / foundation model / digital twin on automotive content | Pass |
| No em dashes in automotive copy | Pass |
| Headings visible without JS | Pass (plain SSR headings; figures default to finished state) |

---

## Fixes applied on `cursor/industry-review-fixes-bd4c`

1. Results section uses `page.results.heading` and canonical figure order from `v2HomeContent.figures.items`.
2. FAQ section delegates to shared `FaqSection` (spacing + tokens + `RevealHeading`).
3. Worked-decision lifecycle “Proposed” note uses `bestLabel` / safe count, not total tried.
4. Removed duplicate React key on loss-stage cards.
5. `AgentMiniChart` SVG font stacks use `--font-sans` / `--font-mono`.

---

## Recommended follow-ups (not applied)

1. **Hero parity:** Align `IndustryHero` with `EditorialPageHero` full-bleed scroll frame.
2. **Theme tokens:** Replace literal hex classes in `components/industries/*` with `on-surface` / `primary` utilities.
3. **Agent bullets:** Surface second bullet or trim content in `automotive.ts`.
4. **Results CTA:** Add `Book a site survey` link beside source line (mirror `FloorFigures`).
5. **Other industry slugs:** Remove or rewrite `WORLD_MODEL_DIGITAL_TWIN_GLOSS` on steel/cement/pharma/chemicals (owned by parallel content work).
6. **Optional reuse:** Extract shared “counted verify columns” from `IndustryWorkedDecision` and `V2VerificationBand` only if both need to stay numerically in lockstep.

---

## Validation

After code changes on the fixes branch:

- `npx tsc --noEmit`
- `npm run lint`

---

## Challenge the premise

The automotive page **does** match the main site in brand voice, approved figures source line (once heading fix is applied), world-model language, and scroll-scrubbed diagrams. The largest deliberate differences are the **shorter editorial hero**, **static results bento** instead of the homepage’s sticky figure filmstrip, and **industry-specific diagrams** (records clock, mini agent charts) rather than reusing homepage canvas scenes — all reasonable for a vertical landing page if hero framing is brought closer to other v2 opens.