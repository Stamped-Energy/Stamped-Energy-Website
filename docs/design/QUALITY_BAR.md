# Stamped quality bar

> Making a deck or a client document? Use [`design-library/collateral/`](../../design-library/collateral/README.md) instead; it already carries the parts of this file that apply.

Read this before you design, write or build anything for Stamped. It describes the look the owner approved on 24 December 2026 and how to reach it again. `DESIGN.md` holds the tokens. This file holds the judgement. [`STATIC_CANVAS_AND_VISUAL_WEIGHT.md`](STATIC_CANVAS_AND_VISUAL_WEIGHT.md) holds the Law of Earned Ink, the 5 falsifiable anti-slop tests, the Hard SVG Rule for Agents, the cold-start "What to do instead" decision table, the positive visual-weight kit, static deck and one-pager composition rules, and medium translation guidance. [`design-library/kit/`](../../design-library/kit/README.md) holds approved frames, starter files and preview tools.

**No generic pictures (owner, 30 Dec 2026).** Never invent a part, machine, phone, cycle or flowchart from boxes and circles. Cover the title: if the picture could belong to any company, take it out. The list is in [`IDEAS.md`](../../design-library/IDEAS.md#pictures-that-never-go-in).

## The feeling

A plant head should feel that people who know factories made this. The page is calm and white, the type is large, and there is one orange. Each screen carries one idea, drawn with marks that can be counted. It should look like the work of a good studio, and never like a template.

## Seven tests

Work is ready when every answer is yes.

1. **One idea.** Can you say what this screen shows in one short sentence?
2. **Specific to a plant.** Would the picture be wrong on another company's site? If it would fit a bank or a chat app, redraw it.
3. **Made of something real.** Does it start from an object or document that plant people use: a chart recorder, a string-line schedule, a layout drawing, a steel sample, a turned flange?
4. **Detail that rewards a second look.** Can the marks be counted, and do the counts agree with the words?
5. **Motion that explains.** If you froze the animation, would the reader lose part of the meaning? If they would not, remove the motion.
6. **Large enough.** Does the picture own its screen? Small drawings in the middle of white space look unfinished.
7. **Few words.** Can any sentence go?

## Choosing the picture

Start with the document or object people already argue over, then draw that.

| To show | Draw | Where it lives |
|---|---|---|
| Scattered plant data | Six loose sheets, one over another, each set out the way that record is kept. Each is straightened into its own row, then opens out along one shift clock | `components/v2/home/record-sheets.ts` |
| A world model | A forge line put together like an exploded drawing: foundation, frame, working parts, pipework, fittings | `lib/plant/assembly.ts` |
| A scheduling choice | A string-line chart, one line per order | `components/v2/home/decisions/order.ts` |
| A setting inside limits | A grid of runs, filled where parts are sound. The trial moves straight up, then straight across | `components/v2/home/decisions/settings.ts` |
| A change of material | Steel grains under a microscope and a hardness gauge | `components/v2/home/decisions/material.ts` |
| An investment | Forty-eight trays stacked at five stages, moving from one stack to the next | `components/v2/home/decisions/equipment.ts` |
| A plan being reworked | Four machine rows. One job slides along, then straight up to another press | `components/v2/agents/agent-marks.ts` |
| A lot under inspection | Forty-eight parts, five of which slide out along their own row | `components/v2/agents/agent-marks.ts` |
| A bearing wearing | One bar a day, climbing in a straight line to a limit, with the days ahead left open | `components/v2/agents/agent-marks.ts` |
| Drift through a line | A bundle of traces, one per billet, leaving its limits | `components/v2/platform/DriftScene.tsx` |
| Proposals against limits | Thirty traces meeting four sets of limits. Several pass them all, and the best of those is signed | `components/v2/home/V2VerificationBand.tsx` |
| A result | A hundred counted marks that rearrange, with the share that changes in orange | `components/v2/home/FloorFigures.tsx` |

Use a different kind of picture for each section. The isometric machines are one tool among many: at most two scenes on a page (and at most 1 to 2 anatomy drawings per static deck), and never as wallpaper. Do not reuse a picture on another page.

**Static canvases (decks, one-pagers, PDFs):** not every row above translates verbatim when frozen. Counted-mark grids and straight-mark diagnostics translate directly; motion-dependent pieces such as the 30-trace verification band (`V2VerificationBand.tsx`), scroll-scrubbed exploded assemblies, stacked record sheets, and hero video MUST be translated into static-native equivalents. For physical verification mechanisms, build a programmatically computed static-native data graphic (such as a calibrated 30-track verification and ranking plot with zero fake UI controls showing unsafe candidates stopped at signed limits, multiple safe candidates clearing every limit such as `11 passed all limits`, and `1` best safe option selected for human sign-off; never frame the AI as having 29 of 30 proposals rejected by limits) rather than stretching 3 to 5 sparse text rows across a tall `#F6F6F7` box. Keep raw real-plant photographs on `stamped.work`, not dropped into minimal CAD/data-mark presentation decks. See [`STATIC_CANVAS_AND_VISUAL_WEIGHT.md`](STATIC_CANVAS_AND_VISUAL_WEIGHT.md) sections 3, 6, and 8.

**Deck richness and palette (Vinayak, 28 Dec 2026):** minimal does not mean sparse. Every agent or feature column carries a large, real operational visual, never bare text in an empty plate. Product surfaces are rebuilt natively in HTML/CSS/SVG from the real product components, not pasted as screenshots. Decks use only orange, ink, neutral greys and white, with zero blue or green. Dark covers carry no white-out Stamped logo. The official mascot appears at most once on an agent or product-story slide, in orange, ink and white. Whole-plant overview slides use general line labels instead of repeating the customer's shop names. The approved reference is the finalized Dec 2026 engineering deck (v5 `cd1ed255`); see [`STATIC_CANVAS_AND_VISUAL_WEIGHT.md`](STATIC_CANVAS_AND_VISUAL_WEIGHT.md) section 9.

## Motion

- Scroll drives the story. The section is tall and the stage inside it is sticky. Readers can stop or go back at any point.
- Things keep their identity. A mark on a paper record travels to its own time on the clock. A tray leaves one queue and joins the next. Avoid cutting from one picture to another when the parts can move there.
- Let the picture answer the movement. When a job lands, its neighbours make room.
- Mark a position with something that measures it, such as a straight bar along the ruler. Plain dots joined by a thick line look generic.
- Stagger by a small amount so the eye can follow one item. Ease with `smootherstep`.
- Give the camera a reason to move: follow the work, then draw back to show the whole.
- When a surface changes role, clear it. Records fade as they become the floor.
- A floor has no edge. It fades into the page, and shadows hold the machines down.
- Moving work keeps to the open aisle. It never passes under a machine, and it stops where something is done to it.
- Movement shows cause: a cart arrives, the press closes, the billet comes away shorter.
- Let parts arrive warm and cool to ink. Orange always means "look here".
- Idle movement is slow and small. No bouncing, no particles, no dots running along lines.
- With reduced motion, show finished still pictures through `restSteps` or `restAt`.

## True to the shop floor

A plant head forgives a plain picture and never forgives a wrong one.

- **Check the process.** Each drawing must survive a question from the engineer who runs it. Pearlite and ferrite follow the cooling rate, so a steel picture about tempering cannot show them changing.
- **Check the order of work.** Heat, press, harden, temper, check, dispatch. A forging does not quench before it is hardened.
- **Count the marks.** If the page says 10%, ten marks in a hundred change. If it says 20% more orders on time, 75 becomes 90.
- **Keep one story straight.** Lot 3307 stops at 11:40 everywhere. The picture, its caption and the text beside it must agree.
- **Match the photograph to the industry.** A cement works has a preheater tower. A chemical works has columns. Look at the picture, not at its file name.
- **The right person signs.** Process changes go to the process engineer. The shift lead gets checks to make on the floor.

## Made by people, not generated

The owner reviewed the pictures one by one on 24 December 2026. This is what they said, and it settles any argument about style.

| The owner liked | The owner called it AI generated |
|---|---|
| The hundred counted marks in the results | A contour map with a wandering path |
| The traces meeting the limits: several pass, and the best is signed | A floor plan with small detailed machines |
| | Loose tilted papers with handwriting |
| | Small detailed diagrams inside a white card, shrunk to fit a phone |

What follows from that:

| Do | Avoid |
|---|---|
| Straight lines, square corners, level and upright movement | Random curves, wavy contours, tilts that are never put straight |
| One kind of mark, repeated, where each one counts something you can name | Many small ornamental details |
| Say what a mark is: "Each square is one tray." | A pattern with no unit |
| Black marks, thin rules and one orange, edge to edge | Cards, shadows, hatching, dashed ghosts |
| Let marks slide in straight lines to their next place | Floating, swaying, lifting with a shadow |
| Set words in the site's own type | Handwriting faces and imitation paper |
| Lay the drawing out again for a phone, with fewer and larger marks | Scaling the desktop drawing down |

The traces in the limits scene are curved and the owner likes them. They earn it, because each line is one proposal and the limits cut it. Do not take that as leave to add curves elsewhere.

Do not imitate a hand-made look. An earlier pass added handwriting, paper and torn schedules to look human, and it looked more generated than before.

## Layout and type

- White ground, `#F6F6F7` plates (using `rgba(11, 14, 17, 0.14)` / `#D1D5DB` for hairlines inside `#F6F6F7` and reserving `#E5E7EB` strictly for `#FFFFFF` grounds), obsidian for one or two dark chapters. Never use a coloured accent stripe on one edge of a card, row, or callout (`border-left` / `border-right` > 1px), and never nest a white card inside a `#F6F6F7` plate for emphasis. Emphasise a focal row using ink weight/contrast (`#0B0E11` vs `#475569`), horizontal rules, or a single `#C2361F` / `#F75440` label or numeral. Omit generic eyebrows (`The problem`, `How it runs`) when the headline already states the point; if a running section kicker is needed, set it quietly in `#475569` inside a consistent top chrome strip, never `#F75440`. On `#F75440` orange fills, white text only: primary buttons >= 14px weight 600 (brand exception), full orange bands/footer >= 24px (3.33:1 WCAG large text). No small white text on orange, and no dark/obsidian text or buttons on orange. **DO NOT put `#F75440` orange on top of `#0B0E11` black or obsidian.** Even though that pair passes WCAG at 5.80:1, the brand pairing rule disallows it. Use orange on white, white on orange, or white on black.
- Headlines in Hanken Grotesk 500, tight, broken by hand into good lines. Body in DM Sans, about 45 characters wide.
- **Scroll-led scenes are for what nobody should miss.** On Home that is the records, the world model, the four agents and the results. Every other scene on Home is one screen tall and plays by itself with `usePlayer`, quickly: about five seconds a part, or four for a scene that plays once.
- A reader can choose a part in either kind. A timed scene keeps the part they chose, a scroll-led one scrolls to it. No pause buttons. Reduced motion shows finished pictures and keeps the choice.
- **Every page except Home is fully scroll-led.** The machines on the Agents page only go together: scrolling back up never takes them apart (`keep` in `useTrack`).
- Start every scene with something already on show. An empty stage looks broken.
- Two pieces of text never share a place while they change over. The first is gone before the second arrives.
- A headline stays clear of the drawing at 1280 by 720 and 1366 by 768, the common laptop sizes, as well as at 1440.
- Body copy is 16 pixels or more, supporting labels 14 or more.
- One headline, one picture, one line of supporting text. If a side column fills up with options, show one option at a time and give the picture the full width.
- Photographs are real plants, sharp and wide, with one light source. Never use generated people.

## Words

- Plain British English as spoken on a shop floor. Short sentences that say what happens.
- No em dashes, no "not X, it's Y", no slogans that could belong to anyone.
- Say "scrap", "good parts", "shift", "lot", "changeover".
- Example content is labelled as an example.
- **Figures:** the approved list is in `lib/content/v2-home.ts`. By Vinayak's call on 25 December 2026, all five results are actual results, shown with "Seen across plants using Stamped." None of them should be labelled as a target. Home has one source line for the whole row, and the Agents page shows no source line under it.

## What gets rejected

Uppercase mono labels above headings, generic `#F75440` eyebrows when the headline already states the point, numbered sections used as decoration, grids of equal cards, one-edge coloured accent stripes (`border-left` / `border-right` > 1px), white cards nested inside `#F6F6F7` plates, fade-up on everything, fake live data, glows and gradients, thin childish line drawings, grids of identical icons, squiggles in place of words, handwriting faces, tilted paper, contour maps, rounded boxes standing in for machines, boxed-icon flowcharts (`Furnace -> Press -> Lab -> Orders`), fake schematic UI cards (synthetic sliders, `Pass` pills, mock `Approve`/`Override` buttons in SVG or CSS), symbolic clipart, bar pairs beside every option, and any picture that appears twice.

## Before you say it is done

1. Look at each scene at five or more scroll positions, at 1440 and 820 pixels wide, and on phones at 360 by 640, 360 by 704 and 393 by 745 (what is left of a real screen after the browser bars), with `design-library/kit/tools/walk.mjs`. Most faults are in the middle of a movement. Check the first screen at 1366 by 768 too.
2. Check with reduced motion on.
3. Run the 5 falsifiable Earned Ink tests and Hard SVG check in [`STATIC_CANVAS_AND_VISUAL_WEIGHT.md`](STATIC_CANVAS_AND_VISUAL_WEIGHT.md) section 1, verify balanced horizontal spacing rhythm across every footer and metadata row (especially after copy edits remove an item), and inspect every rendered page, slide or section at full reading size. Never approve static work from a miniature contact sheet alone.
4. Compare it with the approved frames in `design-library/kit/reference/`.
5. Check that no label touches a line, leaves the drawing or falls below 11 pixels.
6. Run the build, the type check and `node design-library/scripts/check-bundle-isolation.mjs`.
7. Record new decisions in `DECISIONS.md` and new sources in `docs/media-licenses.md`.
