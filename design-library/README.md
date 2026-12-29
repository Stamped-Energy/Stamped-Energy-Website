# Stamped Design Library

One self-contained library for agents and designers working on `Stamped-Energy/Stamped-Energy-Website` (a public repository, so commit nothing confidential here). Everything lives here so you do not have to clone `stamped-external`, `stamped`, or `clapboard` just to inspect a machine part, twin icon, mascot state, animation reference, token, or brand board.

> **Public-site boundary:** Nothing inside `design-library/` may reach the live `stamped.work` site. It sits outside `public/`, `app/`, and the Next.js bundle, and is excluded from `tsconfig.json` and ESLint. Items flagged `"publicSafe": false` in `index.json` carry internal or client names and must never be copied to public pages.

> **Quality bar:** the approved look and its tests are in [`docs/design/QUALITY_BAR.md`](../docs/design/QUALITY_BAR.md).

## Quick start

- **Not sure where to begin? Read [`START_HERE.md`](START_HERE.md).**
- **Need an idea, or not sure how to show something?** Read [`IDEAS.md`](IDEAS.md).
- **Making a deck, document, film, post, print piece, stall, email or stand-alone page?** Use [`collateral/`](collateral/README.md)
- **Building a web page? Start with [`kit/`](kit/README.md):** approved frames, starter files, editable drawings and preview tools
- **Search assets programmatically:** read `design-library/index.json`
- **Open the local visual gallery:** run `npx serve design-library` or `python3 -m http.server 4173 --directory design-library` and open `http://localhost:4173/gallery/`
- **Re-split machine SVGs into parts (lossless):** `node design-library/scripts/split-machines.mjs`
- **Rebuild the index:** `node design-library/scripts/build-index.mjs`
- **Verify the index and assets:** `node design-library/scripts/verify-index.mjs`
- **Check public-site isolation after build:** `node design-library/scripts/check-bundle-isolation.mjs`

## Folder map

| Folder | Contents | Primary source |
|---|---|---|
| `kit/` | Starter files, approved reference frames, nine plant drawings as SVG, and two preview tools | maintained here |
| `collateral/` | The kit: 55 patterns, 15 starters, 26 charts, 78 drawings, and one command that builds, checks and exports to PDF, pictures and video | maintained here |
| `machines/` | 18 detailed isometric anatomy machines (assembled light + dark SVGs, 156 split named part SVGs, `build.mjs`, `manifest.json`, vendored MIT anatomy kit) + exploded Figma SVG board | `stamped-external` (`eafa12f`), disk |
| `twin-kit/` | Canonical living digital twin prototype kit (49 machine archetypes × 5 states = 245 SVGs, composer, layouts, zones, flows, building, coverage, tools), product UI twin components/lib/SVGs, living-twin reference specs (8 plant lines), zoom-motion scripts | `stamped` (`ab0f7657`), `stamped-external` (`eafa12f`) |
| `mascot/` | Product UI mascot engine & React components (MIT bloub base, includes newer `calm` reduced-motion mode). Website copy in `components/v2/mascot/StampedMascot.tsx` is indexed in place | `stamped` (`ab0f7657`) |
| `motion/` | Clapboard Remotion film sources (`stamped-film`, `-v2`, `-agents`, `-day`, `-rewind`, `motion-design-SKILL.md`) as reference + Hairline (MIT) reference notes. Website motion components in `components/v2/` and `components/motion-slots/` are indexed in place | `clapboard` (`c29c6cd`), Hairline |
| `components/` | Figma element boards (`01–11`, `ui-01–04`), product UI CSS styles (30 files) and React effect hooks (8 files), product UI spec & 11 Mermaid diagrams | `stamped-external` (`eafa12f`), `stamped` (`ab0f7657`) |
| `tokens/` | `stamped-tokens.yaml`, `stamped-design-system.md`, `design-system.md` (superseded), `operational-ui-design.md`. Locked website tokens live in `styles/theme.css` and `docs/design/brand-tokens.md` | `stamped-external` (`eafa12f`) |
| `brand/` | Brand book (HTML volumes 01–05), brand directions v3 (boards A/B/C and BRIEF.md are all superseded), moodboard provenance & teardowns, clapboard brand pack, footer reference pointer | `stamped-external` (`eafa12f`), `clapboard` (`c29c6cd`) |
| `gallery/` | Static local HTML gallery (never a site route or sitemap entry) | generated/maintained here |
| `scripts/` | Splitter, index builder, verifier, and bundle-isolation checker | maintained here |

## Usage rules (locked on branch `cursor/v2-editorial-website-9a31`)

1. **Colour tokens (locked 22 Dec 2026):**
   - Ground: `#FFFFFF` (no beige `#FAFAF9` / `#F3F2EE`)
   - Ink / secondary: `#0B0E11`
   - Primary accent: `#F75440`. On `#F75440` orange fills, white text only: primary buttons >= 14px weight 600 (brand exception), full orange bands/footer >= 24px (3.33:1 WCAG large text). No small white text on orange, and no dark/obsidian text or buttons on orange.
   - Surface plate: `#F6F6F7`, hairline: `#E5E7EB`, muted ink: `#475569` / `#334155`
   - Semantics (state only): constraint `#1D4ED8`, verified `#25774F`, fault `#D0312D`, modelled `#334155`
2. **Typography (locked 22 Dec 2026):**
   - Display: `Hanken Grotesk` (400/500, >= 24px; weight 300 is retired)
   - Body / UI: `DM Sans` (400/500, <= 20px)
   - Data / mono: `Azeret Mono` (400/500/600). `Spline Sans Mono` and `IBM Plex Mono` are dropped for new website work.
3. **Colour on machines shows state only.** Anatomy figures stay ink and clay grey with a single `#F75440` coral accent on the sensor or component the twin reads. Twin archetype SVGs use colour strictly for state (`normal`, `constraint`, `bottleneck`, `selected`, `dimmed`).
4. **Isometric twin restraint.** Use the isometric plant twin only where seeing the whole plant genuinely helps. Do not paste it as wallpaper or filler behind copy.
5. **Mascot rules.** Maximum **one mascot per view**. Never overlay the mascot on data, charts, KPIs, or replace state colours.
6. **Reduced motion.** Every interactive or scroll-driven animation must honour `prefers-reduced-motion: reduce` (hold still sensibly or use `calm` pose jumps without morphing/scaling/sliding).
7. **SVG animation and Hairline (MIT).** Use Hairline (`@lucasmarkes/hairline`, MIT) patterns for procedural SVG animation work. **Do not ship Hairline's stock brand-mark figures** in Stamped products or website.
8. **Adding new assets.** Put new shared machines, parts, mascot updates, motion sources, or tokens in `design-library/` (never dump duplicates elsewhere) and re-run `node design-library/scripts/build-index.mjs && node design-library/scripts/verify-index.mjs`.

## Excluded items (intentional)

- **Video files** (`.mp4`, `.mov`, `.webm`, `.wav`): archived outside git.
- **Redundant high-res PNG renders** (`@2x.png`, `@4x.png` in `machine-anatomy/export`, `living-digital-twin/stills`, `brand-book`, `figma-elements`): vector SVGs and HTML sources are stored instead.
- **Duplicate folders:** `/workspace/design/stamped/twin-kit` (stale copy of `stamped/ui/twin-prototype/kit`, missing `coverage/`), `/workspace/design/stamped/figma-elements` (stale copy missing `render-win.mjs`), `stamped-external/design/living-digital-twin/components/svg` (byte-identical to `twin-kit/prototype-kit/parts/machines/`).
- **Credentials & unrelated backend code:** excluded.
- **Website-native files:** `components/v2/**`, `components/motion-slots/**`, `lib/mascot/**`, `lib/content/exploded-machines.ts`, `styles/theme.css`, `styles/v2-editorial.css`, `docs/design/**`, and `public/brand/v2/**` are indexed **in place** in `index.json` rather than duplicated.

## Active system and superseded boards (26 Dec 2026)

The locked system is Hanken Grotesk, DM Sans and Azeret Mono, set out in [`../DESIGN.md`](../DESIGN.md) and [`../docs/design/brand-tokens.md`](../docs/design/brand-tokens.md). The gallery overview shows the approved frames and the current rules.

These older boards and documents are marked `superseded` in `index.json` and shown greyed with a superseded badge in the gallery. They still use retired Inter Tight or IBM Plex Mono, or banned uppercase eyebrows and numbered stamps. Keep them as history only and do not build from them:

- `components/figma-elements/01` to `11` and `ui-01` to `ui-04` SVG boards, plus `ASSET-KIT-BRIEF.md`
- `brand/brand-book/` cover `index.html`, volumes 01 to 05, `README.md`, `DESIGN.md`, `editorial-core-design-note.md`
- `brand/brand-directions-v3/board-a-the-stamp.svg` and `board-b-engineering-record.svg` (board C was already superseded), plus `brand/brand-directions-v3/BRIEF.md`
- `tokens/design-system.md` (7 Dec workbench doc: Spline Sans Mono, warm-stone neutrals)
- `docs/design/how-it-works-page.md` (retired first-version page)
- `docs/design/v2-handoff/svg/v2-03-vernier-datum-ruler.svg`, `docs/design/v2-handoff/svg/v2-04-signal-path-world-model.svg`, their copies `public/brand/v2/v2-03-vernier-datum-ruler.svg` and `public/brand/v2/v2-04-signal-path-world-model.svg`, and `docs/design/v2-handoff/motion-prototype.html` (retired motifs; Inter Tight and IBM Plex Mono)
- `brand/clapboard-brand/` (clapboard video brand pack; still holds retired copy such as "Turn plant data into action" and "upwards of 10% lower energy costs"; take copy from `Stamped-Energy/stamped-external` `copy/STAMPED_COPY_GUIDE.md` and `lib/content/v2-home.ts`)

Marked `reference` (not canonical) in `index.json`: the Beethoven draws `v2-01-beethoven-16band-dark.svg` and `v2-02-beethoven-16band-light.svg` in `docs/design/v2-handoff/svg/` and `public/brand/v2/` (retired motif), the `docs/design/v2-handoff/previews/` PNGs (first-handoff boards), and `kit/reference/home-limits-desktop.jpg` and `kit/reference/home-limits-phone.jpg` (legacy frames from before 26 Dec 2026 that show orange on obsidian, pending Vinayak's call, not to be copied).

`scripts/build-index.mjs` keeps these statuses when the index is rebuilt.

Historical sources: the generator scripts (`brand-book/build_brand_book.mjs`, `figma-elements/build_boards.py`, `gen/*.mjs`), the moodboard notes and the clapboard film sources are historical and hold retired copy, so do not take copy from them.

Rules added on 26 Dec 2026: white on `#F75440` is 3.33:1 (buttons as a brand exception, orange bands only for text 24px or larger); `#C2361F` for small orange text on light surfaces; **DO NOT put `#F75440` orange on top of `#0B0E11` black/obsidian.** Even though `#F75440` on `#0B0E11` passes WCAG at 5.80:1, it is disallowed by Stamped's brand pairing rule. Use orange on white, white on orange (buttons >= 14px weight 600, or bands >= 24px), or white on black. 4/8px spacing scale; discrete type steps; Azeret Mono for product telemetry and data; solid backing and top safe zone for the collapsed nav mark.
