# Decks and documents

One command makes a finished Stamped deck or document, checks it and exports it. You edit words, numbers and which layouts to use. You should rarely need new CSS.

```
node design-library/collateral/stamped.mjs new deck work/acme/walkthrough.html
node design-library/collateral/stamped.mjs build work/acme/walkthrough.html
```

`build` writes `dist/<name>/` beside your file: one HTML file that opens anywhere, a PDF, a picture of every page, a contact sheet and `report.txt`. It needs Node 22 or later and Chrome, Edge or Playwright's Chromium. Nothing to install. Set `CHROME` if it cannot find your browser.

**This repository is public. Keep client work out of it.** Make the file in the private `stamped-external` repository and run this command from there.

## How to work

1. **Write the headlines first.** Read in order, they should tell the whole story. One message per slide, in the plant's own words.
2. **Pick a layout for each message** from the table below. Do not use the same one twice in a row. Most client decks need 7 to 10 slides, not all 15.
3. **Fill it with the client's own machines, records and numbers.** Mark anything made up as illustrative.
4. **Build, then fix every error.** `look` lines are for you to judge.
5. **Open every page picture at full size.** Ask: what do I see first? Is anything cramped, stranded or thin? Would I be glad to send this?

Previews: [deck](previews/deck.jpg), [proposal](previews/proposal.jpg), [one-pager](previews/one-pager.jpg), [case study](previews/case-study.jpg), [note](previews/note.jpg).

## Deck layouts (`starters/deck.html`)

| `data-layout` | Use it to say | What carries it |
|---|---|---|
| `cover-dark` | Who this is for, in a room | Machine on black. No logo |
| `cover-light` | The same, when it will be emailed | Machine on white, orange mark |
| `statement` | The problem, in one sentence | Very large type, three short reasons |
| `route` | Where a loss starts and where it is found | One figure, 1,000 counted squares and the process steps. The best second slide when you know their number |
| `agents` | What the four agents do | Four large working charts |
| `machine` | What we read, and from where | One machine and a ruled list |
| `check` | Why a change is safe | 30 tried fixes against limits, and one finding |
| `surfaces` | What the team will use | Three product screens |
| `matrix` | What each agent does in each shop | A full table |
| `results` | What plants have seen | 100 counted squares and four figures |
| `proof` | One result, in depth | One huge number and two bars |
| `compare` | Today against with Stamped | A table with one tinted column. In a first meeting, make that column the questions you want to ask |
| `plan` | When things happen | A week-by-week chart and its decision points |
| `price` | What it costs | One total and the lines that make it |
| `close` | What to do next | Three steps on orange |

A usual order is cover, `route` or `statement`, `agents`, `check`, `proof` or `results`, `machine`, `plan`, `close`. Add `price` when they have asked.

## Documents

| Starter | Pages | It must answer |
|---|---|---|
| `proposal` | 5 | Page 1: what, how long, how much, valid until when. Then scope, method, plan, cost and sign-off |
| `one-pager` | 1 | What Stamped does, what it is worth, how to start |
| `case-study` | 2 | The result first, then the story |
| `note` | 1 or more | The answer, the evidence, what is still unknown, who does what next |

If the client also gets a deck, do not repeat its slides in the proposal: replace the method page with something new. Fees and terms need a founder's agreement.

One `<section class="page">` is one printed page. Text does not flow to the next page by itself. If `build` says something is cut off, shorten it or add a page.

## Parts (`parts.css`)

| Class | What it is |
|---|---|
| `head` | Slide title and one line under it |
| `stage` with `c2` `c3` `c4` `c57` `c75` | Columns. `c57` is five parts to seven |
| `plate`, `panel` | Grey block for a chart; outlined white block for a product screen. Never put one inside the other |
| `rows`, `rows wide` | Ruled list. The normal way to set points |
| `steps` | Sequence with a rule above each step. Use this instead of boxes and arrows |
| `table`, with `us`, `r`, `total` | Table, with a highlighted column, right-aligned figures and a total row. The build adds up ₹ rows; give a line that repeats a sum the class `subtotal`. Add `tall` to fill a slide |
| `finding`, `ask`, `life`, `actions` | Product screens, as they look in the real product. Change the words, keep the structure |
| `chip`, `chip hot` | Short status |
| `big`, `name`, `label`, `note`, `src` | Large figure, small heading, quiet label, caption, code or file type |
| `key` | Documents only: the one thing not to miss |

Text sizes for slides are 20 24 28 32 40 48 64 80 96 128 160 240 px. For documents they are 8 9 10 12 14 18 24 32 44 64 pt.

## Charts

```html
<st-chart type="bars" source="measured" alt="Scrap fell from 2.8% to 1.3%"
  data='{"unit":"%","rows":[{"label":"Before","value":2.8},{"label":"After","value":1.3,"focus":true}]}'></st-chart>
```

Every chart is drawn from its numbers, so never draw one by hand. Give it a height, or the class `fill`. `source` is `measured`, `published` or `illustrative` (`planned` for a real schedule). A page with illustrative data must say so in words. Mark one thing with `focus` to make it orange.

| Type | Shows |
|---|---|
| `bars` | Amounts compared, always from zero |
| `trend` | A reading over time, with a limit or an event |
| `grid` | A share as counted squares |
| `share` | Parts of a whole |
| `response` | The best setting inside its limits (Process) |
| `drift` | Lots climbing past a limit (Quality) |
| `gantt` | Jobs on lines across a shift (Planning) |
| `wear` | Wear rising towards a limit (Maintenance) |
| `verify` | Many tried fixes, the safe ones and the best |
| `band` | One setting: its limits, now and proposed |
| `plan` | Weeks, work and decision points |

The options for each type are in the comment above it in [`charts.js`](charts.js). A wrong option stops the build and names the right ones.

## Machines, mark and mascot

- `<img class="machine" src="stamped:machine/<name>/light">`, or `/dark` on black. `stamped.mjs machines` lists all 18. Use at most two in a deck, and pick a machine the client owns. If theirs is not there, use the nearest honest one (`injection-moulding` for die casting) or lead with a chart of their own number. Do not call it by the wrong name. To enlarge a drawing, trim its margin with `style="object-view-box:inset(12% 8%)"` and check that nothing is cut off.
- `stamped:art/mark.svg` in the footer. `stamped:art/mark-white.svg` on the orange close only.
- `stamped:art/mascot.svg` at most once in a deck, away from data.
- Your own pictures: save them beside your file and use a normal path. No raw plant photographs, no screenshots of the product.

## What the check looks for

Fonts, text sizes, colours, any blue or green, contrast, orange on black, shadows, gradients, edge stripes, capitals, text that is cut off, overlapping or running into the footer, blank areas, missing alt text, ₹ totals that do not add up, unlabelled example data, results without their source line, banned words, em dashes, placeholders, and words left over from the starter.

It cannot tell whether the story is right, a date or number is true, a picture is cropped badly or a page looks good. In testing, a first draft passed with several weak pages. That part is yours.

## Words

Copy comes from `copy/STAMPED_COPY_GUIDE.md` in the private `stamped-external` repository. The lines in the starters were approved there on 25 December 2026, so check it for changes. The plant, prices and terms in the starters are made up. For an unknown value write `[PLACEHOLDER: monthly scrap, tonnes]`; the build will not pass until it is filled.

## Changing the kit

If two clients need the same new layout, add it to `starters/deck.html` here instead of copying it. Then run `build` on all starters with `--draft`, copy each `sheet.jpg` to `previews/`, and rebuild the index. Fonts are under the SIL Open Font Licence, in [`fonts/OFL.txt`](fonts/OFL.txt).
