# Stamped Design Library

One self-contained library for agents and designers working on `Stamped-Energy/Stamped-Energy-Website` (a public repository, so commit nothing confidential here). Everything lives here so you do not have to clone `stamped-external`, `stamped`, or `clapboard` just to inspect a machine part, twin icon, mascot state, animation reference, token, or brand board.

> **Public-site boundary:** Nothing inside `design-library/` may reach the live `stamped.work` site. It sits outside `public/`, `app/`, and the Next.js bundle, and is excluded from `tsconfig.json` and ESLint. Items flagged `"publicSafe": false` in `index.json` carry internal or client names and must never be copied to public pages.

> **Quality bar:** the approved look and its tests are in [`docs/design/QUALITY_BAR.md`](../docs/design/QUALITY_BAR.md).

## Quick start

- **Building something new? Start with [`kit/`](kit/README.md):** approved frames, starter files, editable drawings and preview tools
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
| `machines/` | 18 detailed isometric anatomy machines (assembled light + dark SVGs, 156 split named part SVGs, `build.mjs`, `manifest.json`, vendored MIT anatomy kit) + exploded Figma SVG board | `stamped-external` (`eafa12f`), disk |
| `twin-kit/` | Canonical living digital twin prototype kit (49 machine archetypes × 5 states = 245 SVGs, composer, layouts, zones, flows, building, coverage, tools), product UI twin components/lib/SVGs, living-twin reference specs (8 plant lines), zoom-motion scripts | `stamped` (`ab0f7657`), `stamped-external` (`eafa12f`) |
| `mascot/` | Product UI mascot engine & React components (MIT bloub base, includes newer `calm` reduced-motion mode). Website copy in `components/v2/mascot/StampedMascot.tsx` is indexed in place | `stamped` (`ab0f7657`) |
| `motion/` | Clapboard Remotion film sources (`stamped-film`, `-v2`, `-agents`, `-day`, `-rewind`, `motion-design-SKILL.md`) as reference + Hairline (MIT) reference notes. Website motion components in `components/v2/` and `components/motion-slots/` are indexed in place | `clapboard` (`c29c6cd`), Hairline |
| `components/` | Figma element boards (`01–11`, `ui-01–04`), product UI CSS styles (30 files) and React effect hooks (8 files), product UI spec & 11 Mermaid diagrams | `stamped-external` (`eafa12f`), `stamped` (`ab0f7657`) |
| `tokens/` | `stamped-tokens.yaml`, `stamped-design-system.md`, `design-system.md`, `operational-ui-design.md`. Locked website tokens live in `styles/theme.css` and `docs/design/brand-tokens.md` | `stamped-external` (`eafa12f`) |
| `brand/` | Brand book (HTML volumes 01–05), brand directions v3 (boards A/B/C; C is superseded), moodboard provenance & teardowns, clapboard brand pack, footer reference pointer | `stamped-external` (`eafa12f`), `clapboard` (`c29c6cd`) |
| `gallery/` | Static local HTML gallery (never a site route or sitemap entry) | generated/maintained here |
| `scripts/` | Splitter, index builder, verifier, and bundle-isolation checker | maintained here |

## Usage rules (locked on branch `cursor/v2-editorial-website-9a31`)

1. **Colour tokens (locked 22 Dec 2026):**
   - Ground: `#FFFFFF` (no beige `#FAFAF9` / `#F3F2EE`)
   - Ink / secondary: `#0B0E11`
   - Primary accent: `#F75440` with **white text only**
   - Surface plate: `#F6F6F7`, hairline: `#E5E7EB`, muted ink: `#475569` / `#334155`
   - Semantics (state only): constraint `#1D4ED8`, verified `#25774F`, fault `#D0312D`, modelled `#334155`
2. **Typography (locked 22 Dec 2026):**
   - Display: `Hanken Grotesk` (300/400/500, >= 28px)
   - Body / UI: `DM Sans` (400/500, <= 20px)
   - Data / mono: `Azeret Mono` (400/500/600). `Spline Sans Mono` and `IBM Plex Mono` are dropped for new website work.
3. **Colour on machines shows state only.** Anatomy figures stay ink and clay grey with a single `#F75440` coral accent on the sensor or component the twin reads. Twin archetype SVGs use colour strictly for state (`normal`, `constraint`, `bottleneck`, `selected`, `dimmed`).
4. **Isometric twin restraint.** Use the isometric plant twin only where seeing the whole line genuinely helps. Do not paste it as wallpaper or filler behind copy.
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
