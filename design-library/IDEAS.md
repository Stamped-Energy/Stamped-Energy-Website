# Ideas: what to make, and how to show it

Read this before you design anything. It is a place to choose from, so that you never start from a blank page or repeat the same three layouts.

1. Find what you are making in **Recipes**. It gives an order that works.
2. For each part, find what you need to say in **Ways to say it** and look at two or three pictures before you choose.
3. Print the one you picked with `node design-library/collateral/stamped.mjs show <name>` and put your own words, machine and numbers in it.

Browse everything with pictures and a search box: open [`collateral/previews/index.html`](collateral/previews/index.html). In the terminal: `stamped.mjs ideas "late defect"`.

The example titles show how long and how plain a line should be. This library is for design: take the actual words from the copy guide (see [`START_HERE.md`](START_HERE.md)).

## Pictures that never go in

The owner's words for these are "generic, sloppy AI". Anyone could put them in any deck, because they show nothing real.

| Never | Use instead |
|---|---|
| A small block machine (`stamped:icon`) used as the picture | One large `stamped:machine` drawing, three or four in a row at most, or a count: `plant-shops`, `hour-by-hour` |
| A part, machine, factory or person drawn from boxes and circles | One of the 78 drawings (`stamped.mjs art`), or the client's own drawing or photograph, used with their consent |
| A drawn phone or laptop with a small chart inside | The product screen itself, large: `action-card`, `ask-thread` |
| Steps in a circle, a flywheel, arrows from box to box | A real case moving through time: `one-clock`, `then-now`, `lot-passport` |
| Icons over three short lines | One number, or one chart |
| A smooth curve with no readings on it | The readings: `scatter`, `hour-by-hour`, `trend-event` |

**The test:** cover the title. If the picture could belong to any company, take it out. If you can count something in it, name the machine or read a real record, it can stay. No picture is better than a generic one.

## Ways to say it

Every name is a pattern with a picture in [`collateral/previews/patterns/`](collateral/previews/patterns/). The [full list](collateral/patterns/README.md) says when each one is wrong.

| You want them to think | Try first | Or |
|---|---|---|
| "That is exactly our problem" | `strings` `made-found` `one-number` | `counted` `two-voices` |
| "It costs more than I thought" | `part-cost` `in-other-units` `loss-bridge` | `stack` `fill-in` |
| "The cause was there all along" | `hour-by-hour` `one-clock` | `strings` `trend-event` `sheets` `chain` |
| "We can already do better" | `gap` `scatter` | `spread` `heat` |
| "I see where to begin" | `pareto` `line-map` | `heat` `plant-shops` |
| "I understand how it works" | `one-clock` `made-found` | `definition` |
| "It is safe, and it stays ours" | `limits` `stays-yours` | `limits-lines` `question` |
| "I believe the model" | `question` `pairs` | `chain` `definition` |
| "I can picture my team using it" | `action-card` `ask-thread` | `decision-queue` `shift-brief` `then-now` |
| "They know our kind of plant" | `machine-notes` `line-map` | `machine-large` `hour-by-hour` |
| "It keeps my promises to customers" | `order-route` `family-tree` | `lot-passport` `queue` |
| "It worked" | `pairs` `two-bars` | `slope` `trend-event` `score-list` `number-row` |
| "The numbers make sense" | `price-lines` `payback` | `options` `queue` |
| "How is this different?" | `us-table` | `two-voices` |
| "I know what happens next" | `weeks` `one-ask` | `team` |
| Nothing: they need to breathe | `big-line` | `machine-large` |

## Recipes

Orders that work. Leave out what you have nothing true to say about.

### Decks

| Deck | Order |
|---|---|
| First meeting, 20 minutes | cover, `made-found`, `one-clock`, `fill-in` (do the sum together), `action-card`, `stays-yours` if they ask who is in charge, `one-ask` |
| Engineers, one hour | cover, `line-map`, `strings`, `machine-notes`, `one-clock`, `scatter`, `question`, `limits`, `action-card`, `weeks` |
| Plant head or owner, 10 minutes | cover, `one-number`, `loss-bridge`, `then-now`, `payback`, `options`, `one-ask` |
| Planning and dispatch | cover, `order-route`, `queue`, `family-tree`, `action-card`, `one-ask` |
| Survey findings | cover, `score-list`, `heat`, `pareto`, `chain`, `gap`, `options`, `weeks` |
| Monthly review | `score-list`, `trend-event`, `pairs`, `action-card` that worked, one that did not, `weeks` |
| Investors | cover, `big-line`, `made-found`, `one-clock`, `two-bars` with the measured result, `team`, ask |
| Conference talk | `big-line` on black, `one-number`, `two-voices`, one long story told with `trend-event`, `gap`, `big-line`. Few words, no agenda |
| Training for operators | `shift-brief`, `action-card`, `stays-yours` |
| Hiring | `big-line`, `machine-large`, a real problem as `scatter`, `team`, `one-ask` |

### Documents

| Document | Start from | Add when useful |
|---|---|---|
| Proposal | `new proposal` | `line-map` for scope, `options`, `payback` if they gave you the saving |
| Quotation | `new quotation` | |
| Survey report, technical note | `new note` | `chain`, `heat`, `pareto` |
| Weekly or monthly review | `new review` | `slope`, `action-card` |
| Case study | `new case-study` | `trend-event`, |
| One-pager | `new one-pager` | |
| Datasheet for engineers or IT | `new datasheet` | a ruled table for failure cases |
| Letter, consent request | `new letter` | |
| Brochure | `new brochure` | `plant-shops`, `machine-large` |
| Policy, checklist, operating steps | `new note` | A ruled list with one action on each line |

### Everything else

| Making | Start from | What makes it work |
|---|---|---|
| Campaign or event page | `new landing` | For an event, give the day, hall and stall. If the hall is not known yet, leave the placeholder and build with `--draft`: never invent one. One audience and one action. Five to eight sections, no two alike in a row |
| A page on stamped.work | [`WEB_SECTIONS.md`](WEB_SECTIONS.md) | Use the live section before you build one |
| Product screen or demo | The `stamped` repository | `action-card`, `ask-thread`, `shift-brief` and `lot-passport` show the shapes; that repository has the real parts |
| Newsletter, announcement | `new email` | One story, one link. It must make sense with pictures off |
| LinkedIn post, carousel, story, cover | `new posts` | One idea, read at a third of its size. Hook, thing, proof, use, ask |
| Film: launch, explainer, field story | `new film` | See Films, below |
| Business card, flyer, poster, sticker | `new print` | Say it from two metres away |
| Stall: roll-up, back wall, badge | `new print` | Message above chest height, one machine. `new print stall.html standee badge` copies only those formats |

## One idea, many formats

The idea stays; the amount of it changes. "The records already knew":

| Where | How much of it |
|---|---|
| Film | Records slide on to one line one at a time, the marked hour appears, cut |
| Deck | `one-clock` with five records, and a sentence in the head |
| Document | `one-clock` with five records, a caption, and what we do not know |
| Web | The live `PlugInScene`: the reader moves the records themselves |
| Carousel card | Three records and one line |
| Poster | Three records, three huge words |
| Email | `trend-event` and four sentences |

If you must shrink the text to fit, you are carrying too much of the idea.

## Combining

- **One pattern leads a view.** A chart and a sentence is one view. A chart, a table and a screen is three.
- **Change the kind each time.** Words, then a picture, then a number, then a screen. Two tables in a row put people to sleep.
- **Go large, then quiet.** Follow a dense slide with `big-line` or `one-number`.
- **One story, one plant, one set of numbers** from beginning to end. Do not show paint in one slide and pumps in the next.
- **Use their industry.** Swap the machine, the defect and the unit. The patterns are drawn for casting, gears, paint, cement and forging to show how.
- **Give each view a title that states the finding.** "It is weld cell 3, and it is at night", not "Rejects by shift". `show` prints an example with each pattern.
- **Orange answers one question: where do I look?** One thing in a view. If the best run and today's gap are both orange, neither is.

## Films

One HTML page, one shot in each section. Open it in a browser to watch, `build` for a storyboard, `film` for the video.

| Shot | Use it for | Marks |
|---|---|---|
| Hook on black | The first three seconds: a fact they recognise, no logo | `data-words` |
| Machine with a label | Where we are | `data-push`, `.lower` with `data-in` |
| Number | The size of it | `data-count` |
| Chart | The proof | `data-wipe` |
| Question and answer | The product | `data-type`, then `data-in` |
| Quote | A person, with their consent | `data-words`, name after |
| Process | How it works | `steps`, each with its own `data-in`, 0.4 s apart |
| End card on orange | One line, name, address | `data-words`, `data-in` |

- **Lengths:** post 15 to 30 s, stall loop 20 s with no speech, explainer 60 to 90 s.
- **Stall loop:** five shots, no speech. End on the first picture again, so the join does not show and people can arrive at any moment.
- **Time to read:** three words a second, plus one second. If you cannot read it aloud twice, hold it longer.
- **Movement has a job.** It shows order, change or where to look. One thing moves at a time. Shots cut; no fades, spins or bounces.
- **Phones:** put `data-format="story"` or `"square"` on every shot.
- **Sound:** write it to work with none. The kit makes silent video; add voice or music in an editor, only with a licence for it.

## Drawings you can call by name

`stamped.mjs art` lists all of them, and [`art.jpg`](collateral/previews/art.jpg) shows them.

| Kind | Count | Use |
|---|---|---|
| `stamped:machine/<name>/light` or `/dark` | 18 | One machine, large. Detailed |
| `stamped:icon/<name>` with `/focus` `/quiet` `/dark` | 49 | As icons only: 64px or smaller, beside words. Never the picture in a deck, post, page or print; the build refuses it |
| `stamped:drawing/<name>` | 5 | The website's plant drawings. Put them wide |
| `stamped:mascot/<pose>` | 6 | Light moments. Never near a fault, money or a result |

The command also gives the crop for each large machine and says what its orange part is. Read that before you label it.

The 18 detailed machines cover forging, heat treatment, machining, moulding and utilities. There is none for die casting, gear cutting, paint, welding, raw mill or silo; the full list is under "To be drawn" in [`machines/README.md`](machines/README.md). If a machine is missing, use the client's own photograph with their consent, a count, or plain `steps`. Never fill the gap with a small block machine.

## When nothing fits

1. Write the sentence the view must prove.
2. Find what in the plant already looks like it: a chart recorder, a gauge, a load card, a shift clock, a tally on a wall.
3. Draw it from real numbers, with the parts and charts here. If you need a new chart, add it to `charts.js` so the next person has it.
4. Check it against the rules in [`START_HERE.md`](START_HERE.md), and at phone size.
5. Would it still make sense with another company's logo on it? Then it is not finished.
6. If it worked, add it to `collateral/patterns/` with what it says, when to use it and when not. Run `stamped.mjs gallery`.

## Signs of a weak design

Three equal boxes with an icon in each. A grid of cards. A big title over an empty half. Grey plates round everything. Icons that stand for nothing. A dashboard with ten numbers. A chart with no message. The same layout twice. Words a competitor could say. If you see one, go back to **Ways to say it**.
