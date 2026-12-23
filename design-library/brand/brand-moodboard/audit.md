# Stamped design-doc audit (Phase 1)

Compiled 21 Dec 2026, about 01:40 IST, by Design. Read from the repos at these heads:
- Stamped-Energy/stamped, origin/main at ab0f7657 (13 Dec 2026, 15:41 IST)
- Stamped-Energy/stamped-external, origin/main at 1523d8fb (20 Dec 2026, 01:06 IST). The local checkout at /workspace/stamped-external is 539 commits behind and has no design/living-digital-twin or brochure/ folder on disk, so every external file below was read with git show from origin/main.

Extracted copies of the docs are in _audit/prod/ and _audit/ext/. Brochure PDFs, VeriCut sheets and twin stills are in _audit/extfiles/.

## 1. Where the design docs are

### Stamped-Energy/stamped (product)
| Path | Last commit | State / what it is |
| --- | --- | --- |
| docs/product-shape/DESIGN.md | 5dac7c75, 8 Dec 2026 | **Authoritative visual system.** "Stamped Industrial Workbench", status Finalised 7 December 2026. Scope: product UI and stamped.work. |
| ui/DESIGN.md | 9499fb27, 6 Dec 2026 | 5-line pointer: visual reference is docs/product-shape/DESIGN.md, pages are in the blueprint. |
| docs/product-shape/STAMPED_PRODUCT_UI_UX_BLUEPRINT.md | dafb207e, 8 Dec 2026 | Finalised source of truth for the product interface (7 Dec 2026): IA, shell, pages, workflows, on-screen words. 1,413 lines. |
| ui/app/src/styles/tokens.css | 35212926, 7 Dec 2026 | Live hex and font tokens. Header says next/font injects DM Sans and Spline Sans Mono (still under the old variable names --font-geist / --font-geist-mono). |
| docs/superpowers/plans/2026-12-07-design-system-adoption.md | 35212926, 7 Dec 2026 | Adoption plan for the 7 Dec system. Says "the token file wins where the long doc still mentions a retired rule". |
| docs/product-shape/UI-NOW.md | 1dcf247a, 12 Dec 2026 | Map of the UI as built on 6 Dec. **Lags:** still describes oxblood bottleneck and amber warning/stale. |
| docs/product-shape/SHAPE.md | da2b3392, 6 Dec 2026 | Product shape: one plant, one shell, one queue, one write path (Commit). |
| docs/product-shape/design-iter-3/* | 76586222, 6 Dec 2026 | Iteration 3 decisions, contrast, product map. |
| ui/app/FOUNDATION.md | 6acfd416, 12 Dec 2026 | App foundation notes. |
| ui/docs/PRODUCT.md | 862bd30f, 13 Dec 2026 | Product lock for UI revamp v2.1. |
| ui/twin-prototype/kit/README.md, ui/twin-prototype/docs/* | 1 Dec 2026 | Twin kit and critiques. |
| docs/design/critique-r1..r8, round-6..8 | Dec 2026 | Critique rounds and implemented notes. |

Note: Vinayak remembered the design doc as "inside a product shape folder inside ui". On main it sits at **docs/product-shape/DESIGN.md**, and ui/DESIGN.md points to it.

### Stamped-Energy/stamped-external (brand, print, decks)
| Path | Last commit | State / what it is |
| --- | --- | --- |
| design/README.md | e49fbff7, 7 Dec 2026 | Index. Says brand lives in design/, and names design-system.md as canonical. |
| design/design-system.md | e49fbff7, 7 Dec 2026 | Industrial Workbench, "canonical as of 7 Dec 2026". Same body as stamped docs/product-shape/DESIGN.md except: no explicit "no single-side accent borders" principle row, weaker border wording, top bar says "Needs a person" (product doc says "Action Queue"), and sticker sheets "not in this repo yet". |
| design/stamped-tokens.yaml | e49fbff7, 7 Dec 2026 | Machine-readable Workbench tokens. |
| design/stamped-design-system.md | e49fbff7, 7 Dec 2026 | **Superseded** Sep 2026 website/deck record: Space Grotesk, Inter, green-tinted paper #f7faf5. Says shipped brochures and decks built from it are unchanged. |
| design/operational-ui-design.md | e49fbff7, 7 Dec 2026 | **Superseded** operations-console v1.0 (7 Oct 2026). |
| design/living-digital-twin/README.md | e49fbff7, 7 Dec 2026 | Approved 2.5D isometric twin standard (29 Nov 2026), updated to the 7 Dec colour grammar. Notes the checked-in stills predate the 7 Dec grammar. |
| design/product-ui/PRODUCT_UI_SPEC.md | e49fbff7, 7 Dec 2026 | Product UI spec, status "proposal". |
| site/DESIGN.md | e49fbff7, 7 Dec 2026 | Architecture docs site, Workbench tokens, DM Sans. |
| brand-type-specimens/README.md and v2/ | 5b015991, 7 Dec 2026 | 15 type trios compared before DM Sans was adopted. Historical. |
| brochure/README.md, brochure/source/README.md | 25df56b8, 8 Dec 2026 | Brochure v8 build notes. v8 PDF last changed 6069443a, 7 Dec 2026. |
| brochure/old-versions/brochure-principles.md | 3e6f569c, 8 Dec 2026 | Brochure writing principles, 3 Dec 2026 (in old-versions but still the written brochure rules). |
| brochure/old-versions/ref/INDEX.md | 3e6f569c, 8 Dec 2026 | Brochure reference library incl. VeriCut; "patterns locked into Stamped v3" still say Geist Light display. |
| copy/POSITIONING_PREFERENCES.md | 0e7d6ebd, 4 Dec 2026 | **Authoritative positioning preferences**, incl. section 6 Visuals. |
| copy/STAMPED_COPY_GUIDE.md | 34facf7c, 16 Dec 2026 | **Authoritative copy guide.** |
| copy/STAMPED.md | 13914357, 12 Dec 2026 | Company briefing; guide wins on disagreement. |
| copy/TECH_PITCH.md | 34facf7c, 16 Dec 2026 | 40-second investor tech pitch, finalised 16 Dec 2026. |

### Local /workspace/design/stamped/
| Path | Modified (IST) | State |
| --- | --- | --- |
| workbench-ds/DESIGN-SYSTEM.md | 10 Dec 2026 (copy time) | Local copy of the Workbench system, but an **earlier draft**: no "Finalised" status line and no "No single-side accent borders" principle. Use the repo copy instead. |
| design-system.md | 10 Dec 2026 (copy time) | **Stale.** "Last updated 3 Nov 2026", describes the "Plant Handbook" system and points at old repos. |
| stamped-work-theme.md | 10 Dec 2026 (copy time) | **Stale.** Written 23 Oct 2026 from an old website branch; itself warns its DESIGN.md still says "Stamped Energy". |
| digital-twin/ | missing locally | Lives in stamped-external design/living-digital-twin/ (and ui/twin-prototype/kit in stamped). Local twin renders also in twin-kit/renders/. |
| brochure/ | missing locally | Lives in stamped-external brochure/ (v8 PDF and share PDF, source, old-versions with VeriCut reference sheets). |
| new-website/ | 21 Dec 2026 00:42 | Forgis-inspired dark website hero concept (v10), 1920x1080 and 4K. |
| hackathon-banner/ | 21 Dec 2026 00:59 | "OPEN LOOP" banner v16, final per Vinayak. README still mentions a "CLOSE THE LOOP" stamp that Vinayak asked to remove. |
| business-card/ | 14 Dec 2026 17:17 | Revision 2 minimal card, DM Sans + Spline Sans Mono, orange only in the mark. |

## 2. What is locked or aligned
- **Fonts:** DM Sans (display, headings, body, labels) and Spline Sans Mono (machine codes, tags, timestamps, numbers, tabular-nums). They replace Geist and Space Grotesk. Brochure v8 embeds only DM Sans and Spline Sans Mono (checked with pdffonts). Product tokens.css loads both.
- **Palette:** warm stone canvas #FAFAF9, white cards, ink #202020, secondary #5F5F5C, muted #71716B, hairline #E4E4E2. Accent orange #F75440 (hover #E23F2B), white text on orange, small orange text #C2361F. Constraint cobalt #1D4ED8 (dark #60A5FA). Green #25774F only for the verified "Improved" verdict. Red #D0312D only for stops and faults. Slate #334155 for modelled values. No amber or yellow.
- **Dark marketing bands:** deep gunmetal-slate #0F1419 / #161D24 is reserved for high-contrast marketing anchor bands on stamped.work. Product UI stays light.
- **Shape and motion:** 1px hairlines on all four sides, no single-side accent bars, no shadows on static cards, radii 4/6/8px, motion 120ms state change and 180ms surface enter, reduced motion to 0ms. No gradients, glows, pulsing dots, glass.
- **Mascot (DESIGN.md section 7):** one per view; never on data; never stands in for a state colour; stays in its own brand colours; respects reduced motion; no robot clip-art, sparkles or generic AI icons. Positioning preferences add: feature the circular coral mascot where Ask appears.
- **2.5D isometric twin:** approved 29 Nov 2026 as the standard for twins and product visuals. Clay-grey machines in true 30 degree isometric on a white floor, dashed zones, thin flow arrows, colour only for state, drawn from a layout spec JSON. Since 7 Dec its colours follow the Workbench grammar.
- **Visuals (positioning preferences section 6):** real product screens and real plant footage; strongest image is a real line revealed as its twin; no neon, HUD glow, glowing circuit boards, bokeh or stock hard-hat-at-sunset shots; one-word step lists only inside diagrams.
- **Copy:** category line and tagline "AI for plant operations". Company line (4 Dec): "Stamped finds what could run better in your plant, recommends improvements and tests them before the line changes." British and Indian spelling, no em dashes. Say "world models", never "ML" models. Trust line "The AI proposes. Your plant's own physics decides." with the approval line "Your team approves each change, and the ones that prove themselves keep running inside your limits."
- **Brochure rules (brochure-principles.md):** 30-second scan test, headlines carry the story, outcome then proof, one job per page, three reading speeds, close on one concrete next step, no invented numbers.

## 3. Conflicts and lag
1. **Headline drift.** The OPEN LOOP banner and the dark new-website hero both use "Turn plant data into action." Positioning preferences list "Turn plant data into action." as a previous hero (14 Oct 2026); the current public line is the 4 Dec company line. The Design profile also still names "Turn plant data into action" as the H1. Needs a decision from Vinayak or Positioning before website or brochure work.
2. **Old fonts still referenced.** design/stamped-design-system.md (Space Grotesk, Inter) and brochure ref INDEX "Geist Light display" are superseded but still in the repo. Brochure source still ships Geist, Space Grotesk, Source Sans and Source Serif font files next to the Workbench fonts. Local design-system.md and stamped-work-theme.md are stale.
3. **Light Workbench vs dark Forgis-style hero.** The system allows dark gunmetal only as marketing anchor bands, while the new-website hero is full-bleed dark macro photography with floating translucent top bar and pinpoint telemetry labels. That is a direction to test, not yet a system rule. The hero also uses a stock Pexels CNC photo, while positioning asks for real plant footage.
4. **Twin stills use the old palette.** The checked-in Line A "furnace bottleneck" still shows the furnace in coral/red, an amber "Constraint" tag and green flow arrows, which the 7 Dec grammar replaced (constraint cobalt, flows ink/grey, no amber). The README says to re-render. The press-shop render in twin-kit also shows a yellow constraint tag.
5. **Product UI lag.** UI-NOW.md (as built 6 Dec) still describes oxblood bottleneck and amber warnings. The pr292 product screenshots show a desktop-style "File Edit View Settings Help" menu bar, which ui/docs/PRODUCT.md lists as something to replace with a utility menu.
6. **Two copies of the system drift.** stamped-external design/design-system.md is slightly behind stamped docs/product-shape/DESIGN.md (side-border rule, "Needs a person" vs "Action Queue").
7. **Brochure copy vs positioning.** Brochure v8 page 4 says "Nothing is written to the machine from here." Positioning preferences reject hard "never writes" style lines in public copy. Page 3 uses a stock photo of a worker in an orange hard hat and hi-vis vest, close to the banned stock hard-hat look.
8. **Product vs marketing tone.** Product docs are calm, dense and operational. Forgis-style marketing leans on manifesto headlines ("Forging the next industrial revolution" style) and cinematic dark imagery. Stamped research on Forgis (18 Dec) advises against borrowing Forgis's manifesto tone and "autonomous / closed loop" language, because the plant team approves each change.
9. **Hackathon banner README** still describes the removed "CLOSE THE LOOP" stamp.
