# Design kit

Working material for building new Stamped scenes to the approved standard. It is for design: take words from [`lib/content/`](../../lib/content/), not from the pictures here, because some show older figures. Read [`QUALITY_BAR.md`](../../docs/design/QUALITY_BAR.md) for the judgement and [`SCENE_GUIDE.md`](../../docs/design/SCENE_GUIDE.md) for how a scroll scene works. This folder gives you something to start from.

| Folder | What is in it |
|---|---|
| `reference/` | Approved frames from the site, desktop and phone. Put your work beside these before you call it finished. |
| `vectors/` | The site's plant drawings as editable SVG, for slides, documents, Figma and posts. |
| `templates/drawing.ts` | A finished small drawing, a chart recorder, that shows the drawing style in one page of code. |
| `components/v2/home/FloorFigures.tsx` | Not in this folder, but the owner's favourite: a hundred counted marks that rearrange for each figure. Start from its style. |
| `templates/Scene.tsx` | A scroll scene with the sticky stage, headline, canvas and reduced-motion still already in place. |
| `tools/draw.mjs` | Shows a drawing at several moments, desktop and phone, in a few seconds. No site needed. |
| `tools/walk.mjs` | Photographs a whole page while it scrolls, so faults in the middle of a movement show up. |

## Make a new scene

1. Choose the real document or object the idea belongs to. The table in `QUALITY_BAR.md` lists the ones in use. Pick another.
2. Copy `templates/drawing.ts` beside your section and draw the finished moment first. Add movement after the still picture is good.
3. Register it in `tools/drawings.ts`, then look at it: `node design-library/kit/tools/draw.mjs sheet <name>`.
4. Copy `templates/Scene.tsx`, put your drawing in it and write one headline and one line of text.
5. Run the site and photograph the page: `node design-library/kit/tools/walk.mjs <name> <path> 1440 900 0.6`, then again at `390 844`.
6. Compare with `reference/`, go through the seven tests, then the table "Made by people, not generated".
7. Run `node design-library/kit/tools/draw.mjs vectors` if a registered drawing changed, then rebuild the index.

## Rules for these files

- Nothing here is imported by the site. Copy from it.
- The vectors carry example data. Label them as an example wherever they are used.
- The frames in `reference/` are for comparison. Do not place them on a page.
