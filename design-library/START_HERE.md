# Making something for Stamped? Start here

Read [`IDEAS.md`](IDEAS.md) to choose what to show, then [`collateral/README.md`](collateral/README.md) for how to build it. Those two and one starter are all you need. Copy the nearest example, put real words and numbers in it, then check the result by eye. There are 52 ways to show something, each with a picture: open [`collateral/previews/index.html`](collateral/previews/index.html). To see what good looks like, grouped by covers, deck slides, charts, product screens, documents, posts and film, with four marked counter-examples, open the [visual reference gallery](reference/GALLERY.md).

**This library is for design, not for copy.** It settles how things look and how to show an idea. The words in patterns and starters are there to show length, tone and layout. Before you use a line, take it from, or check it against, the copy sources: [`docs/copy/stamped-copy-v3.md`](../docs/copy/stamped-copy-v3.md), and [`lib/content/`](../lib/content/) for what the live site says. If the two disagree with something here, they win.

| You are making | Read | Start from | Check with |
|---|---|---|---|
| A client deck, talk or walkthrough | [`collateral/README.md`](collateral/README.md) | `stamped.mjs new deck` | `stamped.mjs build` |
| A document | [`collateral/README.md`](collateral/README.md) | `stamped.mjs new proposal` (or `quotation`, `one-pager`, `case-study`, `note`, `review`, `datasheet`, `letter`, `brochure`) | `stamped.mjs build` |
| A film, animation or stall loop | [`IDEAS.md`](IDEAS.md#films) | `stamped.mjs new film` | `stamped.mjs film` |
| A post, carousel, story or cover picture | [`IDEAS.md`](IDEAS.md) | `stamped.mjs new posts` | `stamped.mjs build` |
| A card, flyer, poster, sticker, roll-up, stall wall or badge | [`IDEAS.md`](IDEAS.md) | `stamped.mjs new print` | `stamped.mjs build` |
| A newsletter or announcement | [`IDEAS.md`](IDEAS.md) | `stamped.mjs new email` | `stamped.mjs build` |
| A campaign or event page that stands alone | [`IDEAS.md`](IDEAS.md) | `stamped.mjs new landing` | `stamped.mjs build` |
| A page or section of stamped.work | [`docs/design/QUALITY_BAR.md`](../docs/design/QUALITY_BAR.md), then [`DESIGN.md`](../DESIGN.md) | [`WEB_SECTIONS.md`](WEB_SECTIONS.md): which live section says what. For a still or a mock-up: `stamped.mjs new web-section` | `kit/tools/` and the site's own build |
| A product screen | The product patterns in [`IDEAS.md`](IDEAS.md): `action-card`, `action-cards-tall`, `decision-queue` (all ten cards are in `collateral/starters/action-cards.html`), `ask-thread`, `shift-brief`, `lot-passport` | The real components in the `stamped` repository | That repository's checks |
| A machine drawing | [`machines/anatomy/`](machines/) | 18 detailed machines, shown large: `stamped.mjs art` | Never redraw one by hand. The small block ones are icons only, 64px or smaller |

## The rules that hold everywhere

1. **One idea leads.** Each slide, page or section has one thing the eye goes to first: a big sentence, a big number, a machine or a chart.
2. **Every mark means something, and nothing is generic.** A picture is a counted number, a real reading, one of our machine drawings or a real product screen. Never draw a part, machine, phone, cycle or flowchart yourself from boxes and circles: it looks like generic AI work, and the build stops on it. See [Pictures that never go in](IDEAS.md#pictures-that-never-go-in).
3. **Clear is not the same as empty.** No blank block in the middle, and no large plate with two lines of text in it.
4. **Orange `#F75440` means "look here".** Use it once or twice in a view. Small orange text is `#C2361F`. Never put orange on black `#0B0E11`. White text on orange is 24px or larger, except on buttons.
5. **White ground, black ink, neutral greys.** No cream, no shadows, no gradients, no coloured stripe down one edge. One exception, on the website only: the black fade over the hero film that keeps the headline readable.
6. **Three typefaces.** Hanken Grotesk for headings, DM Sans for text, Azeret Mono for codes and readings only. Sentence case everywhere.
7. **Say only what is true.** Use approved numbers with their source line. Mark example data as illustrative. Never name a client without written consent.
8. **Few words.** A headline of about six words, one short sentence under it. If a picture needs a paragraph, change the picture.
9. **Look at the finished thing at full size** before you call it done. A passing check only means nothing is broken.

## What differs between surfaces

| | Website | Product | Everything made with the kit |
|---|---|---|---|
| Blue and green | Only for a constraint or a verified result | Same | None |
| Plant photographs | Yes | No | No |
| Product screens | Real components | The product itself | Rebuilt with the kit's parts, never a screenshot |
| Movement | Yes, with a still version | Small | Films only |

## When two files disagree

For anything made with the kit, `collateral/` wins. For the website, `styles/theme.css` wins for values and `QUALITY_BAR.md` for looks. For words, the copy guide always wins over anything in this library.
