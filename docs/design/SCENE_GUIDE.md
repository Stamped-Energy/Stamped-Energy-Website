# How to build a scene

The technical half of [`QUALITY_BAR.md`](QUALITY_BAR.md).

## Pieces

| Piece | Use |
|---|---|
| `useTrack(ref, apply, options)` in `lib/motion/useTrack.ts` | Scroll progress, 0 to 1, through a tall section. `restSteps` gives the stills for reduced motion. |
| `usePlantCanvas(canvasRef, draw)` | Runs a canvas only while it is on screen, at the screen's own density. |
| `clamp`, `lerp`, `smootherstep`, `sampleWindow` in `lib/motion/scroll-curve.ts` | All timing. |
| `RevealHeading` | Headline entrance. |
| `lib/plant/anatomy.ts` | Plants made of detailed machines: `FORGE` (Home), `PROCESS` (Platform), `WORKSHOP` (Agents). |
| `lib/plant/assembly.ts` | Puts any of the machines together in four or five steps, on one centre line, in the pale or dark finish. |
| `lib/plant/ground.ts` | The fading floor, the shadows, the carts in the aisle and the line that shows how far a change reaches. |
| `lib/plant/working.ts` | The moving part of a machine at work: press, kiln, tower fan. |
| `lib/plant/scene.ts` | Layered pictures and solid blocks in the same camera. |

## Pattern

1. A section of 280 to 680 `svh` with a sticky stage inside it. The section uses `svh`, so it never jumps. The stage uses `100dvh`, so it fills the screen whether or not the browser bars are showing. If the picture runs to the edges, make the stage `100lvh` and put the words in a `100dvh` box. A `100svh` stage leaves a bare strip at the bottom once the bars slide away. No `overflow-hidden` on anything above the sticky element.
2. One function per picture that takes progress and draws everything. Keep state out of it, so scrolling back works.
3. Name the moments as windows, for example `step(p, 0.38, 0.53)`. Let neighbouring windows overlap a little so the screen is never empty.
4. Text sits in HTML above the canvas. Only labels attached to a mark are drawn on the canvas.
5. Set `data-nav-theme` to `light` or `dark` on the section so the navigation bar follows.
6. Phones get their own composition: fewer columns, a closer camera, or the drawing turned on its side. Everything must fit in 360 by 640, the most common phone with its browser bars showing, and still fill 412 by 785.

## Machine pictures

Machines are drawn in code in `design-library/machines/anatomy/`. To render them for the website:

```
node design-library/machines/anatomy/web-sprites/render.mjs <outdir> ink,dark,hot forging-press cmm
STAGES=1 SCALE=1.1 node design-library/machines/anatomy/web-sprites/render.mjs <outdir> ink forging-press
```

The second form writes each step of the build on its own and joined to the steps before it (`ORDER` in the script lists the steps), with `stages.json` for `lib/plant/stages.json`. Each machine takes up to a minute, so render two or three groups side by side. `FRAMES=1` renders the moving part of a machine at each of its `POSES`, and `live.json` gives its place for `lib/plant/live.json`. Pictures go in `public/brand/v2/plant/`. The words "design-library/" must not appear in anything that ships.

## Speed

- Ask for plant and scene pictures through `load()` in `lib/plant/load.ts`, with a rank. What is on screen goes first; the glow and moving parts go last.
- Each plant has one small stand-in sheet (`lib/plant/small.ts`), so its machines show at once and turn sharp later. After changing a machine picture, run `node design-library/machines/anatomy/web-sprites/small.mjs`.
- Carts, tags and lines wait for `arrived(plant, finish)`. Nothing points at an empty floor.
- Test on a slowed connection (75 KB a second) as well as a fast one.
- Work out heavy shapes once and keep them (see `contours()` and `structure()` in the decisions folder).
- Fetch pictures one to two screens ahead with an `IntersectionObserver`.
- Keep a scene under about 1.5 MB of pictures.

## Checking a drawing quickly

A drawing is a plain function of a canvas, a size and progress. Bundle it with `esbuild` into a blank page and draw eight or so moments side by side, at desktop and phone size. This takes seconds, and shows faults in the middle of a movement that a full page visit hides. Then look at it once in the built site.

## Start from the kit

- `design-library/kit/templates/Scene.tsx` and `drawing.ts` are working copies of the pattern above.
- `node design-library/kit/tools/draw.mjs sheet <name>` shows a drawing at several moments without the site running.
- `node design-library/kit/tools/walk.mjs <name> <path> <width> <height> <step>` photographs a page as it scrolls.

## The picture on a shared link

`design-library/share-image/render.mjs` draws `public/og-default.png` from the site's own lettering and machines, with the dev server running. After a change, bump `DEFAULT_OG_IMAGE_VERSION` in `lib/seo/constants.ts`. Look at it 210 pixels wide before you keep it: that is how a chat shows it.
