# Media Licenses

## Homepage Hero Film
- **Files:** `public/brand/v2/hero-film-1080.webm` (desktop, 7.2 MB) and `public/brand/v2/hero-film-540.webm` (phones, 2.6 MB). Silent VP9, 22.9 s, loops without a visible join.
- **Poster:** `public/brand/v2/hero-film-poster.jpg`, the first frame.
- **Source:** six Pexels clips, cut and graded together: steel pour 5121754, billets 32399835, CNC tool rack 31751330 (only the part without a maker's logo), crane hall 6997592, conveyor line 32386533, plant from the air 19587106. Each is at `https://www.pexels.com/video/<id>/`.
- **License:** Pexels License (free commercial use, no attribution required; checked 23 Dec 2026).
- **Usage note:** Atmosphere only. Never presented as a Stamped customer's plant.
- **Original clips are not committed.**

## India Today feature picture
- **File:** `public/brand/v2/press-steel-hall.jpg`, one frame of Pexels clip 6997592 (Pexels License). It is not a picture from the article.

## About story pictures
- **Files:** `public/brand/v2/story-hot-bar.jpg`, one frame of Pexels clip 32399835, and `public/brand/v2/story-line.jpg`, one frame of Pexels clip 32386533 (Pexels License).
- **Usage note:** Atmosphere only. Never presented as a Stamped customer's plant.

## Faridabad note pictures
- **Files:** `public/blog/floor-note/*.webp`, drawn by `scripts/article-figures.mjs` from example data. `machine-hall.webp`, the cover, is a copy of `public/images/stock/factory-floor-crates.jpg` with slightly less colour. That photo came with the royalty-free set (Unsplash and Pexels) added in commit 9daf2e2.

## Footer drawing
- **Files:** `public/brand/v2/footer-print-{1600,2400,3180}.webp` and the phone crop `footer-print-phone-{800,1330}.webp`.
- **Source:** the blue steelworks print in the footer area of the Stamped Brand & Foundations Figma file, made with an image model. Cropped, then reprinted in two flat colours: white on `#F75440`.
- **Usage note:** an illustration, never presented as a real plant.

## Machine drawings
- **Files:** `public/brand/v2/plant/{home,platform,agents}/*.webp`
- **Source:** our own machine figures in `design-library/machines/anatomy/`, rendered by `web-sprites/render.mjs`.
- **Scenes:** `public/brand/v2/scenes/*`, built with the same kit in `web-scenes/`, rendered by `web-scenes/render.mjs`.

## Vector Brand Mark
- **File:** `public/brand/v2/stamped-mark.svg`
- **Source:** Stamped brand asset (`/workspace/design/stamped/workbench-ds/assets/stamped-logo.svg`).
