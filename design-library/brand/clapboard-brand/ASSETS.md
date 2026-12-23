# Stamped brand: assets and sources (DRAFT)

All paths are on the box. "Copied" means the file is already in `brands/stamped/assets/`. Everything else is listed
by path and is **not** to be committed until its status column says so.

## Logo

| Asset | Box path | Status |
|---|---|---|
| Mark, coral `#F75440`, SVG (viewBox -160 -160 320 320) | `/workspace/design/stamped/brochure/assets/stamped-logo.svg` (same as `/workspace/design/stamped/banner/logo.svg`) | Copied as `assets/logo/stamped-mark.svg`. Own asset, safe to commit. |
| Mark on dark, `#FF6A55`, SVG | `/workspace/design/stamped/brochure/assets/stamped-logo-dark.svg` | Copied as `assets/logo/stamped-mark-on-dark.svg` |
| Mark PNG 1600x1600 | `/workspace/design/stamped/brochure/assets/stamped-logo-hi.png` | Not needed for video (SVG is better). Skip. |
| Mark PNG white 1600x1600 | `/workspace/design/stamped/brochure/assets/print/stamped-logo-white.png` | Skip. |
| Mark PNG orange 1334x1334 | `/workspace/design/stamped/brochure/v3-six-page/source/assets/stamped-logo-orange.png` | Skip. |
| Wordmark | none | Live text, Space Grotesk 600. |
| Product-UI mark (React) | `/workspace/design/stamped/pr59-redesign/demo/src/components/shell/StampedMark.tsx` | Reference only. |
| Mascot (React/SVG, animated) | `/workspace/design/stamped/pr59-redesign/demo/src/components/mascot/StampedMascot.tsx` | Candidate for an animated sting. Not reviewed for video. Decide in PROPOSAL Q6. |

## Fonts (SIL OFL 1.1)

Folder: `/workspace/design/stamped/brochure/assets/fonts/`
`SpaceGrotesk-Medium.woff2`, `SpaceGrotesk-SemiBold.woff2`, `SpaceGrotesk-Bold.woff2`, `Geist-Regular.woff2`,
`Geist-Medium.woff2`, `Geist-SemiBold.woff2`, `GeistMono-Regular.woff2`, `geist-sans.zip`.

- Needed for the default (deck) theme: Space Grotesk 500 and 600, Geist 400, 500 and 600, Geist Mono 400.
- Needed for the website theme only: Inter and IBM Plex Mono (not on the box as files; fetch from Google Fonts or the website repo).
- Licence: OFL applies to all of them. Ship the OFL text next to the font files (`fonts/OFL.txt`) and keep each family's copyright line. The font files carry no licence text in that folder, so fetch it from upstream at commit time.
- HyperFrames resolves only its bundled fonts by name. Any other family needs `@font-face` to a file under `assets/fonts/` (HyperFrames contract rule 9).

## Reference frames and screenshots (not assets)

| Item | Box path |
|---|---|
| Pitch deck source (preferred visual style) | `/workspace/stamped-pitch/deck-v7-vinayak/redesign/stamped-investor-deck.html` (fonts embedded as base64) |
| Pitch deck slide PNGs | `/workspace/stamped-pitch/deck-v7-vinayak/redesign/screenshots/slide-01.png` ... `slide-11.png` |
| Title frame reference | `.../screenshots/slide-01.png` (green band, mark + wordmark, one-liner, category line) |
| Content frame reference | `.../screenshots/slide-04.png` (kicker, headline, subline, tinted cards, footer) |
| Design-system reference (product UI tokens) | `/workspace/design/stamped/design-system.md` |
| Website theme reference | `/workspace/design/stamped/stamped-work-theme.md` |
| Heat-treatment capabilities deck (built with the same style) | `/workspace/design/stamped/decks/heat-treatment-capabilities-2026-11/` |
| Banners | `/workspace/design/stamped/banner/` (`banner-a.png` category line, `banner-b.png` H1) |

## Imagery: verify before committing (not planned to be vendored)

| Item | Box path | Concern |
|---|---|---|
| Industrial photos (steel, forge, chem, pharma, stock-*) | `/workspace/design/stamped/brochure/assets/photos/` and `.../print/` | Provenance and licence unknown. Names starting `stock-` suggest stock. Confirm licence and that no client site is identifiable. |
| Product UI screenshots | `/workspace/design/stamped/brochure/assets/ui/{energy,intensity,prescriptions,today}.png` | Old product UI. May carry real plant data or rupee figures. Check. For video, record the current app instead. |
| AI-generated line photo (heat-treatment deck) | `/workspace/design/stamped/decks/heat-treatment-capabilities-2026-11/.../ht-line-sealed-quench.jpg` | AI generated. Vinayak is deciding whether to use it. Keep out of the repo. |
| Heat-treatment icons (4 SVG) | `/workspace/design/stamped/decks/heat-treatment-capabilities-2026-11/heat-treatment-capabilities-2026-11/assets/icons/` | Own assets. Fine to vendor if a template needs them. |

## Product footage source

Canonical paths (repos, live demo, local folders): [`stamped/launch-video/docs/ASSET-SOURCES.md`](../../stamped/launch-video/docs/ASSET-SOURCES.md).

- **Latest live demo:** https://demo-six-eta-67.vercel.app
- **Local demo:** `D:\Startups\Stamped\Core\experience-integration\demo`
- **Local website motion:** `D:\Startups\Stamped\Stamped-Energy-Website\`

Record with Playwright (Argo or HyperFrames `capture`). On-screen rules: no "demo", "illustrative" or "example" wording; confidence as label and band, never a percentage.

## Sources read for the tokens

1. `/workspace/stamped-pitch/deck-v7-vinayak/redesign/stamped-investor-deck.html` (`:root` and slide CSS): canvas, ink, coral, green band, type sizes, panel and chain styles.
2. `/workspace/design/stamped/design-system.md` (product tokens): status colours, categorical colours, radii 4 and 6, motion curve and the 120 / 180 ms UI durations, copy rules.
3. `/workspace/design/stamped/stamped-work-theme.md` (website): second theme, Inter and IBM Plex Mono, "One Coral Rule", side-stripe ban.
4. `/workspace/stamped-website/Stamped-Energy-Website/docs/openmontage-brand/` (`MOTION_LANGUAGE.md`, `DESIGN_VIDEO.md`, `playbooks/stamped-industrial.yaml`): scene-scale motion physics only. Its copy and positioning are superseded (see brand.json > copy.superseded_sources).
5. `/workspace/design/stamped/brochure/assets/*.svg` and `/workspace/design/stamped/banner/make.py`: logo and category strings.
