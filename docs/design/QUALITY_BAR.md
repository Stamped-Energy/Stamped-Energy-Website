# Stamped quality bar

Read this before you design, write or build anything for Stamped. It describes the look the owner approved on 24 December 2026 and how to reach it again. `DESIGN.md` holds the tokens. This file holds the judgement. [`design-library/kit/`](../../design-library/kit/README.md) holds approved frames, starter files and preview tools.

## The feeling

A plant head should feel that people who know factories made this. The page is calm and white, the type is large, and there is one orange. Each screen carries one idea, drawn with the detail of a real engineering document. It should look like the work of a good studio, and never like a template.

## Seven tests

Work is ready when every answer is yes.

1. **One idea.** Can you say what this screen shows in one short sentence?
2. **Specific to a plant.** Would the picture be wrong on another company's site? If it would fit a bank or a chat app, redraw it.
3. **Made of something real.** Does it start from an object or document that plant people use: a chart recorder, a string-line schedule, a layout drawing, a steel sample, a turned flange?
4. **Detail that rewards a second look.** Are there ticks, bolt holes, tray counts and grain boundaries, all of them believable?
5. **Motion that explains.** If you froze the animation, would the reader lose part of the meaning? If they would not, remove the motion.
6. **Large enough.** Does the picture own its screen? Small drawings in the middle of white space look unfinished.
7. **Few words.** Can any sentence go?

## Choosing the picture

Start with the document or object people already argue over, then draw that.

| To show | Draw | Where it lives |
|---|---|---|
| Scattered plant data | Six loose paper records on one shift clock | `components/v2/home/record-sheets.ts` |
| A world model | A forge line put together part by part | `lib/plant/assembly.ts` |
| A scheduling choice | A string-line chart, one line per order | `components/v2/home/decisions/order.ts` |
| A setting inside limits | A contour map read by a crosshair, with the contour of equal results moving as it goes | `components/v2/home/decisions/settings.ts` |
| A change of material | Steel grains under a microscope and a hardness gauge | `components/v2/home/decisions/material.ts` |
| An investment | The plant layout from above, with trays queueing | `components/v2/home/decisions/equipment.ts` |
| A plan being reworked | A shift plan: one job lifted off a stopped press and set down on another | `components/v2/agents/agent-marks.ts` |
| A lot under inspection | Flanges with a bore and bolt holes, passed by a gauge | `components/v2/agents/agent-marks.ts` |
| A bearing wearing | A vibration spectrum with shaft and bearing peaks named | `components/v2/agents/agent-marks.ts` |
| Drift through a line | A bundle of traces, one per billet, leaving its limits | `components/v2/platform/DriftScene.tsx` |
| Proposals against limits | Four change slips checked by hand, three refused with a reason, one signed | `components/v2/home/V2VerificationBand.tsx` |
| A result | The record that would prove it: a scrap tally, a machine run strip, an output chart, a half-hour meter, a dispatch register | `components/v2/home/result-figures.ts` |

Use a different kind of picture for each section. The isometric machines are one tool among many: at most two scenes on a page, and never as wallpaper. Do not reuse a picture on another page.

## Motion

- Scroll drives the story. The section is tall and the stage inside it is sticky. Readers can stop or go back at any point.
- Things keep their identity. A mark on a paper record travels to its own time on the clock. A tray leaves one queue and joins the next. Avoid cutting from one picture to another when the parts can move there.
- Let the picture answer the movement. When a setting moves, the map around it changes too. When a job lands, its neighbours make room.
- Mark a position with something that measures it, such as a crosshair with hairlines to both rulers. Plain dots joined by a thick line look generic.
- Stagger by a small amount so the eye can follow one item. Ease with `smootherstep`.
- Give the camera a reason to move: follow the work, then draw back to show the whole.
- When a surface changes role, clear it. Records fade as they become the floor.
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

## Made by hand, not generated

The owner's hardest note on an earlier version was that some pictures and movements felt AI generated. These are the signs, and what to do about each.

| It looks generated when | Do this |
|---|---|
| A grid of identical shapes stands for a number | Draw the record that would prove the number, and make the count true in it |
| A sine wave stands for a reading | Use `wander()` from `decisions/brush.ts`, and think about what the machine does: a heater hunts, then climbs fast and cools slowly |
| Squiggles stand for writing | Write real words in the handwriting face, the ones a shift in charge would write |
| Every trace looks alike | Give each record its own marks: blocks for stops, bars for energy, points for lab results |
| Everything sits in a white card with a big soft shadow and round corners | Use the page itself, or paper with square corners and a thin edge |
| Every label is a pill | Use a ruled line, a tag with square corners or a note in the margin |
| Bundled curves flow from left to right | Show the decision itself: who proposed it, which limit it broke, who signed |
| All parts are the same size, angle and spacing | Let each differ by a little, from a fixed `chance(i)` so it never flickers |
| Things dissolve into each other | Slide one sheet over another, strike a number out, write the new one beside it |

Handwriting (Kalam, `font-hand`) is only for what a person would write: register entries, corrections, ticks and a short note. Blue ink `#1E2F55` for the plant, orange for the change. Printed parts of a form stay in the body face. Never use it for headings, buttons or body copy.

## Layout and type

- White ground, `#F6F6F7` plates, obsidian for one or two dark chapters. Orange fills carry white text only.
- Headlines in Hanken Grotesk 500, tight, broken by hand into good lines. Body in DM Sans, about 45 characters wide.
- Start every scene with something already moving. An empty stage at the top of a scroll looks broken.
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
- **Figures:** the approved list is in `lib/content/v2-home.ts`. A figure that has not been measured carries `target: true` and is shown as our target, never under "Seen across plants using Stamped."

## What gets rejected

Uppercase mono labels above headings, numbered sections used as decoration, grids of equal cards, fade-up on everything, fake live data, glows and gradients, thin childish line drawings, grids of identical icons, squiggles in place of words, rounded boxes standing in for machines, bar pairs beside every option, tabs and timers that drive the story, and any picture that appears twice.

## Before you say it is done

1. Look at each scene at five or more scroll positions, at 1440 and 390 pixels wide, with `design-library/kit/tools/walk.mjs`. Most faults are in the middle of a movement. Check the first screen at 1366 by 768 too.
2. Check with reduced motion on.
3. Compare it with the approved frames in `design-library/kit/reference/`.
4. Check that no label touches a line, leaves the drawing or falls below 11 pixels.
5. Run the build, the type check and `node design-library/scripts/check-bundle-isolation.mjs`.
6. Record new decisions in `DECISIONS.md` and new sources in `docs/media-licenses.md`.
