# Static Canvas, Visual Weight, and Anti-Slop Quality Bar

**Status:** Canonical guidance (27 Dec 2026, owner review lessons from the Dec 2026 engineering deck added 28 Dec 2026 in section 9). Complements [`DESIGN.md`](../../DESIGN.md) (tokens and core fundamentals), [`QUALITY_BAR.md`](QUALITY_BAR.md) (judgement and web scenes), and [`brand-tokens.md`](brand-tokens.md) (palette, contrast, and type).

> **For decks and documents, use the kit first.** [`design-library/collateral/`](../../design-library/collateral/README.md) already applies this file (28 Dec 2026). Where the two differ, the kit wins. This file explains the reasons behind it.

The rest of this design system grew up around scroll-driven web pages and lists of things to ban. Bans alone do not tell a designer or a cold-start agent how to carry a static frame. When agents worked from bans only on 16:9 decks, one-pagers, PDFs, and posters, two waves of failure showed up:

1. **Under-weighted and mis-translated frames:** bare slides, dead mid-canvas voids from `justify-content: space-between`, motion-dependent web visuals squeezed into static cards, cool blue-slate fills drifting in as chart baselines, and real machine anatomy drawings left unused.
2. **AI-slop proxy drawings:** hand-coded boxed-icon flowcharts (`Furnace -> Press -> Lab -> Orders` with 5-primitive mini-icons) and fake schematic UI cards (synthetic `[ o---● ]` sliders, fake `Pass` ticks, and mock `Approve`/`Override` buttons) invented to fill space where no data or real screenshot existed.

This file defines **what visual quality actually is** in testable terms, explains why LLM-coded SVGs look like cheap slop, gives a concrete **What to do instead** decision table for cold-start agents, specifies how to translate web visuals across media, enforces neutral token discipline, and sets the mandatory full-size visual QA gate.

---

## 1. Operational definition of visual quality (Earned Ink)

Game design escaped vague taste arguments by defining fun operationally: Raph Koster (*Theory of Fun*) framed fun as the mastery of problems and pattern learning under meaningful player interaction, and designers routinely measure it by how sharply a game responds to player actions. Visual craft needs the same kind of falsifiable definition.

### The Law of Earned Ink (Referential Truth)

> **Quality on a Stamped canvas is the proportion of marks constrained by something outside the designer's head.**

Every mark on a Stamped page, slide, or graphic must trace directly to **exactly one** of three external sources:

1. **A real number or ratio:** measured data, a counted lot, a to-scale delta from true zero, or a timestamped sequence plotted on a real axis.
2. **A real physical artifact:** a CAD-grade machine anatomy drawing from `design-library/machines/anatomy/`, a licensed real plant photograph from `public/` (checked against `docs/media-licenses.md`, **`stamped.work` web pages only**; never paste raw plant photos into minimal Stamped slide decks), or a real, unmodified screenshot of the live Stamped app (on decks and static collateral, rebuild the product surface natively in HTML/CSS/SVG instead of pasting a screenshot; see section 9b).
3. **Typographic hierarchy:** proportion, weight, contrast, column grid, negative space, and crisp horizontal hairline rules carrying real language directly.

**If a mark comes from none of those three (it was invented in code to "look like" a process, a machine, a chart, or a software screen), it is a proxy symbol. Proxy symbols are the primary structural cause of AI slop.**

### Five falsifiable pre-ship tests

Run these five binary tests on every visual before shipping. None requires subjective taste.

| Test | Question | Pass condition | Fail action |
|---|---|---|---|
| **1. Source-Class Test** *(Earned Ink)* | Point to every visual block. Is it a **Number**, a **Physical Artifact**, or **Type**? | 100% of blocks classify cleanly into one of the three. | Delete any block that is none of the three. |
| **2. 20% Perturbation Test** *(Scale Truth)* | If the underlying numbers, timestamps, or machine dimensions changed by 20%, would this drawing's geometry visibly change? | YES for every chart, bar, grid, and timeline. (Exempt: verified emblems and typographic rules.) | If the geometry stays identical when facts change, it is decoration pretending to be information. Replace or delete it. |
| **3. Removal Test** *(Data-Ink Ratio, Tufte)* | Cover one border, box, arrow, badge, pill, `#F6F6F7` plate, or mini-icon at a time. Does the reader lose a real fact, unit, or structural boundary? | YES, removing any remaining mark loses meaning. Reject `#F6F6F7` plates wrapping plain prose bullets with no data, table, or artifact. | Delete every mark or wrapper plate whose removal loses no fact. |
| **4. Proxy-Symbol Test** | Are you combining `<rect>`, `<circle>`, `<line>`, or `<path>` primitives (or HTML/CSS shapes) to *imitate* a real object, furnace, UI slider, status pill, or approval modal? | NO imitation primitives anywhere on the canvas. | Replace with the real artifact (anatomy SVG, real photo, real screenshot) or drop the imitation and state the fact in crisp editorial type. |
| **5. Typographic-Default Test** *(Müller-Brockmann)* | Does this slide make a conceptual or operational argument with no measured dataset, no real hardware photo/CAD, and no real product screenshot? | If YES, the visual anchor is **monumental typography + asymmetric column grid + hairline-ruled ledger**. | Delete any invented SVG diagram drawn to "fill the empty side." Pure editorial type beats a fake diagram 10 out of 10 times. |

### Hard SVG rule for agents

Agents may **only** write or embed SVG for these three things:

1. **Exact mathematical data charts** computed programmatically (in JS or Python) from explicit data arrays on a declared scale (to-scale bars from zero, 10x10 counted-mark grids, real measured curves or timelines). Never hand-type chart coordinates.
2. **Stamped's verified straight-mark brand emblems and diagnostic marks** copied verbatim from `design-library/kit/vectors/` or generated directly from `components/v2/agents/agent-marks.ts` (and `public/brand/v2/stamped-mark.svg`).
3. **Existing CAD-grade anatomy SVGs** exported from `design-library/machines/anatomy/` or `public/brand/v2/machines/` (with only the stroke-width and obsidian-recolour adaptations in section 4a).

**Hard ban (zero exceptions):**

- **NEVER** hand-code bespoke illustrative SVGs, icons, plant silhouettes, or symbolic cartoons from scratch.
- **NEVER** hand-code box-and-arrow flowcharts (`[Furnace] -> [Press] -> [Lab] -> [Orders]`).
- **NEVER** hand-code fake schematic UI mockups in SVG **or** HTML/CSS (synthetic sliders `[ o---● ]`, fake `Pass` pills, fake `Approve` / `Override` buttons, fake checkboxes, mock window frames, fake cursors, or fake terminals).
  - *Clarification (28 Dec 2026):* this bans UI an agent invents. A faithful native HTML/CSS/SVG rebuild of a real Stamped product component (same structure, labels, proportions and hairlines, recoloured to the deck palette) is allowed and preferred over a pasted screenshot on decks. See section 9b.
- **NEVER** draw decorative node-and-wire diagrams, glowing connectors, or unquantified wavy paths.
- **NEVER** use a coloured accent stripe on one edge of a card, row, or callout (`border-left` / `border-right` > 1px), and **NEVER** nest a white card inside a `#F6F6F7` plate for emphasis. Emphasise a focal row using ink weight/contrast (`#0B0E11` vs `#5C6168`), horizontal rules, or a single `#C2361F` / `#F75440` label or numeral.

### Enduring foundations behind this framework

Every rule above derives from established visual theory and industrial design craft, not temporary trends:

| Source | Core mechanism | What it demands for Stamped |
|---|---|---|
| **Edward Tufte** (*The Visual Display of Quantitative Information*) | Data-ink ratio (`data-ink / total ink`), graphical integrity (comparison + true scale, lie factor = 1.0), chartjunk removal, small multiples. | Erase boxes, decorative borders, and redundant labels. Show "compared to what?" at true zero scale. Every ink mark encodes a real value. |
| **Josef Müller-Brockmann** (*Grid Systems in Graphic Design*, 1981) | Mathematical column grid (*Rastersysteme*), flush-left/ragged-right sans-serif, asymmetric tension, typographic proportion as primary mass. | Anchor every frame to one explicit grid. When no real data or artifact exists, monumental type and asymmetric spacing carry full visual weight. |
| **Dieter Rams** (*Ten Principles for Good Design*) | Honesty (never make a sketch appear more real or capable than it is), unobtrusiveness (tool, not ornament), *weniger, aber besser*. | Never imitate a live software screen with synthetic buttons or sliders. Leave honest negative space instead of filling it with pretend detail. |
| **Jacques Bertin** (*Semiology of Graphics*, 1967) | Visual variables (position, length, value, hue) encode real quantitative or categorical dimensions. | Position and bar length encode real magnitude; orange encodes the single focal delta; obsidian encodes baseline/structure. No arbitrary colours or shapes. |
| **Gestalt psychology** | Prägnanz (good figure), proximity, and figure-ground clarity. | Tight inner gaps (<= 16px) vs wider group gaps (>= 32px). Group with space and alignment before drawing a card border around anything. |
| **Precision product craft** (Linear, Stripe, Teenage Engineering) | Flat tonal surface stepping instead of glow/shadow; engineered precision in alignment, type weight, and physical radius. | Depth comes from `#FFFFFF` vs `#F6F6F7` planes and crisp hairlines, not shadows or gradients. |

---

## 2. Anatomy of LLM-coded SVG slop (exact failure modes)

Understanding **why** coding agents produce cheap visuals helps fresh agents catch the reflex before writing a line of markup.

### Four root causes

1. **Blind token prediction (no visual cortex).** Language models emit SVG markup one token at a time without seeing pixels, running collision detection, or solving 2D layout constraints (Siva Teja, 2026; David Mack / Presto Design SVG benchmark, 2025). When asked to draw a complex shape or diagram, they redraw rough approximate primitives rather than true geometry (Vectosolve, 2026).
2. **Distributional convergence.** With no explicit external referent or closed allowed list, models sample the safest statistical average of their training corpus (Anthropic; StrictThemes, 2026): rounded rectangles, thin uniform strokes, centered labels, arrow connectors, and generic SaaS widgets.
3. **Isolated per-element styling.** Coding agents choose radius, stroke, and grey for one element without checking its siblings, producing drifting greys, mismatched radii, and flat hierarchy across elements.
4. **The void-bridging reflex.** When instructed to "add visual weight" to a conceptual slide that has no dataset, photo, or real screenshot, agents panic at open space and invent a proxy diagram to occupy the empty column.

### Five exact structural failure modes (with Stamped post-mortems)

| Failure mode | Structural signature | Why it reads as AI slop | Real Stamped post-mortem |
|---|---|---|---|
| **1. Boxed-icon flowcharts** | Equal-sized rounded cards linked by inline arrows (`[Box A] -> [Box B] -> [Box C]`), each holding a 3-to-8-primitive mini-icon. | Zero proportional scale (every stage looks identical even when costs differ 10x), cartoon abstraction instead of plant reality, high border-to-data ratio. | **Overview deck v2, Slide 2 ("The problem"):** four equal rounded boxes (`Furnace -> Press -> Lab -> Orders`) with mini bars/dots inside each box and orange connector arrows. Visually busy yet encodes zero real values. |
| **2. Fake schematic UI cards** | Hand-coded SVG or HTML/CSS pretending to be a software interface: synthetic range sliders (`[ o---● ]`), fake `✓ Pass` chips, mock `Override`/`Approve` buttons, or decorative card chrome. | Violates Dieter Rams' honesty principle. Plant engineers and investors immediately spot pretend controls as vaporware or generated templates. | **Overview deck v2, Slide 4 ("How it runs"):** hand-coded `Proposed setpoint change` card with synthetic slider tracks, green `✓ Pass` ticks, and dead `Override` / `Approve` buttons. Looked like a Claude mockup instead of real engineering proof. |
| **3. Symbolic clipart** | Generic gears, shields, lightning bolts, sparkles, simplified factory silhouettes, or hand-coded `<rect>` machines standing in for real hardware. | Illustrates "generic tech" instead of Stamped's real forging presses, kilns, or heat exchangers. Low part precision next to authentic CAD drawings. | Any slide replacing `design-library/machines/anatomy/` with a few rectangles and triangles. |
| **4. Decorative node-and-wire / spaghetti curves** | Unquantified Bezier paths, glowing connector lines, swirling background waves, or tangled motion curves frozen on a small card. | Curves carry no mathematical coordinate meaning; they look like placeholder "AI architecture" graphics. | Freezing the 30-trace sweeping band from `V2VerificationBand.tsx` inside a narrow static slide box. |
| **5. Low-precision uniform geometry** | Same `1.5px` stroke, same `rx="8"` corners, identical box dimensions, and uniform gaps everywhere regardless of content importance. | Absence of design decisions. Real technical drawings and editorial grids vary weight, scale, and density to match real hierarchy. | Equal-width boxes and identical font weights across competing claims on the same slide. |

---

## 3. What to do instead (cold-start decision table)

When you are building a slide, one-pager, or section and need visual weight, **find the message type below and follow its recipe**. Do not invent a bespoke SVG.

| Message type (with example) | NEVER do this | DO THIS instead (pick one verified path) |
|---|---|---|
| **A. Conceptual / Problem / Mechanism**<br>*Example: "Every section runs well on its own, while the whole plant still loses money."* | 4-box flowchart with mini-icons and arrows (`[Furnace] -> [Press] -> [Lab] -> [Orders]`), OR pasting a raw real-plant photograph into a minimal CAD/data-mark presentation deck where photographic clutter clashes with architectural linework. | **Option 1 (default for static decks): Asymmetric editorial contrast ledger + verified light-mode CAD anatomy plate.** 6/6 or 7/5 grid. One side carries a stark 2-column contrast ledger (`Local target` vs `Plant consequence`) on open `#FFFFFF` with crisp `1px #E5E7EB` row rules. The opposite side frames one verified light-mode machine anatomy SVG from `design-library/machines/anatomy/` (such as `induction-heater` or `bogie-furnace`) inside a `#F6F6F7` architectural plate with a tight one-line engineering caption.<br>**Option 2 (for `stamped.work` web pages only): Real licensed plant photograph.** Full-bleed or wide editorial crop of a verified plant photo (`public/brand/v2/story-hot-bar.jpg`, `story-line.jpg`, `press-steel-hall.jpg`, checked in `docs/media-licenses.md`) where photographic drama belongs. Do not drop raw plant photos into minimal Stamped slide decks.<br>**Option 3: Programmatically computed quantitative graphic.** If real (or explicitly labelled illustrative) numbers exist, plot them mathematically to a calibrated axis with zero decorative boxes. |
| **B. Product workflow / Human-in-the-loop / Governance**<br>*Example: "The AI proposes. Your plant's own physics decides."* | Hand-coded SVG or HTML/CSS fake UI card with synthetic `[ o---● ]` sliders, `✓ Pass` pills, or fake `Override` / `Approve` buttons; generic `01-04` prose step lists; **stretching 3 to 5 sparse text rows across a giant `#F6F6F7` container to fill vertical height** (reads as an unstyled spreadsheet, not minimal design); one-edge coloured accent stripes (`border-left` > 1px) or nested white cards inside `#F6F6F7` plates. | **Option 1 (best for mechanism/verification slides when no live screenshot is supplied): Programmatically computed static-native verification plot.** Pair a taut header and top-line count strip (`30 evaluated`, `11 passed all limits`, `1 best for sign-off`) with a full-width `#F6F6F7` plate holding a script-generated calibrated plot (for example, 30 parallel proposal tracks meeting signed physical limit lines, where unsafe candidates stop at the limits, 11 safe candidates clear every signed limit into a `Best plant-wide gain` ranking station, and 1 `#F75440` orange best safe track continues to the sign-off gate) plus a compact bottom governance rule. **Positioning rule:** never frame a verification visual as 29 out of 30 proposals stopped by limits with only 1 clearing limits; always show multiple candidates clearing every signed limit and Stamped selecting the single best safe option for human sign-off.<br>**Option 2 (when available): Real, unmodified product screenshot** captured from the live Stamped app.<br>**Option 3 (compact records only): Tightly proportioned engineering specification ledger.** Only when the data itself fills the table naturally; never stretch 3 to 5 rows across a tall slide box. Keep `Azeret Mono` `tabular-nums` values with real units, plain text status words, and explicit `Example record` labelling. **Zero sliders, zero buttons, zero pill badges, zero left accent stripes.** |
| **C. Single-line proof / Case study**<br>*Example: "Overheating scrap cut by about 54% on one forging line."* | Stylized trend curves, fake sparklines, or blue-slate baseline bars. | **Monumental display figure + true-zero to-scale bar chart.** Display figure >= 80px in one column, to-scale horizontal bars in a `#F6F6F7` plate starting strictly at zero (`#0B0E11` obsidian baseline vs `#F75440` orange focal bar on light grounds), direct value labels, and a plain provenance strip underneath. |
| **D. Multi-metric results**<br>*Example: "40% less scrap, 30% less downtime, 15% efficiency, 20% energy, 20% delivery."* | Row of icon cards, pie charts, gauges, or animated count-ups. | **10x10 counted-mark grids + true-zero proportional bars** in a 2-row bento grid (Archetype C in section 5). 100 marks = 100%. State plain plant language (never chart jargon like "marks cut"). Include exact required source line: `Seen across plants using Stamped.` |
| **E. Cover / Hero / Closing** | Glowing orbs, gradient washes, generic 3D blobs, or small centred title with pills. | **Pure monumental typography** on `#0B0E11` obsidian (white text only, zero orange) or `#F75440` signal orange (white text >= 24px only), optionally paired with **one** authentic machine anatomy SVG recoloured white (cover) or (**`stamped.work` web pages only**) **one** real full-bleed plant photograph with solid/scrimmed figure-ground separation. |
| **F. Four-agent / capability overview** | Four custom icons drawn from `<rect>` and `<circle>` primitives, or generic Lucide icons in rounded squares. | **Four full-height `#F6F6F7` architectural plates** using the verified straight-mark SVG exports copied verbatim from `design-library/kit/vectors/` (`agent-process.svg`, `agent-quality.svg`, `agent-planning.svg`, `agent-maintenance.svg`) plus a full-width bottom anchor strip (Archetype D in section 5). When the columns would otherwise look hollow, give each agent plate a large labelled operational diagnostic (response curve with signed band, spec-limit drift strip, constraint Gantt, watch-limit wear bars), as on the finalized Dec 2026 engineering deck v5 Slide 2 (section 9a). |

**Note on live product screenshots:** This website repository stores brand photography and vector assets in `public/`, not live PNG screenshots of the operational product app. When a brief asks for a workflow or approval screen without attaching a real app capture, use **Option 1 (programmatically computed static-native verification plot)** or a tightly proportioned **Option 3 (engineering specification ledger)**. Never fake a software screen and never stretch 3 to 5 sparse rows across a giant grey box.

---

## 4. What carries visual weight (the 7 ranked primitives)

Ranked from largest structural anchor to sharpest analytical mark. Choose **one primary anchor** per frame and support it with at most one secondary layer. Never stack three competing anchors on one slide.

| Rank | Primitive | When to use | Verified repo source / spec |
|---|---|---|---|
| 1 | **Full-bleed structural grounds and bookends** | Cover, major chapter turn, or closing commitment. White carries most pages; obsidian `#0B0E11` holds 1 to 2 deliberate pauses; signal orange `#F75440` holds a short closing band or single call-to-action frame. | `styles/theme.css`, [`DESIGN.md`](../../DESIGN.md) section 2. On obsidian: white marks and text only (never orange). On orange: white text >= 24px only (buttons >= 14px weight 600). |
| 2 | **Architectural plates (`#F6F6F7`)** | Contains a chart, hardware drawing, verified agent mark, editorial ledger, or proof readout with clear plane mass and zero drop shadows. Creates tonal depth against `#FFFFFF`. Never wrap plain prose bullets in a plate with no data, table, or artifact, and never nest a white card inside a `#F6F6F7` plate. Use `#E5E7EB` for outer edges on `#FFFFFF`, and `rgba(11, 14, 17, 0.14)` / `#D1D5DB` for hairlines inside `#F6F6F7`. | `--brand-surface-container-low` (`#F6F6F7`). Match corner radii across sibling plates (`8px` or `12px` from token scale). |
| 3 | **Real machine anatomy drawings** | Where one physical machine strengthens the technical argument: what the twin models, where a sensor sits, or which stage loses yield. Gives immediate plant-floor specificity. | All 18 machines in `design-library/machines/anatomy/` (including `forging-press`, `rotary-kiln`, `heat-exchanger`, `control-cabinet`, `induction-heater`, `bogie-furnace`, `cooling-tower`, `steam-boiler`). Web-ready light + exploded SVGs in `public/brand/v2/machines/`. See section 4a. |
| 4 | **Counted-mark grids (10x10 = 100)** | Making a percentage, share, or reduction concrete and countable at a glance. Keep labels in plain plant language. | Pattern in `components/v2/home/FloorFigures.tsx`. Static decks use one clear state per grid (for example 60 obsidian + 40 orange removed on white) rather than overlapping transition frames. |
| 5 | **To-scale data bars and proportional strips** | Before/after proof, scrap or downtime deltas, and cross-plant comparisons. Always start from a true zero baseline so bar lengths tell the truth. | Canonical fills only: `#F75440` for the improved/featured value on light grounds; `#0B0E11` obsidian (or `#E5E7EB` plate with `#0B0E11` label) for the baseline. See section 7 on neutral discipline. |
| 6 | **Straight-mark diagnostic diagrams** | Showing what each agent inspects using repeatable, level, square-cornered geometry: deviation bars, lot inspection grids, 4-row press schedules, daily vibration bars rising to a limit line. | Editable SVG exports in `design-library/kit/vectors/` (`agent-process.svg`, `agent-quality.svg`, `agent-planning.svg`, `agent-maintenance.svg`, `furnace-run-grid.svg`, `investment-stacks.svg`, `order-schedule.svg`, `steel-structure.svg`). Source logic in `components/v2/agents/agent-marks.ts`. |
| 7 | **Plain typographic engineering specification ledger** | Proving human control, hard plant limits, contrast between section targets and whole-plant loss, or operational provenance without node-and-wire diagrams or fake UI widgets. Pure table rows, `1px #E5E7EB` rules on `#FFFFFF` (or `rgba(11, 14, 17, 0.14)` / `#D1D5DB` inside `#F6F6F7`), tabular numbers, physical units, and plain text status words. **Zero fake sliders, zero fake buttons, zero pill badges, zero checkboxes, zero mock window chrome, zero one-edge accent stripes, zero nested white cards.** | Type: Azeret Mono with `tabular-nums` for readings, units, timestamps, and IDs; Hanken Grotesk / DM Sans sentence case for labels. Label synthetic rows clearly as `Example record`. |

### 4a. Using real machine anatomy drawings with restraint

Stamped owns 18 detailed isometric machine SVGs (about 100 to 350 real parts each) in `design-library/machines/anatomy/`, plus web-ready light and exploded versions in `public/brand/v2/machines/`:

- **Verified public-site files:** `rotary-kiln-light.svg`, `heat-exchanger-light.svg`, `control-cabinet-light.svg`, `cooling-tower-light.svg`, and `exploded/` copies of `rotary-kiln.svg`, `heat-exchanger.svg`, and `control-cabinet.svg`. Note that `forging-press` lives in `design-library/machines/anatomy/forging-press/` (vector SVG, viewBox `0 0 760 620`) and as rendered WebP layers in `public/brand/v2/plant/`.
- **Bundle boundary:** Never import from `design-library/` into `public/`, `app/`, `components/`, or `lib/` on the live site. For external decks, PDFs, and print collateral, exporting or embedding SVGs from `design-library/machines/anatomy/` is allowed and encouraged.
- **Restraint cap:** At most **1 to 2 anatomy drawings per deck** (or per long web page, matching [`QUALITY_BAR.md`](QUALITY_BAR.md)). Never paste them onto every slide as filler or background wallpaper. Use one when the physical machine clarifies the point (for example, a forging press beside overheating scrap proof, or a rotary kiln beside thermal drift).
- **Light ground styling (`#FFFFFF` or `#F6F6F7`):** Use `assembled-light.svg` (or the `*-light.svg` files in `public/brand/v2/machines/`). Keep the single `#F75440` stroke on the sensor or component the twin reads, and **bump `stroke-width` from `0.6` to `1.4px` to `2.2px`** so the highlight stays legible when scaled onto a slide or screen. (The `public/brand/v2/machines/rotary-kiln-light.svg` copy already uses `2.2`.)
- **Obsidian ground styling (`#0B0E11`):** Both `assembled-light.svg` and `assembled-dark.svg` in `design-library/machines/anatomy/` bake an inline `stroke="#f75440"` accent and low-contrast structural strokes/fills. Before placing `assembled-dark.svg` on `#0B0E11`: (1) recolour inline `#f75440` strokes to `#FFFFFF` and lift the highlight sensor stroke to `1.6px` to `2.0px`; (2) lift dark-ground structural strokes to `0.9px` to `1.2px` at `#6B7280` or `rgba(255, 255, 255, 0.35)` so the machine reads crisply against obsidian; and (3) strip warm-red sensor fills (`#1c1517`, `#211a1c`) to neutral dark or transparent. (Similarly, `design-library/machines/anatomy/stamped.mjs` still specifies `--anatomy-lit: #F75440` and retired mono fonts; override both when generating new dark-ground assets.)

### 4b. Visual-mass budget for static frames

On a typical content slide (1920x1080 or 16:9):

- **Primary visual anchor:** ~35% to 55% of the live content area (excluding outer margins). Valid anchors are a data chart, counted-mark grid, verified agent plate, real anatomy SVG, real plant photo (**`stamped.work` web pages only**), real product screenshot, **or** a monumental typographic contrast / plain editorial specification ledger.
- **Text and headline column:** ~30% to 45% of the live content area, kept concise (one focal point, 3 to 4 hierarchy levels).
- **Active outer margin and intentional breathing room:** ~64px to 96px margins on 1920x1080; clear separation between headline block and main stage; **no empty hole wider than ~15% of frame height sitting between two separated blocks inside the same slide**.
- **Monumental typography exception:** Pure display type with no chart or photo is **explicitly strong** both on bookends (obsidian or orange ground, 2 to 3 monumental lines) and on conceptual white slides using **Archetype A/B with monumental display scale (48px to 64px+) and a crisp hairline-ruled ledger**. What is banned is a white slide carrying only a small timid heading and generic bullets.

---

## 5. Static canvas composition (decks, one-pagers, posters, PDFs)

### Ban on `justify-content: space-between` as vertical filler

Do **not** place `justify-content: space-between` on a full-height static slide wrapper (for example `height: 1080px; display: flex; flex-direction: column; justify-content: space-between;`). That CSS rule forces the headline to the ceiling, the data or footnote to the floor, and creates a dead void in the middle of the frame.

**Use this instead:**

1. Give the slide a fixed outer padding on the 4/8px scale (for example `64px 80px` or `64px 96px` at 1920x1080).
2. Place the header group (title + optional single-line standfirst) at the top with a tight inner gap (`8px` to `16px`). **Eyebrow discipline:** omit generic eyebrows (`The problem`, `How it runs`) when the headline already states the point. If a running section kicker is needed, set it quietly in `#5C6168` inside a consistent top chrome strip, never `#F75440`.
3. Give the main stage `flex: 1; min-height: 0;` with a deliberate top gap (`32px` to `48px`) so the **visual anchor itself fills the vertical height** (full-height `#F6F6F7` plate, scaled chart, editorial ledger, split grid, or anatomy drawing).
4. Pin any subtle source/provenance or footer bar at the bottom with a crisp `1px #E6E8EB` hairline (the kit's neutral rule; `#E5E7EB` is the website hairline) and `24px` top margin. Inside that footer bar, use an explicit balanced grid or equal gaps rather than bunching remaining items asymmetrically.

### Four positive layout archetypes (16:9 / 1920x1080)

Rotate archetypes across consecutive slides so no two adjacent slides share the same skeleton.

| Archetype | Column split | Best for | Structural rule |
|---|---|---|---|
| **A. 7/5 Architectural Split** | 7 cols primary visual plate (`#F6F6F7`), editorial ledger, or (`stamped.work` web pages only) real plant photo / 5 cols narrative and takeaways | Proof case, conceptual contrast ledger, machine anatomy beside an operational takeaway | Primary block runs full main-stage height. Narrative column aligns to a shared top baseline and separates points with `1px #E5E7EB` rules or `24px` to `32px` gaps. |
| **B. 5/7 Visual-First Split** | 5 cols monumental figure or concise headline / 7 cols data bar, plain engineering spec ledger, or schedule | Single-metric proof (for example scrap cut), signed limit ledger, or scheduling comparison | Reverses eye direction after Archetype A. Keep the hero metric or headline large enough (48px to 80px+) to anchor the left column, and either anchor a bottom governance/provenance strip (`1px` top rule + 1 concrete constraint line) at the lower baseline or align the left column vertically to the right-side visual mass so no >35% dead bottom-left quadrant sits empty. |
| **C. 2-Row Bento Plate Grid** | Row 1: two wide equal or 6/6 hero plates. Row 2: three narrower 4/4/4 plates (or 8/4) | Portfolio of results across plants (for example 2 counted-mark hero results + 3 proportional bar results) | Equal outer height, consistent `16px` or `24px` gutters, matching radii across every plate, shared text baseline across each row. |
| **D. 4-Plate Row + Bottom Anchor Strip** | 4 equal vertical `#F6F6F7` plates in one row + full-width bottom rule/strip | Four agents or four verified diagnostic views | Every plate runs the full height of the row with one verified diagnostic mark each (`design-library/kit/vectors/`). The bottom strip anchors cross-cutting context (for example energy or provenance). |

Bookends sit outside the four content archetypes: Cover on obsidian `#0B0E11` with pure white type and optional structural anatomy linework, and no white-out Stamped logo (section 9d); Close on signal orange `#F75440` with pure white type >= 24px and minimal next-step strip.

### Active negative space vs dead void test

Zoom the finished slide to 25%:

- **Pass:** Your eye jumps from the single focal mass to the supporting headline or takeaway in one beat. Margins form a steady calm frame around the work.
- **Fail:** Your eye drops into an unframed blank trough in the middle of the slide, or two small elements sit pinned to opposite walls looking stranded. Fix by scaling the primary anchor up, switching to a 7/5 or 5/7 full-height plate/ledger, or tightening the layout grid (never by inventing filler clipart).

### Ground cadence across a multi-page deck

Plan the full sequence before laying out slide 1:

- **Default:** `#FFFFFF` editorial white (roughly 60% to 75% of slides).
- **Structural pauses:** 1 to 2 `#0B0E11` obsidian slides per 7 to 10 slide deck (cover, problem pivot, or chapter divider). Keep all marks and text pure white on obsidian (never `#F75440`).
- **Closing commitment:** Optional single `#F75440` orange slide at the end (white text >= 24px only).
- **Rhythm rules:** Do not stack two identical dark or orange slides back to back unless marking a deliberate chapter break. Do not repeat the exact same layout archetype on adjacent content slides.

---

## 6. Medium translation (website vs static print / slides)

### Decision rule

> **A visual translates verbatim from `stamped.work` to a static surface ONLY if a single frozen frame carries the entire meaning with full legibility at normal reading distance.**

If the web visual depends on scroll scrubbing, camera movement, sequential fade-ins, hover states, or wide horizontal motion to separate overlapping elements, **do not screenshot or redraw it verbatim**. Translate its underlying claim into a static-native visual that obeys the Law of Earned Ink.

### Translation matrix

| Website visual / pattern | Status for static | Why | Static-native equivalent |
|---|---|---|---|
| Counted-mark grids (`FloorFigures.tsx`) | **Translates directly** | 100 discrete marks read immediately when frozen; colour alone separates baseline from change. | One crisp 10x10 (or 20x5) grid per metric showing final state + plain plant unit caption (avoid chart jargon like "marks"). |
| Straight-mark diagnostics (`agent-marks.ts`, `design-library/kit/vectors/`) | **Translates directly** | Level bars, held lots, 4-row schedules, and daily wear bars read without motion. | One verified vector export per `#F6F6F7` plate with sentence-case label and concrete numbers. |
| `#F6F6F7` architectural plates, discrete type scale, colour grounds | **Translates directly** | Structural geometry and type hierarchy are medium-independent. | Apply directly inside the 4 archetypes in section 5. |
| Static machine anatomy SVGs (`forging-press`, `rotary-kiln`, `heat-exchanger`, `control-cabinet`) | **Translates with stroke/colour adaptation** | Crisp vector geometry reads better in print/decks than WebP. | Bump light-ground highlight stroke from `0.6px` to `1.4px` to `2.2px`. Recolour inline `#F75440` to `#FFFFFF` on obsidian. Max 1 to 2 per deck. |
| 30-trace verification band (`V2VerificationBand.tsx`) | **MUST translate (never copy verbatim, never fake a UI card, and never stretch a sparse table)** | On the site, motion separates 30 sweeping proposals as they hit signed limit gates across a full-bleed band. Squeezed into a small card, 30 overlapping curves turn into spaghetti; replacing it with synthetic sliders/buttons triggers AI-slop failure mode #2; and stretching 4 sparse mono rows across a tall `#F6F6F7` box reads as an unstyled spreadsheet. *(Also note: the current live `V2VerificationBand.tsx` draws `#F75440` on obsidian, which is legacy pending Vinayak's call.)* | **Programmatically computed static-native verification plot:** Generate exact coordinates by script for 30 parallel horizontal proposal tracks meeting calibrated vertical signed-limit lines (`Thermal limit`, `Peak load limit`, `Cycle floor`) and a `Best plant-wide gain` ranking station: unsafe candidates stop cleanly at the signed limits (for example, 7 + 7 + 5 = 19 stopped), multiple safe candidates clear every limit (11 passed all limits), and 1 `#F75440` orange best safe track continues to the sign-off gate, paired with a compact 3-figure top count (`30 evaluated / 11 passed all limits / 1 best for sign-off`), an `Illustrative run` label, and a tight bottom governance rule. **Never frame the AI as having 29 out of 30 proposals rejected by limits.** |
| Scroll-scrubbed exploded assembly (`lib/plant/assembly.ts`) | **MUST translate** | Separation depends on scrub position. | Pick **one** clear still state: either the clean assembled machine SVG, or a labelled static exploded SVG from `public/brand/v2/machines/exploded/` with at most 4 short callouts. |
| Full-bleed hero video & real plant photography (`hero-film-1080.webm`, `story-hot-bar.jpg`) | **Medium-split (web vs. deck)** | Full-bleed real plant photography belongs on `stamped.work` (hero and editorial web chapters where photographic drama fits). Dropping raw plant photos into minimal Stamped presentation decks clashes with the deck's crisp architectural CAD and data-mark identity. | On web: sharp, wide, single-light-source real plant photograph with solid scrim/plate under text. In minimal static decks: replace raw plant photos with verified Stamped CAD anatomy drawings (`design-library/machines/anatomy/`), programmatically computed mathematical data graphics, or tight Swiss typographic architecture. |
| Stacked record sheets (`record-sheets.ts`) | **MUST translate** | On web, overlapping sheets straighten onto one shift clock during scroll. Frozen mid-stack they look messy and generated. | Clean aligned table or 4-column flat log comparison feeding one straight timeline bar. |
| Interactive tab / switcher panels | **MUST translate** | Readers cannot click a PDF slide. | Either pick the single strongest example (labelled as an example) or lay out 2 to 4 crisp side-by-side plates so all states read at once. |

---

## 7. Strict neutral and brand-token discipline

Every colour on a static canvas must come from the verified canonical palette in [`DESIGN.md`](../../DESIGN.md), [`brand-tokens.md`](brand-tokens.md), and `styles/theme.css`.

### Canonical neutral ramp (verified in repo)

| Token | Hex | Current repo role | Static bar / fill rule |
|---|---|---|---|
| `surface` | `#FFFFFF` | Primary light ground | Default page/slide canvas |
| `surface-plate` | `#F6F6F7` | Architectural plate | Inset containers, chart plates, ledger planes |
| `hairline` / `outline-variant` | `#E5E7EB` | Decorative 1px rule on `#FFFFFF` | Reserved strictly for hairlines on `#FFFFFF` grounds (1.24:1; never sole cue for controls). Can also serve as a soft receding chart track behind an obsidian/orange bar. |
| `hairline-on-plate` | `rgba(11, 14, 17, 0.14)` / `#D1D5DB` | Plate-interior 1px rule | Required for table dividers and rules inside `#F6F6F7` plates (where `#E5E7EB` vanishes). |
| `on-surface-variant` / `steel-muted` | `#475569` | Secondary text | Text and thin labels only (7.58:1 on white, 7.02:1 on `#F6F6F7`). **Do not use as a heavy filled comparison bar.** |
| `steel` / `outline` / `semantic-modelled` | `#334155` | Stronger outlines, modelled state, secondary ink | **See note below.** Do not use as a large filled baseline bar next to obsidian and orange on slides. |
| `obsidian` / `secondary` | `#0B0E11` | Primary ink, dark chapters | Headings, primary text, dark grounds, and **canonical dark baseline bars** on white/plate charts |

### Honest note on `#334155` and `#475569` (blue-slate tension)

Both `#334155` (`steel`, `outline`, `semantic-modelled`) and `#475569` (`on-surface-variant`, `steel-muted`) **are currently defined in `styles/theme.css`, `DESIGN.md`, and `docs/design/brand-tokens.md`**. However, both sit on Tailwind's cool blue-slate ramp (`slate-700` / `slate-600`). When `#334155` is painted as a thick **filled baseline bar** next to `#0B0E11` obsidian and `#F75440` orange on a white slide, it reads as an unfamiliar blue-grey that clashes with Stamped's crisp black/white/orange world.

**Checked on 30 Dec 2026:** the live website still renders `#475569` as secondary text and `#334155` in published articles. The library drawings and static-canvas guidance now use neutral greys. The website and its still recipe keep the live values until Vinayak decides whether to change the website (ADR-074).

1. **For filled comparison and baseline bars:** use **`#0B0E11` obsidian** (primary baseline) or **`#E5E7EB` hairline plate** with a crisp `#0B0E11` value label (receding track/reference bar), and `#F75440` signal orange for the improved or focal bar on light grounds. Do **not** fill wide baseline bars with `#334155`.
2. **Never invent unapproved Tailwind slates or grays:** `#1E293B`, `#0F172A`, `#64748B`, `#94A3B8`, `#CBD5E1`, `#F1F5F9`, `#F8FAFC`, and warm beige/cream grounds (`#FAFAF9`, `#F3F2EE`, `#F4F1EA`) are strictly prohibited on Stamped collateral.
3. **Use neutral greys in static collateral:** `#5C6168` for secondary text and labels (6.24:1 on white, 5.78:1 on `#F6F6F7`), `#3F4246` for stronger secondary ink and outlines. The website values above document only the live website.

### Web vs. 1920x1080 static slide typography split

Web viewports (1440px) and 1920x1080 static slides sit at different viewing distances and physical scales. Keep their type role boundaries explicit so slides remain legible from across a room without breaking web UI sizing:

| Role | Family | Web / UI (1440px viewport) | 1920x1080 Static Slides |
|---|---|---|---|
| Display / headings | **Hanken Grotesk** (400, 500, 600) | `>= 24px` (steps: `24, 28, 32, 40, 48, 56, 64, 80px`+) | `>= 28px` (steps: `28, 32, 40, 48, 64, 80, 96, 128, 160, 200, 240, 320px`) |
| Body / standfirsts / UI | **DM Sans** (400, 500) | `<= 20px` (steps: `12, 14, 16, 18, 20px`) | `20-28px` (steps: `20, 24, 28px`) |
| Telemetry / ledger cells | **Azeret Mono** (400, 500, 600; `tabular-nums`) | `12-16px` product telemetry & data | `20-24px` engineering ledger cells & tabular data |

Explicit 1920x1080 slide step list: `20, 24, 28, 32, 40, 48, 64, 80, 96, 128, 160, 240px`. Nothing on a slide is smaller than `20px`. Never let sibling roles sit within 2px of each other.

---

## 8. Mandatory full-size visual QA gate

Contact sheets and automated DOM/lint checks catch broken files, not broken design or AI slop. Before handing over **any** deck, one-pager, poster, PDF, or web page:

1. **Render every single frame individually at full reading size** (1920x1080 or 1280x720/1440x900 for desktop/slides; 390x844 or real phone viewports for mobile). Use `design-library/kit/tools/draw.mjs` for isolated drawings and `design-library/kit/tools/walk.mjs` for scrolling web pages, or export one PNG per slide.
2. **Inspect every individual full-size image with fresh eyes.** Never approve work solely from a miniature contact sheet or thumbnail strip.
3. **Run this 11-point defect sweep on every frame:**
   - **Earned Ink & Hard SVG compliance:** Pass all 5 falsifiable tests in section 1 (Source-Class, 20% Perturbation, Removal/Data-Ink, Proxy-Symbol, Typographic-Default). Flag and delete any boxed-icon flowchart, symbolic clipart, or fake UI card (sliders, `Pass` pills, mock `Approve`/`Override` buttons in SVG or CSS).
   - **Mid-canvas dead voids:** Is there an accidental empty band between ceiling-pinned text and floor-pinned visuals?
   - **Horizontal spacing rhythm & footer/metadata row alignment:** Inspect every footer, header, caption, and metadata row across the full frame width. Are items distributed on a deliberate, balanced grid with even rhythm, or are some items bunched together on one side with an orphaned label stranded on the other? *(Check this specifically after any copy edit deletes an item from a multi-item row; recompute the grid columns or redistribute spacing evenly instead of leaving `justify-content: space-between` unbalanced.)*
   - **Focal dominance and 25% squint:** Does one anchor clearly win? Are there 3 to 4 distinct hierarchy levels?
   - **Neutral and pairing discipline:** Any blue-slate greys, including filled baseline bars, any `#F75440` sitting on `#0B0E11`, any small white text (< 24px) on `#F75440`?
   - **Medium translation:** Does any squeezed motion graphic look tangled or unreadable when frozen?
   - **Stroke and anatomy legibility:** Are highlighted strokes on light anatomy SVGs bumped to `1.4px` to `2.2px`? On `#0B0E11` obsidian, are structural strokes lifted to `0.9-1.2px` (`#6B7280` or `rgba(255,255,255,0.35)`), highlight strokes lifted to `1.6-2.0px` `#FFFFFF`, and warm-red fills (`#1c1517`, `#211a1c`) stripped?
   - **Clipping, baselines, hairlines, and 4/8px spacing:** Any clipped labels, `overflow: hidden` truncation, orphan words in headlines, misaligned sibling baselines, cramped edges, `#E5E7EB` hairlines vanishing inside `#F6F6F7` plates (must use `rgba(11, 14, 17, 0.14)` / `#D1D5DB`), or one-edge accent stripes / nested white cards? Verify margins, padding, and gaps sit on the 4/8px spacing scale (plus explicit slide steps `40px` or `72px` when used).
   - **Type and eyebrow discipline:** Match the medium table in section 7 (Web: Hanken Grotesk >= 24px, DM Sans <= 20px; 1920x1080 Slides: Hanken Grotesk >= 28px, DM Sans 20-28px, Azeret Mono 18-24px ledger cells, slide sizes `20, 24, 28, 32, 40, 48, 64, 80, 96, 128, 160, 200, 240, 320px`, the list the build enforces), no sibling roles within 2px, body measure 45 to 75ch, and zero generic `#F75440` eyebrows when the headline already states the point.
   - **Truth and provenance:** Do counted marks match the stated number? Are example data labelled as examples? Do approved plant figures keep the exact wording and source line ("Seen across plants using Stamped.") from `lib/content/v2-home.ts`?
   - **Deck richness, palette, cover and mascot (section 9):** Any hollow column or plate holding only text or one small icon? Any pasted product screenshot, internal mode name (`Ask`, `Live actions`, `Simulate`) or demo plant name? Any blue or green mark or blue-slate grey on a deck? Any white-out Stamped logo on a dark cover? More than one mascot, or a mascot over text or data? Customer shop names repeated on whole-plant overview slides?
   - **Aesthetic Craft Gate (Portfolio Bar):** Passing structural checks is necessary but not sufficient. Ask honestly: *"Would a senior designer at Pentagram or Linear put this exact slide in their portfolio?"* Never ship a slide that stretches 3 to 5 sparse text rows across a giant `#F6F6F7` container like an unstyled spreadsheet, leaves a large unanchored half-column void, or pastes a raw plant photograph onto a minimal CAD/data-mark deck. If a frame fails this bar, redesign it before delivery.

---

## 9. Owner review lessons from the Dec 2026 engineering deck (v2 to v5, 28 Dec 2026)

**Approved reference:** the finalized Dec 2026 automotive engineering walkthrough deck (private `stamped-external` PR #332, v5 `cd1ed255`). Vinayak reviewed it across four rounds. Treat v5 as the concrete example of the visual richness, native product-UI rebuilds, strict orange, ink and neutral palette, cover treatment, and mascot placement he expects on Stamped decks.

| Version | Commit | What Vinayak's review changed |
|---|---|---|
| v1 / v2 | `5f699edf` / `b1f54578` | First build, then a small polish. Vinayak found v2 too sparse and too basic, with too much empty space, especially in the agent columns. |
| v3 | `d905e6e4` | White Stamped logo removed from the cover. Old "Good enough stays" slide removed. "One world model" agent cards made much bigger and fuller. "Inside the twin" given more visual depth. New "Agents at work" slide added. Finding card rebuilt from the real product card. Product surfaces rebuilt natively in HTML/CSS/SVG instead of screenshots. |
| v4 | `8e9a9ddd`, `c3eaca7a` | All blue and green taken from the product UI replaced with Stamped orange, ink and neutral greys. Slide 2 made whole-plant (shop trio strip removed, `Line A / Line B / Line C`, `Active line`, `Critical asset`). Official mascot added to the "Agents at work" header. Planning Gantt bars moved clear of the line labels. |
| v5 | `cd1ed255` | One copy fix on "Fits your systems" after independent review. Slides 1 to 8 and 10 are pixel-identical to v4. |

### 9a. Visual richness: minimal does not mean sparse

Vinayak's words on v2: the design felt "very empty, as if nothing is going on", and the agent columns were "pretty empty". He asked for visuals that are "much bigger" so the page does not feel empty, and for the design to "feel like something is going on".

**Do:**
- Give every agent, feature or capability column a real operational visual that fills its plate, drawn large enough to read from the back of a room. On v5 Slide 2 ("One world model") each of the four agent plates carries its own labelled diagnostic: a Process response curve with the signed band and `Now` vs `Proposed (signed)` markers, a Quality drift strip across lots with `Passing lots` and `Drift flagged` marks against the spec limit, a Planning constraint Gantt across `Line A`, `Line B` and `Line C` with `Constraint` and `Resequenced` jobs, and a Maintenance wear bar trend rising from `Healthy run` toward the watch limit and the `Planned fix` window.
- Tie the columns together with one shared band above them. v5 Slide 2 runs one continuous modelled signal across the whole plant, with crisp dotted signal-tap connectors dropping into each agent plate.
- Give each plate a header row (agent name plus a small state chip) and a footer row (scope label plus state label) so the plate reads as a working instrument, not a caption box.
- Add depth to architecture slides with product-style detail: source-format chips (`OPC`, `ERP`, `LAB`, `kWh`, `CSV`), a small shared-core dynamics trace, and modelled read-out bars (v5 Slide 3, "Inside the twin").
- Keep every added element informational. Fuller does not mean cluttered, and generous margins stay.

**Do not:**
- Leave bare text paragraphs or one small icon inside a large bordered or grey plate.
- Fill space with invented decoration. Richness comes from Earned Ink (section 1): real data graphics, verified anatomy drawings, faithful product-surface rebuilds (9b), and typographic structure.
- Read this as a licence to pack every slide. Slides Vinayak called good in v2 ("Across your plants", "Five benefits", "Fits your systems") stayed close to their v2 form. Match the density to the slide's job, and never let a column or plate look hollow.

### 9b. Product surfaces are rebuilt natively, never pasted as screenshots

When a deck or static artifact shows a Stamped product surface, **rebuild it natively in HTML/CSS/SVG from the live product UI's own component structure and tokens** (`Stamped-Energy/stamped`, for example the structured finding card, the approval view, the Q&A and agent blocks, and the scenario and twin views). Do not paste raster screenshots or photos of the product: they go soft in PDF export and clash with crisp vector type.

Faithful rebuilds in v5:
- **Finding card** (Slide 5, "Checked before approval"): status chip `Needs a decision`, agent and shop line, `Prescribed change` against the `Signed limits band`, `Expected result · Modelled`, the `Driven by` and `Evidence` lines, the `Noticed / Proposed / Waiting / Measuring / Verdict` lifecycle strip, and the `Approve / Comment / Override` actions, captioned `Illustrative finding card`.
- **Root cause across shops** (Slide 4): the cause chain as ranked record chips (`1 Lubrication pressure log`, `2 Coil batch sheet`) ending on the flagged cause.
- **Plain questions, answered from your records** (Slide 4): the question in plain words, the answer, and an evidence chip naming the records behind it.
- **Big calls, tried on the twin first** (Slide 4): `Option A · Keep plan` beside `Option B · Swap order` with scrap and energy bars, and the preferred option marked.
- **Recommendations that learn** (Slide 4): the five-stage lifecycle strip with the current stage in orange.
- **Miniature finding card** (Slide 9, "Fits your systems"): stage 04 of the systems diagram is a small native finding card.

**Keep off customer-facing slides:** internal product mode names (`Ask`, `Live actions`, `Simulate`), the product's app chrome and navigation, and the fictional demo plant's names and numbers. Label rebuilt surfaces in plain words and caption example data as illustrative.

**How this fits the Hard SVG rule (section 1):** the ban on fake schematic UI cards still stands for UI that an agent invents to fill space (synthetic sliders, made-up `Pass` pills, mock controls with no real component behind them). A faithful rebuild of a real product component, keeping its structure, labels, proportions and hairlines, and recoloured to the deck palette in 9c, is a real artifact reference, not a proxy symbol. If you cannot point to the product component you rebuilt, it is invented UI and stays banned.

### 9c. Deck and static collateral palette: zero blue or green

The live product UI uses blue for constraint (`#1D4ED8`) and green for verified (`#25774F`), plus blue-slate greys. Vinayak does not want those accents in decks. When you rebuild product surfaces for a deck, one-pager or PDF, translate every state into Stamped's own palette.

| Product UI source (v3 deck) | Deck translation (v4 / v5) | Used for |
|---|---|---|
| Constraint blue `#1D4ED8`, tint `#EFF6FF`, border `#93C5FD` | `#0B0E11` ink, tint `#EEEFF1`, border `#9BA0A6` | `Constraint` badge, constraint labels, Gantt constraint fills |
| Verified green `#25774F`, tint `#E8F5EE`, border `#86EFAC` | `#C2361F` deep orange text, tint `#FFF2F0`, border `#FBB4AB` | `Preferred` badge, verified marks |
| Blue-slate `#334155`, `#475569`, `#5B6676` | `#3F4246`, `#575B60`, `#5C6168` | Secondary text, muted labels |
| Blue-slate borders and tints `#CBD5E1`, `#CDD2D9`, `#F1F5F9`, `#F8FAFC`, rule `#E5E7EB` | `#D6D8DC`, `#EEEFF1`, `#F6F6F7`, rule `#E6E8EB` | Chip borders, inset tints, hairlines |

Full deck palette: `#F75440` signal orange, `#C2361F` for small orange text, soft orange tints `#FFF2F0` and `#FBB4AB`, `#0B0E11` obsidian ink, true neutral greys `#3F4246`, `#575B60`, `#5C6168`, `#727272`, `#9BA0A6`, `#D6D8DC`, `#E6E8EB`, `#EEEFF1`, `#F6F6F7`, and `#FFFFFF`.

**Do not** leave blue or green strokes, fills, badges, chips, chart bars or text anywhere in a deck, including blue-tinted darks inside CAD drawings. The pairing rule stays: never put `#F75440` orange on `#0B0E11` obsidian. The v5 cover uses monochrome white and grey linework and a white and grey signed-limits telemetry strip. This rule covers decks and static collateral. It does not change the product UI's own semantic colours.

### 9d. Cover logo: no white-out Stamped logo on dark covers

Vinayak asked for the white Stamped logo on the v2 cover to go. The dark cover could stay, or become light if that worked better. v5 keeps the obsidian cover, anchored by the white and grey CAD forging press, the display headline, a hairline top bar and the monochrome telemetry strip, with no logo at all.

- **Dark obsidian cover:** no Stamped logo. Do not place a white-out logo there.
- **Light cover:** the authentic `#F75440` orange Stamped mark is fine.
- **Orange closing slide:** the white mark on `#F75440` is fine (v5 Slide 10).
- **Content slides:** the small orange mark in the bottom-left footer stays (v5 Slides 2 to 9).

### 9e. The Stamped mascot on agent and product-story slides

v5 places the official Stamped mascot once, at the top right of the "Agents at work" header, as crisp inline SVG at `112px` by `112px`. Its fills are `#F75440` orange, `#0B0E11` ink and white only.

- Use the official mascot geometry (`StampedMascot.tsx`, or `design-library/mascot/`), inline as SVG, never a raster export and never a redraw.
- Style it strictly in `#F75440`, `#0B0E11` and white. No blue or green.
- One mascot per slide or view, anchored cleanly in the header or a band, with clear space around it. Never overlap text, charts or data (see `design-library/mascot/README.md`).
- Use it where the slide is about the agents or the product story. Do not repeat it as decoration across the deck.

### 9f. Whole-plant restraint on shop names

Vinayak asked to cut repeated `Press / Weld cell / Furnace` mentions across slides. Name the customer's shops where the slide is concrete about them (the cover, "Inside the twin", and the "Across your plants" matrix), and do not repeat the trio on every slide.

- On whole-plant overview slides, use general labels: `Line A / Line B / Line C`, `Active line`, `Critical asset`. v5 Slide 2 dropped the `Press -> Weld cell -> Furnace -> Meters` strip and the `Press line` and `Press & die` chips.
- When you relabel a chart, recheck that bars and labels do not collide. v4 needed a follow-up commit (`c3eaca7a`) to move the Planning Gantt bars clear of the new `Line A / B / C` labels.

### 9g. Quick check for decks

1. Does every column or plate carry a real, large operational visual, with no hollow text boxes?
2. Is every product surface a native rebuild of a real component, with no screenshots, no internal mode names and no demo plant names?
3. Are there zero blue or green marks, and zero blue-slate greys, across all slides?
4. Is the dark cover free of any logo, and is orange never on obsidian?
5. Is there at most one mascot, in orange, ink and white, clear of text and data?
6. Are customer shop names kept to the concrete slides, with overview slides at whole-plant level?

---

## 10. Research sources

- **LLM SVG and blind spatial generation:** Siva Teja, *Why AI agents can't draw SVG (and what to do instead)* (https://dev.to/msteja/why-ai-agents-cant-draw-svg-and-what-to-do-instead-1ci); David Mack, *Why Graphic Design Is Hard for Large Language Models* and Presto Design SVG benchmark (https://davidmack.medium.com/why-graphic-design-is-hard-for-large-language-models-64ee67c4309c, https://github.com/Presto-design/svg-benchmark); Vectosolve, *Can Claude Vectorize Images?* (https://vectosolve.com/blog/can-claude-vectorize-images).
- **AI UI slop and distributional convergence:** Andrian / StrictThemes, *AI slop in UI: the tells, and how to check for them* (https://strictthemes.com/guides/ai-slop-ui-tells/); Anthropic, *Improving frontend design through Skills* (https://claude.com/resources/articles/improving-frontend-design-through-skills).
- **Information design and visual integrity:** Edward Tufte principles via Chartbuddy (https://chartbuddy.io/blog/tuftes-principles-for-graphical-integrity) and `tufte-viz` (https://github.com/pjsny/tufte-viz); Jacques Bertin, *Semiology of Graphics* (1967) visual variables overview (https://www.researchgate.net/publication/317266613_Visual_Variables).
- **Grid systems, typography, and industrial honesty:** Josef Müller-Brockmann / Swiss Style overview (https://www.thegraphicdesignschool.com/design-history/swiss-style-movement/); Dieter Rams, *Ten Principles for Good Design* (https://en.wikipedia.org/wiki/Dieter_Rams); Teenage Engineering hardware craft (https://abduzeedo.com/teenage-engineering-masterclass-product-design); Stripe / Linear craft & function (https://www.figma.com/blog/stripe-sessions-linear-figma/).
- **Perceptual clarity and operational definition analogy:** Gestalt Prägnanz / good figure (https://jakobnielsenphd.substack.com/p/gestalt-principles); Raph Koster, *Theory of Fun* / game design formalization (https://www.raphkoster.com/2025/11/03/game-design-is-simple-actually/).
