# Design Note: Self-Contained Design Library (`design-library/`)

**Date:** 23 Dec 2026 (IST)
**Branch:** `design-library/consolidate` (base: `cursor/v2-editorial-website-9a31` at `804f382`)
**Author:** Vinayak-RZ (Design executor)

## 1. Problem and user
Agents working on `Stamped-Energy/Stamped-Energy-Website` (now a **private** repo as of 23 Dec 2026, 1:10 PM IST) currently have to jump across multiple repos (`stamped-external`, `stamped`, `clapboard`) and local workspace folders to find machine drawings, individual machine parts, twin-kit assets, mascot code, Remotion/web animations, tokens, and brand references.

When this ships, any agent or designer opening this repo has one searchable, self-contained `design-library/` with every asset, its source commit, licence, status (`canonical` / `reference` / `superseded`), client-name safety flag, and a local visual gallery, while zero bytes of `design-library/` leak into the public website bundle, `public/`, routes, or sitemap.

## 2. Constraints (facts)
- Repo `Stamped-Energy/Stamped-Energy-Website` is private (verified via GitHub API, 23 Dec 2026).
- Another worker owns `/workspace/stamped-website/Stamped-Energy-Website` (PR #45). This work lives in a separate git worktree (`/workspace/des39-website-wt`) and opens a separate PR based on `cursor/v2-editorial-website-9a31`.
- `external/` submodule entry must stay untouched.
- No credentials, no MP4/MOV/WAV/video files, no backend code without visual purpose, no large raster renders when vector exists.
- Hairline (`@lucasmarkes/hairline`, MIT) stock brand marks must never ship in Stamped work.
- All `design-library/` files stay outside `public/`, `app/`, and the Next.js build output.
- Website tokens locked 22 Dec 2026: `#F75440` orange, `#FFFFFF` ground, `#0B0E11` ink, `Hanken Grotesk` (300/400/500, >=28px), `DM Sans` (400/500, <=20px), `Azeret Mono` (400/500/600).
- Client-named plant specs and examples may be stored now that the repo is private, **provided** every item carrying a client name is flagged in `index.json` (`publicSafe: false`, `clientNamesFlag`) so nothing ships publicly.

## 3. Source audit (facts)
| Source | Commit / State | Notes |
|---|---|---|
| `Stamped-Energy/stamped-external` | `eafa12fd4384` (22 Dec 2026, PR #326 merged) | PR #325 & #326 (18 machine-anatomy figures), PR #324 (moodboard provenance), `figma-elements`, `brand-book`, `brand-directions-v3`, `product-ui`, `living-digital-twin`, `stamped-tokens.yaml`. |
| `Stamped-Energy/stamped` | `ab0f76573ac7` (13 Dec 2026) | `ui/twin-prototype/kit` (canonical, includes `coverage/` + latest `compose.mjs`), `ui/twin`, `ui/app/src/components/twin`, `lib/twin`, `components/mascot`, `lib/mascot` (newer `calm` reduced-motion mode), `lib/effects`, `styles/`, `public/twin`, `public/estate`. |
| `Vinayak-RZ/clapboard` | `c29c6cd32281` (18 Dec 2026) | All 5 Remotion film dirs (`stamped-film`, `-v2`, `-agents`, `-day`, `-rewind`), `brands/stamped`, `skills/motion-design`. Frame-based Remotion code; stored as `reference`. |
| On disk | Checked 23 Dec 2026 | `twin-kit` duplicates `stamped/ui/twin-prototype/kit` (stale: lacks `coverage/` and older `compose.mjs`), so excluded. `figma-elements` duplicates `stamped-external/design/figma-elements` (stale: lacks `render-win.mjs`), so excluded. Included: `exploded-machine-figma/v2-11-exploded-machine-components.svg`, `twin-zoom-motion` JS scripts (no PNG/videos), `hairline/README.md`. |
| Website itself | `804f3829f186` | `components/v2/**`, `components/motion-slots/**`, `lib/mascot/**`, `lib/content/exploded-machines.ts`, `styles/theme.css`, `styles/v2-editorial.css`, `docs/design/**`, `public/brand/v2/**`. Indexed **in place**, never duplicated. |

## 4. Real alternatives considered
1. **Top-level `design-library/` (chosen)**
   - Pros: Next.js ignores top-level directories; zero bundle risk; clean exclusion in `tsconfig.json` and ESLint; easy for humans and agents to navigate and script against.
   - Cons: Repo working tree grows by ~35–45 MB (mostly lossless 1dp machine-anatomy SVGs, which compress much smaller in git packs).
   - Rules out: Direct static imports from `app/` without consciously copying/promoting an asset to `public/` or `components/` (which is a desirable safety gate).
2. **Place inside `docs/design/library/`**
   - Pros: Keeps design docs grouped under `docs/`.
   - Cons: Mixes heavy executable source/SVG/Remotion code with markdown docs and risks collision with PR #45's `docs/design/INSPIRATION.md` work.
3. **Keep only pointers/git submodules to external repos**
   - Pros: Tiny website repo.
   - Cons: Directly fails Vinayak's goal ("so that any agent won't have to go to stamped-external or any other repo to get things").

## 5. Chosen option and tradeoffs
Top-level `design-library/` with 7 groups: `machines/`, `twin-kit/`, `mascot/`, `motion/`, `components/`, `tokens/`, `brand/`, plus `gallery/`, `scripts/`, `README.md`, and generated `index.json`.

Tradeoff accepted:
- We store **lossless** 1dp SVGs for all 18 machine-anatomy figures (light + dark assembled + light split parts by real `sections.json` part names, preserving every `<g id>` and recording exact painter's-order `zOrder` in `manifest.json`). This keeps 4× zoom crispness at the cost of working-tree size (~40 MB), while dropping ~38 MB of redundant `@2x/@4x` PNG renders and all videos.
- Remotion scenes from `clapboard` are kept intact as `reference` with declared dependencies (`remotion`, `@remotion/*`) and cross-links where web equivalents already exist (`AskAiShowcase`, `StampedMascot`). We do not blindly rewrite complex multi-second Remotion compositions into brittle web code.
- Where a product UI component uses internal data fetching/stores, we include the source under `twin-kit/product-components/` flagged `reference` and note its external data dependencies clearly so agents see the full visual logic and example data without breaking the website build.

## 6. Risks and failure modes
- **Painter's order interleaving on split machine SVGs:** Machine-anatomy SVGs interleave sections (e.g. `base`, `structure`, `base-2`). Naive stacking of `parts/*.svg` alphabetically breaks occlusion. Mitigation: `manifest.json` records exact DOM z-order of every `<g id>`; our verification script reconstructs the DOM using `zOrder` and asserts byte/element match against `assembled-light.svg`, and the gallery's reassembly mode renders parts in exact `zOrder`.
- **Client-named files leaking to the public site:** Mitigation: `design-library/` sits outside `public/` and `app/`; `check-bundle-isolation.mjs` greps `.next/`, `public/`, and sitemap/routes; `index.json` flags every file containing client/internal plant names with `publicSafe: false`.
- **Typecheck / lint pollution:** Mitigation: exclude `design-library` in `tsconfig.json` (alongside `external`) and ESLint ignore list.
- **Secret leakage from copied scripts/docs:** Mitigation: scan the entire staged git diff for token/key patterns before push, and never include remote URLs.
- **Merge conflict with PR #45 on `AGENTS.md` / `DESIGN.md`:** Mitigation: add only a single minimal line in each file at a stable spot.

## 7. Premise check
The ask is sound: consolidating assets into one indexed private-repo library removes multi-repo friction for agents and keeps machine parts directly reusable. The earlier public-repo constraint was resolved by Vinayak making `Stamped-Energy-Website` private on 23 Dec 2026. The main discipline to enforce is keeping `design-library/` strictly separate from the shipped public site build.
