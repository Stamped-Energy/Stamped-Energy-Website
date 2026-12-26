# Static Canvas, Visual Weight, and Medium Translation

**Status:** Canonical guidance (27 Dec 2026). Complements [`DESIGN.md`](../../DESIGN.md) (tokens and core fundamentals), [`QUALITY_BAR.md`](QUALITY_BAR.md) (judgement and web scenes), and [`brand-tokens.md`](brand-tokens.md) (palette, contrast, and type).

The rest of this design system grew up around scroll-driven web pages and rules about what to reject. Bans keep work clean, but they do not tell a designer or agent how to carry a frame. When agents used only the bans on static surfaces (16:9 decks, executive one-pagers, PDFs, posters), five failures showed up at once: bare under-weighted slides, dead mid-canvas voids, motion-dependent web visuals squeezed into static cards, cool blue-slate fills drifting in as chart baselines, and real machine anatomy drawings left unused.

This file supplies the positive half: what earns visual weight in Stamped's industrial aesthetic, how to compose a static frame from enduring principles, how to translate web visuals across media, how to stay strict on neutrals, and how to inspect finished work at full size.

---

## 1. Enduring craft principles for Stamped

Stamped is Swiss editorial industrial. Authority comes from **clarity, proportion, and physical honesty**, never ornament or heavy styling. Five enduring principles govern every canvas, web or static:

1. **Dominant focal mass.** Every frame has one unmistakable anchor that wins the eye inside a second at 25% zoom. If a headline and a diagram fight for equal area and weight, neither leads. Give the primary subject clear scale advantage (at least 1.5x to 2x the visual weight of secondary elements) or give the number itself monumental scale.
2. **Asymmetric editorial tension.** Balanced symmetry reads stiff and templated on technical content. Stamped prefers crisp asymmetry: a heavy data or hardware anchor paired against disciplined, left-aligned text on an explicit column grid (7/5 or 5/7), sharing horizontal baselines.
3. **Active negative space vs dead voids.** Empty space is only useful when it frames a group or separates distinct jobs. Space pushed between a ceiling-pinned headline and a floor-pinned footer leaves an accidental hole in the middle of the frame. Margins and outer breathing room should feel deliberate and continuous; interior space should obey Gestalt proximity (tight inside a group, roughly 2x between groups).
4. **Proportion and real material weight.** Hairlines alone do not hold a 1920x1080 slide together. A large canvas needs solid planes (`#F6F6F7` plates, `#0B0E11` obsidian grounds, `#F75440` orange bookends) or high-density countable geometry (100 marks, a scaled bar chart, a 100-to-350-part hardware drawing) so ink density matches canvas area.
5. **Honest medium-native craft.** Every medium has its own reading mechanics. A scroll-driven site earns complexity through time and progressive reveal; a static slide is read in one glance from across a room. Never squeeze a time-based sequence into a still card. Redraw the idea in the form that reads fastest when frozen.

---

## 2. What carries visual weight (The "What to do" kit)

Ranked from largest structural anchor to sharpest analytical mark. Choose **one primary anchor** per frame and support it with at most one secondary layer. Never combine three competing anchors on one slide.

| Rank | Primitive | When to use | Verified repo source / spec |
|---|---|---|---|
| 1 | **Full-bleed structural grounds and bookends** | Cover, major chapter turn, or closing commitment. White carries most pages; obsidian `#0B0E11` holds 1 to 2 deliberate pauses; signal orange `#F75440` holds a short closing band or single call-to-action frame. | `styles/theme.css`, [`DESIGN.md`](../../DESIGN.md) section 2. On obsidian: white marks and text only (never orange). On orange: white text >= 24px only (buttons >= 14px weight 600). |
| 2 | **Architectural plates (`#F6F6F7`)** | Contains a chart, hardware drawing, agent breakdown, or proof readout with clear mass and zero drop shadows. Creates plane depth against `#FFFFFF`. Pair with 1px `#E5E7EB` hairline only when proximity alone does not separate adjacent plates. | `--brand-surface-container-low` (`#F6F6F7`). Match corner radii across sibling plates (`8px` or `12px` from token scale). |
| 3 | **Real machine anatomy drawings** | Where one physical machine strengthens the technical argument: what the twin models, where a sensor sits, or which stage loses yield. Gives immediate plant-floor specificity. | All 18 machines in `design-library/machines/anatomy/` (including `forging-press`, `rotary-kiln`, `heat-exchanger`, `control-cabinet`, `induction-heater`, `bogie-furnace`, `cooling-tower`, `steam-boiler`). Web-ready light + exploded SVGs in `public/brand/v2/machines/`. See section 2a for colour/stroke rules and restraint. |
| 4 | **Counted-mark grids (10x10 = 100)** | Making a percentage, share, or reduction concrete and countable at a glance. Always state what one mark represents ("Each square is one part" or "Each dot is one stop"). | Pattern in `components/v2/home/FloorFigures.tsx`. Static decks use one clear state per grid (e.g. 60 obsidian + 40 orange removed on white) rather than overlapping transition frames. |
| 5 | **To-scale data bars and proportional strips** | Before/after proof, scrap or downtime deltas, and cross-plant comparisons. Always start from a true zero baseline so bar lengths tell the truth. | Canonical fills only: `#F75440` for the improved/featured value on light grounds; `#0B0E11` obsidian (or `#E5E7EB` plate with `#0B0E11` label) for the baseline. See section 5 on neutral discipline. |
| 6 | **Straight-mark diagnostic diagrams** | Showing what each agent inspects or how a decision works using repeatable, level, square-cornered geometry: deviation bars, lot inspection grids (48 parts, 5 held), 4-row press schedules, daily vibration bars rising to a limit line. | Editable SVG exports in `design-library/kit/vectors/` (`agent-process.svg`, `agent-quality.svg`, `agent-planning.svg`, `agent-maintenance.svg`, `furnace-run-grid.svg`, `investment-stacks.svg`, `order-schedule.svg`, `steel-structure.svg`). Source logic in `components/v2/agents/agent-marks.ts`. |
| 7 | **Structured sign-off and telemetry readouts** | Proving human control, hard plant limits, or operational provenance without busy node-and-wire diagrams. Tabular numbers, crisp row rules, named limits, and an explicit approval state ("Pending sign-off"). | Type: Azeret Mono with `tabular-nums` for readings, units, timestamps, and IDs; Hanken Grotesk / DM Sans sentence case for labels. Include provenance/example labels where applicable. |

### 2a. Using real machine anatomy drawings with restraint

Stamped owns 18 detailed isometric machine SVGs (about 100 to 350 real parts each) in `design-library/machines/anatomy/`, plus web-ready light and exploded versions in `public/brand/v2/machines/`:

- **Verified public-site files:** `rotary-kiln-light.svg`, `heat-exchanger-light.svg`, `control-cabinet-light.svg`, `cooling-tower-light.svg`, and `exploded/` copies of `rotary-kiln.svg`, `heat-exchanger.svg`, and `control-cabinet.svg`. Note that `forging-press` lives in `design-library/machines/anatomy/forging-press/` (vector SVG, viewBox `0 0 760 620`) and as rendered WebP layers in `public/brand/v2/plant/`.
- **Bundle boundary:** Never import from `design-library/` into `public/`, `app/`, `components/`, or `lib/` on the live site. For external decks, PDFs, and print collateral, exporting or embedding SVGs from `design-library/machines/anatomy/` is allowed and encouraged.
- **Restraint cap:** At most **1 to 2 anatomy drawings per deck** (or per long web page, matching [`QUALITY_BAR.md`](QUALITY_BAR.md)). Never paste them onto every slide as filler or background wallpaper. Use one when the physical machine clarifies the point (for example, a forging press beside overheating scrap proof, or a rotary kiln beside thermal drift).
- **Light ground styling (`#FFFFFF` or `#F6F6F7`):** Use `assembled-light.svg` (or the `*-light.svg` files in `public/brand/v2/machines/`). Keep the single `#F75440` stroke on the sensor or component the twin reads, and **bump `stroke-width` from `0.6` to `1.4px` to `2.2px`** so the highlight stays legible when scaled onto a slide or screen. (The `public/brand/v2/machines/rotary-kiln-light.svg` copy already uses `2.2`.)
- **Obsidian ground styling (`#0B0E11`):** Both `assembled-light.svg` and `assembled-dark.svg` in `design-library/machines/anatomy/` currently bake an inline `stroke="#f75440"` accent into the SVG. Per the 26 Dec 2026 brand pairing rule, **recolour that inline `#f75440` stroke to `#FFFFFF`** before placing the drawing on `#0B0E11`. (Similarly, `design-library/machines/anatomy/stamped.mjs` still specifies `--anatomy-lit: #F75440` and retired mono fonts; override both when generating new dark-ground assets.)

### Visual-mass budget for static frames

On a typical content slide (1920x1080 or 16:9):

- **Primary visual anchor:** ~35% to 55% of the live content area (excluding outer margins).
- **Text and headline column:** ~30% to 45% of the live content area, kept concise (one focal point, 3 to 4 hierarchy levels).
- **Active outer margin and intentional breathing room:** ~64px to 96px margins on 1920x1080; clear separation between headline block and main stage; **no empty hole wider than ~15% of frame height sitting between two separated blocks inside the same slide**.
- **Text-only exception:** A slide with no visual anchor is permitted **only** as a deliberate monumental statement or chapter bookend (obsidian or orange ground, 1 short headline of 2 to 3 lines in monumental display type, optional single supporting line). Never ship a white content slide carrying only a small heading and bullets.

---

## 3. Static canvas composition (decks, one-pagers, posters, PDFs)

### Ban on `justify-content: space-between` as vertical filler

Do **not** place `justify-content: space-between` on a full-height static slide wrapper (for example `height: 1080px; display: flex; flex-direction: column; justify-content: space-between;`). That CSS rule forces the headline to the ceiling, the data or footnote to the floor, and creates a dead void in the middle of the frame.

**Use this instead:**

1. Give the slide a fixed outer padding on the 4/8px scale (for example `64px 80px` or `64px 96px` at 1920x1080).
2. Place the header group (title + optional single-line standfirst) at the top with a tight inner gap (`8px` to `16px`).
3. Give the main stage `flex: 1; min-height: 0;` with a deliberate top gap (`32px` to `48px`) so the **visual anchor itself fills the vertical height** (full-height `#F6F6F7` plate, scaled chart, split grid, or anatomy drawing).
4. Pin any subtle source/provenance or footer bar at the bottom with a crisp `1px #E5E7EB` hairline and `24px` top margin. Nothing drifts into dead space.

### Four positive layout archetypes (16:9 / 1920x1080)

Rotate archetypes across consecutive slides so no two adjacent slides share the same skeleton.

| Archetype | Column split | Best for | Structural rule |
|---|---|---|---|
| **A. 7/5 Architectural Split** | 7 cols primary visual plate (`#F6F6F7`) / 5 cols narrative and takeaways | Proof case, process flow, machine anatomy beside an operational takeaway | Visual plate runs full main-stage height. Narrative column aligns to a shared top baseline and separates points with `1px #E5E7EB` rules or `24px` to `32px` gaps. |
| **B. 5/7 Visual-First Split** | 5 cols monumental figure or concise headline / 7 cols data bar, sign-off readout, or schedule | Single-metric proof (e.g. scrap cut), limit verification, or scheduling comparison | Reverses eye direction after Archetype A. Keep the hero metric large enough (80px+) to anchor the left column without padding text underneath. |
| **C. 2-Row Bento Plate Grid** | Row 1: two wide equal or 6/6 hero plates. Row 2: three narrower 4/4/4 plates (or 8/4) | Portfolio of results across plants (e.g. 2 counted-mark hero results + 3 proportional bar results) | Equal outer height, consistent `16px` or `24px` gutters, matching radii across every plate, shared text baseline across each row. |
| **D. 4-Plate Row + Bottom Anchor Strip** | 4 equal vertical `#F6F6F7` plates in one row + full-width bottom rule/strip | Four agents, four workflow stages, or four signed plant limits | Every plate runs the full height of the row with one diagnostic mark each (`agent-marks` or equivalent). The bottom strip anchors cross-cutting context (for example, energy or provenance). |

Bookends sit outside the four content archetypes: Cover on obsidian `#0B0E11` with pure white type and optional structural linework; Close on signal orange `#F75440` with pure white type >= 24px and minimal next-step strip.

### Active negative space vs dead void test

Zoom the finished slide to 25%:

- **Active negative space** surrounds a cohesive mass (outer margins, breathing room beside a large machine drawing, clear gap separating headline from stage). Your eye travels smoothly from anchor 1 to anchor 2.
- **Dead void** splits disconnected islands (a small title stuck at y=60, blank white from y=160 to y=780, a tiny chart or caption stuck at y=840). Fix by expanding the main-stage anchor to fill `flex: 1`, grouping headline and content tighter, or switching to a better archetype.

### Ground cadence across a multi-page deck

Plan the full sequence before laying out slide 1:

- **Default:** `#FFFFFF` editorial white (roughly 60% to 75% of slides).
- **Structural pauses:** 1 to 2 `#0B0E11` obsidian slides per 7 to 10 slide deck (cover, problem pivot, or chapter divider). Keep all marks and text pure white on obsidian (never `#F75440`).
- **Closing commitment:** Optional single `#F75440` orange slide at the end (white text >= 24px only).
- **Rhythm rules:** Do not stack two identical dark or orange slides back to back unless marking a deliberate chapter break. Do not repeat the exact same layout archetype on adjacent content slides.

---

## 4. Medium translation (website vs static print / slides)

### Decision rule

> **A visual translates verbatim from `stamped.work` to a static surface ONLY if a single frozen frame carries the entire meaning with full legibility at normal reading distance.**

If the web visual depends on scroll scrubbing, camera movement, sequential fade-ins, hover states, or wide horizontal motion to separate overlapping elements, **do not screenshot or redraw it verbatim**. Translate its underlying claim into a static-native visual.

### Translation matrix

| Website visual / pattern | Status for static | Why | Static-native equivalent |
|---|---|---|---|
| Counted-mark grids (`FloorFigures.tsx`) | **Translates directly** | 100 discrete marks read immediately when frozen; colour alone separates baseline from change. | One crisp 10x10 (or 20x5) grid per metric showing final state + plain unit caption. |
| Straight-mark diagnostics (`agent-marks.ts`, `design-library/kit/vectors/`) | **Translates directly** | Level bars, held lots, 4-row schedules, and daily wear bars read without motion. | One diagnostic mark per `#F6F6F7` plate with sentence-case label and concrete numbers. |
| `#F6F6F7` architectural plates, discrete type scale, colour grounds | **Translates directly** | Structural geometry and type hierarchy are medium-independent. | Apply directly inside the 4 archetypes in section 3. |
| Static machine anatomy SVGs (`forging-press`, `rotary-kiln`, `heat-exchanger`, `control-cabinet`) | **Translates with stroke/colour adaptation** | Crisp vector geometry reads better in print/decks than WebP. | Bump light-ground highlight stroke from `0.6px` to `1.4px` to `2.2px`. Recolour inline `#F75440` to `#FFFFFF` on obsidian. Max 1 to 2 per deck. |
| 30-trace verification band (`V2VerificationBand.tsx`) | **MUST translate (never copy verbatim)** | On the site, motion separates 30 sweeping proposals as they hit 4 gates across a full-bleed dark band. Squeezed into a static slide card, the 30 curves turn into tangled spaghetti that hides which limit stopped what. *(Also note: the current live `V2VerificationBand.tsx` draws `#F75440` on obsidian, which is legacy pending Vinayak's call.)* | **Engineer sign-off readout plate:** 4 explicit horizontal limit rows (Temperature, Cycle time, Part spec, Equipment load) showing the constraint value, pass/stop count (for example, 30 evaluated, 29 stopped across the 4 gates, 1 passing), and one highlighted proposed change arriving at `Pending sign-off`. Use `#F75440` only on light grounds; use pure white on obsidian. |
| Scroll-scrubbed exploded assembly (`lib/plant/assembly.ts`) | **MUST translate** | Separation depends on scrub position. | Pick **one** clear still state: either the clean assembled machine SVG, or a labelled static exploded SVG from `public/brand/v2/machines/exploded/` with at most 4 short callouts. |
| Full-bleed hero video (`hero-film-1080.webm`) | **MUST translate** | Video has no scrub in print/PDF. | One crisp, single-light-source plant photograph (sharp, wide, real site) with a solid scrim or opaque plate if text overlaps. Never place a dim frame grab. |
| Stacked record sheets (`record-sheets.ts`) | **MUST translate** | On web, overlapping sheets straighten onto one shift clock during scroll. Frozen mid-stack they look messy and generated. | Clean aligned table or 4-column flat log comparison feeding one straight timeline bar. |
| Interactive tab / switcher panels | **MUST translate** | Readers cannot click a PDF slide. | Either pick the single strongest example (labelled as an example) or lay out 2 to 4 crisp side-by-side plates so all states read at once. |

---

## 5. Strict neutral and brand-token discipline

Every colour on a static canvas must come from the verified canonical palette in [`DESIGN.md`](../../DESIGN.md), [`brand-tokens.md`](brand-tokens.md), and `styles/theme.css`.

### Canonical neutral ramp (verified in repo)

| Token | Hex | Current repo role | Static bar / fill rule |
|---|---|---|---|
| `surface` | `#FFFFFF` | Primary light ground | Default page/slide canvas |
| `surface-plate` | `#F6F6F7` | Architectural plate | Inset containers, chart plates, subtle planes |
| `hairline` / `outline-variant` | `#E5E7EB` | Decorative 1px rule | Dividers and decorative borders (1.24:1; never sole cue for controls). Can also serve as a soft receding chart track behind an obsidian/orange bar. |
| `on-surface-variant` / `steel-muted` | `#475569` | Secondary text | Text and thin labels only (7.58:1 on white, 7.02:1 on `#F6F6F7`). **Do not use as a heavy filled comparison bar.** |
| `steel` / `outline` / `semantic-modelled` | `#334155` | Stronger outlines, modelled state, secondary ink | **See note below.** Do not use as a large filled baseline bar next to obsidian and orange on slides. |
| `obsidian` / `secondary` | `#0B0E11` | Primary ink, dark chapters | Headings, primary text, dark grounds, and **canonical dark baseline bars** on white/plate charts |

### Honest note on `#334155` and `#475569` (blue-slate tension)

Both `#334155` (`steel`, `outline`, `semantic-modelled`) and `#475569` (`on-surface-variant`, `steel-muted`) **are currently defined in `styles/theme.css`, `DESIGN.md`, and `docs/design/brand-tokens.md`**. However, both sit on Tailwind's cool blue-slate ramp (`slate-700` / `slate-600`). When `#334155` is painted as a thick **filled baseline bar** next to `#0B0E11` obsidian and `#F75440` orange on a white slide, it reads as an unfamiliar blue-grey that clashes with Stamped's crisp black/white/orange world.

**Until Vinayak decides whether to replace `#334155`/`#475569` with pure neutral greys in a future `styles/theme.css` PR:**

1. **For filled comparison and baseline bars:** use **`#0B0E11` obsidian** (primary baseline) or **`#E5E7EB` hairline plate** with a crisp `#0B0E11` value label (receding track/reference bar), and `#F75440` signal orange for the improved or focal bar on light grounds. Do **not** fill wide baseline bars with `#334155`.
2. **Never invent unapproved Tailwind slates or grays:** `#1E293B`, `#0F172A`, `#64748B`, `#94A3B8`, `#CBD5E1`, `#F1F5F9`, `#F8FAFC`, and warm beige/cream grounds (`#FAFAF9`, `#F3F2EE`, `#F4F1EA`) are strictly prohibited on Stamped collateral.
3. **Reserve `#334155` and `#475569`** strictly for their current runtime roles: secondary text, thin outlines, and the `Modelled` semantic state.

### Hard brand pairing and contrast reminders

- **No orange on obsidian:** Never place `#F75440` text, marks, lines, icons, buttons, or anatomy highlights on `#0B0E11`. Even though it passes WCAG at 5.80:1, Stamped bans it. Use pure white on obsidian.
- **White on orange:** Only `#FFFFFF` text on `#F75440`, and **>= 24px** on full orange bands/slides/footer (3.33:1 WCAG large text). Primary button exception: >= 14px weight 600. Never place dark text on orange.
- **Small orange text on light:** Use `#C2361F` (5.47:1 on white, 5.06:1 on `#F6F6F7`) for orange text under 24px. Keep `#F75440` for fills, marks, bars, and display >= 24px.
- **No amber/yellow UI accents** and **no literal hex codes in public-facing copy**.

---

## 6. Mandatory full-size visual QA gate

Contact sheets and automated DOM/lint checks catch broken files, not broken design. Before handing over **any** deck, one-pager, poster, PDF, or web page:

1. **Render every single frame individually at full reading size** (1920x1080 or 1280x720/1440x900 for desktop/slides; 390x844 or real phone viewports for mobile). Use `design-library/kit/tools/draw.mjs` for isolated drawings and `design-library/kit/tools/walk.mjs` for scrolling web pages, or export one PNG per slide.
2. **Inspect every individual full-size image with fresh eyes.** Never approve work solely from a miniature contact sheet or thumbnail strip.
3. **Run this 8-point defect sweep on every frame:**
   - **Mid-canvas dead voids:** Is there an accidental empty band between ceiling-pinned text and floor-pinned visuals?
   - **Focal dominance and 25% squint:** Does one anchor clearly win? Are there 3 to 4 distinct hierarchy levels?
   - **Neutral and pairing discipline:** Any unapproved blue-slates (`#1E293B`, `#64748B`), any `#334155` filled baseline bars, any `#F75440` sitting on `#0B0E11`, any small white text (< 24px) on `#F75440`?
   - **Medium translation:** Does any squeezed motion graphic look tangled or unreadable when frozen?
   - **Stroke and anatomy legibility:** Are highlighted strokes on light anatomy SVGs bumped to `1.4px` to `2.2px`? Are dark-ground anatomy SVGs recoloured to white?
   - **Clipping, baselines and margins:** Any clipped labels, `overflow: hidden` truncation, orphan words in headlines, misaligned sibling baselines, or cramped edges?
   - **Type discipline:** Hanken Grotesk >= 24px, DM Sans <= 20px, Azeret Mono only for tabular data/telemetry, discrete type steps (no sibling roles within 2px), body measure 45 to 75ch.
   - **Truth and provenance:** Do counted marks match the stated number? Are example data labelled as examples? Do approved plant figures keep the exact wording and source line ("Seen across plants using Stamped.") from `lib/content/v2-home.ts`?
