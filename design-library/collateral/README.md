# The kit

One command starts, checks and exports everything Stamped makes outside the live website and the product: decks, documents, films, posts, print, stalls, emails and stand-alone pages. You choose ideas and edit words and numbers. You should rarely need new CSS.

**Not sure what to make or how to show it? Read [`../IDEAS.md`](../IDEAS.md) first.**

| Command | Does |
|---|---|
| `ideas "late defect"` | Lists ways to show something. With no words, lists all 52. It understands plain words such as "money" or "late order" |
| `chart scatter` | Shows the options of a chart, with an example to copy. With no name, lists all 38 |
| `show one-clock` | Prints a pattern to paste into your file |
| `new <starter> <file>` | Copies a starter. Add format names to keep only those: `new posts a.html carousel` |
| `build <file>` | Checks it, then writes HTML, PDF, pictures and a report |
| `film <file>` | The same, then makes the video |
| `art`, `formats` | Names of every drawing, the crop for each machine and what its orange part is; sizes of every post, print and stall format |
| `gallery` | Rebuilds all previews after a change to the kit |

Starters: `deck`, `proposal`, `quotation`, `one-pager`, `case-study`, `note`, `review`, `datasheet`, `letter`, `brochure`, `landing`, `email`, `posts`, `print`, `film`, `film-strings`, `web-section`. Pictures of each are in [`previews/`](previews/).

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

## Patterns work everywhere

**A deck layout is a finished slide. A pattern is the middle of one.** Start from the deck starter for the slides every client deck needs (cover, agents, plan, pilot scope, close) and use patterns for the ones that make this deck theirs. Where both exist, such as `plan` and `weeks`, use one. To make a slide from a pattern:

```html
<section class="slide">
  <div class="head"><h2>A title that states the finding</h2></div>
  <div class="stage"> <!-- paste the pattern here --> </div>
  <footer class="foot"><img src="stamped:art/mark.svg" alt=""><b>Stamped</b><span>Illustrative</span></footer>
</section>
```

A pattern uses size names, not pixels, so the same markup fits a slide, a page, a post or a film. Put it in a box with a height: a slide's `stage`, or an element with the class `fill`.

| Class | Slide | Document | Meaning |
|---|---|---|---|
| `f5` | 160 px | 64 pt | The one huge thing |
| `f4` | 96 px | 32 pt | A large line |
| `f3` | 48 px | 18 pt | A heading |
| `f2` | 32 px | 12 pt | A lead |
| `ft`, `fs` | 24, 20 px | 10, 9 pt | Text, label |

`grid` with `style="--c:5fr 7fr;--g:4"` sets columns and gap. `col`, `between`, `mid` and `full` stack and place things. `topline` and `hair` are rules. `soft` is quiet text, `hot` is small orange text, `or` is large orange text. Patterns for wide views need fewer columns on a tall one: halve them.

## Films, posts, print and pages

- **Posts, print and stalls:** `<section class="canvas" data-format="carousel">`. One file can hold several formats, and each gets its own PDF. Print PDFs come out at full size with bleed.
- **Films:** `<section class="scene" data-seconds="4">`. The movement marks are listed at the top of [`film.js`](film.js). With ffmpeg installed you get `.mp4`; otherwise `.webm`, which LinkedIn does not take. A 30-second film takes about a minute to export. Keep videos out of this repository.
- **Pages and emails:** `<main class="site">` and `<main class="site email" data-width="600">`. The build checks a desktop and a phone width.

## Deck layouts (`starters/deck.html`)

| `data-layout` | Use it to say | What carries it |
|---|---|---|
| `cover-dark` | Who this is for, in a room | Machine on black. No logo |
| `cover-light` | The same, when it will be emailed | Machine on white, orange mark |
| `statement` | The problem, in one sentence | Very large type, three short reasons |
| `route` | Where a loss starts and where it is found | One figure, 1,000 counted squares and the process steps. The best second slide when you know their number |
| `strings` | How one small upset grows down the line | 46 strings, one for each part |
| `agents` | What the four agents do | Four large working charts |
| `machine` | What we read, and from where | One machine and a ruled list |
| `check` | Why a change is safe | 30 tried fixes, counted at each limit, and the card that asks for a decision |
| `surfaces` | What the team will use | Three product screens: a question and answer, a comparison on the model, and an approval card |
| `matrix` | What each agent does in each shop | A full table |
| `results` | What plants have seen | 100 counted squares and four figures |
| `proof` | One result, in depth | One huge number and two bars |
| `compare` | Today against with Stamped | A table with one tinted column. In a first meeting, make that column the questions you want to ask |
| `plan` | When things happen | A week-by-week chart and its decision points |
| `pilot-scope` | What the pilot covers | One machine and the work it includes, with no prices |
| `close` | What to do next | Three steps on orange |

A usual order is cover, `route` or `statement`, `agents`, `check`, `proof` or `results`, `machine`, `plan`, `close`. Add `pilot-scope` to agree what the pilot includes.

## Documents

| Starter | Pages | It must answer |
|---|---|---|
| `proposal` | 5 | Page 1: what, how long, how much, valid until when. Then scope, method, plan, cost and sign-off |
| `one-pager` | 1 | What Stamped does, what it is worth, how to start |
| `case-study` | 2 | The result first, then the story. Page 2 is blank on purpose: only the plant can fill it |
| `note` | 1 or more | The answer, the evidence, what is still unknown, who does what next |
| `quotation` | 1 | What they get, what it costs, what is not included, when they pay |
| `review` | 1 | How the week went, in one line. Then figures, decisions and what is not settled |
| `datasheet` | 1 | Facts for the engineer or IT head who asks for details |
| `letter` | 1 | What you want, in the first paragraph |
| `brochure` | 4, landscape | What we do, how it works, what plants saw, how to start. For someone who was not in the meeting |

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
| `act`, `ask`, `life`, `actions` | Product screens. Use `Noticed, Proposed, Waiting, Measuring, Verdict` for every change lifecycle, in decks and documents. Action cards are `act wide`, `act tall` and `act line`; see [Action cards](#action-cards). Change the words and the picture, keep the structure |
| `chip`, `chip hot` | Short status |
| `big`, `name`, `label`, `note`, `src` | Large figure, small heading, quiet label, caption, code or file type |
| `key` | Documents only: the one thing not to miss |

Text sizes for slides, posts, print and films are 20 24 28 32 40 48 64 80 96 128 160 200 240 320 px. Each post and print format also has a smallest size, in `formats`. For documents they are 8 9 10 12 14 18 24 32 44 64 pt.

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
| `response` | The best setting inside its limits (Process) |
| `drift` | Lots climbing past a limit (Quality) |
| `gantt` | Jobs on lines across a shift (Planning) |
| `wear` | Wear rising towards a limit (Maintenance) |
| `verify` | The same fixes counted at each limit: black go on, open ones stop; the safe ones stay black and the best of them is orange, for a person to sign |
| `cuts` | The same tried fixes as straight lines, each stopping at the limit it breaks |
| `strands` | Every part in a lot, as a string: they spread when something goes wrong, or stay together. Add `intervention` with the step index `at` and a `label` to mark where it was corrected |
| `rings` | A share as a hundred round parts, as on the website |
| `stacks` | Counted squares, stacked by shop or cause |
| `band` | One setting: its limits, now and proposed |
| `plan` | Weeks, work and decision points |
| `slope` | Several things at two moments |
| `gap` | Now against the best run, line by line |
| `heat` | Machine by shift: where a loss gathers |
| `pareto` | The few causes that make most of it |
| `scatter` | Every run as a dot, and where good ones sit |
| `spread` | How readings spread between limits |
| `bridge` | How one total becomes another. The steps must add up |
| `payback` | Money out, then back |
| `clock` | Different records on one time axis |
| `stack` | One or several wholes, split the same way |
| `predicted` | What the model said against what was measured, and how many it missed |
| `pairs` | Matched lots before and after a change |
| `part` | Where on the part the defects sit (`gear` or `casting`) |
| `tree` | Where one lot went, or what one change can lead to |
| `ladder` | What one part has cost by each step |
| `queue` | What waits at each machine, in each case |

`stamped.mjs chart <type>` shows the options and an example. A wrong option stops the build and names the right ones.

## Machines, mark and mascot

- `<img class="machine" src="stamped:machine/<name>/light">`, or `/dark` on black. Add `/plain` for a machine with no orange, beside the one that matters. `stamped.mjs art` lists all 18, with 49 icons, 5 drawings and 6 mascot poses. The icons are for use as icons only, 64px or smaller beside words; the build refuses them as pictures. Use at most two in a deck, and pick a machine the client owns. If theirs is not there, use the nearest honest one or lead with a chart of their own number. Do not call it by the wrong name. To enlarge a drawing, trim its margin with the crop that `art` prints: `style="object-view-box:inset(...)"`. `injection-moulding` is a plastics machine; for die casting use the icon `injection-moulder-diecast`.
- `stamped:art/mark.svg` in the footer. `stamped:art/mark-white.svg` on the orange close only.
- `stamped:mascot/<pose>` at most once in a deck, away from data.
- Your own pictures: save them beside your file and use a normal path. No raw plant photographs, no screenshots of the product.

## What the check looks for

Pictures drawn by hand from boxes and circles, fonts, text sizes, colours, any blue or green, contrast, orange on black, shadows, gradients, edge stripes, capitals, text that is cut off, overlapping or running into the footer, blank areas, missing alt text, ₹ totals that do not add up, charts with example data and no label, results without their source line, banned words, em dashes, placeholders, and words left over from the starter.

It cannot tell whether the story is right, whether a number you typed in a sentence is real, whether a date falls on that weekday, a picture is cropped badly or a page looks good. In testing, a first draft passed with several weak pages. That part is yours.

## Words

The kit is for design, not for copy. Copy comes from [`docs/copy/stamped-copy-v3.md`](../../docs/copy/stamped-copy-v3.md). The lines in the starters were approved there on 25 December 2026, so check it for changes. The plant, prices and terms in the starters are made up. For an unknown value write `[PLACEHOLDER: monthly scrap, tonnes]`; the build will not pass until it is filled.

## Changing the kit

If two pieces of work need the same new idea, add it here instead of copying it: a pattern in `patterns/`, a whole slide in `starters/deck.html`, a chart in `charts.js`. Give a pattern what it says, when to use it and when not. Run `gallery`, look at every picture that changed, then rebuild the index. Fonts are under the SIL Open Font Licence, in [`fonts/OFL.txt`](fonts/OFL.txt).

## Action cards

[`starters/action-cards.html`](starters/action-cards.html) holds ten finished cards in three formats: `act wide`, `act tall` and `act line` (picture: [`previews/action-cards.jpg`](previews/action-cards.jpg)). Copy one `<article class="act ...">` and swap its picture. The pictures are the charts `window`, `futures`, `options`, `runs`, `spectrum`, `heat`, `day`, `order` and `lots`, or a `stamped:machine` drawing. `options` takes five rows in a wide card and three in the others. Every card says what to do, why, what happens either way, the cost or risk, how to undo it where that applies, and who decides or by when.
