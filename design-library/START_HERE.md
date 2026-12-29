# Making something for Stamped? Start here

Find your row, read that one file, copy the nearest approved example, then check the result by eye.

| You are making | Read | Start from | Check with |
|---|---|---|---|
| A client deck, talk or walkthrough | [`collateral/README.md`](collateral/README.md) | `stamped.mjs new deck` | `stamped.mjs build` |
| A proposal, one-pager, case study, report or note | [`collateral/README.md`](collateral/README.md) | `stamped.mjs new proposal` (or `one-pager`, `case-study`, `note`) | `stamped.mjs build` |
| A page or section of stamped.work | [`docs/design/QUALITY_BAR.md`](../docs/design/QUALITY_BAR.md), then [`DESIGN.md`](../DESIGN.md) | [`kit/`](kit/README.md) and the live components in `components/v2/` | `kit/tools/` and the site's own build |
| A product screen | [`components/product-ui-spec/PRODUCT_UI_SPEC.md`](components/product-ui-spec/PRODUCT_UI_SPEC.md) | The real components in the `stamped` repository | That repository's checks |
| A machine drawing | [`machines/anatomy/`](machines/) | One of the 18 machines there | Never redraw one by hand |

## The rules that hold everywhere

1. **One idea leads.** Each slide, page or section has one thing the eye goes to first: a big sentence, a big number, a machine or a chart.
2. **Every mark means something.** A shape is a real number, a real machine or a real product screen. If you cannot say which, remove it.
3. **Clear is not the same as empty.** No blank block in the middle, and no large plate with two lines of text in it.
4. **Orange `#F75440` means "look here".** Use it once or twice in a view. Small orange text is `#C2361F`. Never put orange on black `#0B0E11`. White text on orange is 24px or larger, except on buttons.
5. **White ground, black ink, neutral greys.** No cream, no shadows, no gradients, no coloured stripe down one edge.
6. **Three typefaces.** Hanken Grotesk for headings, DM Sans for text, Azeret Mono for codes and readings only. Sentence case everywhere.
7. **Say only what is true.** Use approved numbers with their source line. Mark example data as illustrative. Never name a client without written consent.
8. **Look at the finished thing at full size** before you call it done. A passing check only means nothing is broken.

## What differs between surfaces

| | Website | Product | Decks and documents |
|---|---|---|---|
| Blue and green | Only for a constraint or a verified result | Same | None |
| Plant photographs | Yes | No | No |
| Product screens | Real components | The product itself | Rebuilt with the kit's parts, never a screenshot |
| Movement | Yes, with a still version | Small | None |

## When two files disagree

For decks and documents, `collateral/` wins. For the website, `styles/theme.css` wins for values and `QUALITY_BAR.md` for looks. For words, the copy guide in the private `stamped-external` repository wins. Anything marked `superseded` in `index.json` is history.
