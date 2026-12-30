# Stamped design library

Everything an agent or designer needs to make something for Stamped that looks right: ideas, patterns, starters, charts, drawings, the mascot and the tools that check the result.

**Making something? Read [`START_HERE.md`](START_HERE.md).** This page only explains the folders.

**It is for design, not for copy.** The words in it are examples. Take real copy from [`docs/copy/stamped-copy-v3.md`](../docs/copy/stamped-copy-v3.md), and from [`lib/content/`](../lib/content/) for what the live site says.

## What is here

| Path | What it is | Use it for |
|---|---|---|
| [`START_HERE.md`](START_HERE.md) | Where to begin, and the rules that hold everywhere | Everything |
| [`reference/GALLERY.md`](reference/GALLERY.md) | Approved pictures grouped by what you are making, plus four marked counter-examples | Seeing what good looks like before you design |
| [`IDEAS.md`](IDEAS.md) | What to show, how to show it, and an order that works for each kind of piece | Choosing before you design |
| [`WEB_SECTIONS.md`](WEB_SECTIONS.md) | Which live section of stamped.work says what | Website pages |
| [`collateral/`](collateral/README.md) | The kit: 52 patterns, 18 starters, 38 charts, 78 drawings, and one command that builds, checks and exports | Decks, documents, films, posts, print, email, stand-alone pages |
| [`kit/`](kit/README.md) | Approved frames of the site, scene starter files, plant drawings and preview tools | New website scenes |
| [`machines/`](machines/README.md) | 18 detailed machines, light and dark, with the code that draws them | One machine, shown large |
| [`twin-kit/prototype-kit/`](twin-kit/prototype-kit/README.md) | 49 block machines, and a tool that draws a plant floor from a layout file | Icons only, 64px or smaller. Never the picture in a deck, post, page or print. The floor tool draws flows in green, a product colour: make them ink in a deck or document |
| [`mascot/`](mascot/README.md) | The mascot, its poses and its rules | One friendly moment, at most |
| `share-image/` | The picture shown when a link to the site is shared | Social cards |
| `scripts/` | Index builder and checks | After any change here |
| `index.json` | Every file here, and the website's own design files | Searching by program |

Browse it all with pictures: open [`collateral/previews/index.html`](collateral/previews/index.html).

Colours, type and spacing are set in [`collateral/tokens.css`](collateral/tokens.css) for the kit and in `styles/theme.css` for the website.

## Adding to it

1. Add something only when a second piece of work needs it, and only if it is better than what is here. Replace the old one in the same change: do not keep both.
2. No old versions, research notes, copies of other repositories, renders that a command can make, or video files. Git keeps the history.
3. This repository is public. No client or prospect names, no confidential figures.
4. Then run:

```
node design-library/collateral/stamped.mjs gallery
node design-library/scripts/build-index.mjs
node design-library/scripts/verify-index.mjs
node design-library/scripts/check-bundle-isolation.mjs
```

Nothing here may reach the live site. It is outside the website's build, and the last command proves it.

## Where things came from

Machines and small icons were first drawn in `stamped-external` and `stamped`. The machine drawing code uses the [anatomy](https://github.com/wheresryan22/anatomy) kit (MIT, licence in `machines/anatomy/kit/`). The mascot's face is based on `bloub` (MIT, [`mascot/LICENSE`](mascot/LICENSE)). Fonts are under the SIL Open Font Licence, in `collateral/fonts/OFL.txt`.
