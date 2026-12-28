# Mascot

Two versions live in this repo:

1. **Website copy (in-place, indexed):** `components/v2/mascot/StampedMascot.tsx` + `lib/mascot/{behaviour.ts,engine.ts,bloub/*}`
2. **Product UI copy (`product-ui/`, canonical engine):** from `Stamped-Energy/stamped` (`ab0f7657`).
   - `product-ui/components/StampedMascot.tsx`, `MascotLab.tsx`
   - `product-ui/lib/behaviour.ts`, `engine.ts`, `bloub/*`

## Important version gap
`product-ui/lib/engine.ts` (21 Dec 2026) adds a **`calm` reduced-motion parameter** to `sample(...)`: under reduced motion the mascot keeps blinking/breathing softly while jumping between states instead of morphing, spinning, or sliding. The website's `lib/mascot/engine.ts` does **not** yet have this `calm` parameter and is a straightforward upgrade candidate.

## Licence
`bloub/` base geometry, face, expressions, profiles, and decor are **MIT License © 2026 Jérémy Perret** (full text preserved at `product-ui/lib/bloub/LICENSE`).

## Usage rules
- **One mascot per view.**
- Never place the mascot over data, charts, KPIs, or use it to replace semantic state colours.

## Decks and static collateral (Vinayak, 28 Dec 2026)
- Use the official mascot as crisp inline SVG on agent-capability or product-story slides (for example "Agents at work"), anchored cleanly in the header or a band with clear space around it.
- Style it strictly in Stamped `#F75440` orange, `#0B0E11` ink and white. No blue or green.
- The approved placement is the finalized Dec 2026 engineering deck v5 (`cd1ed255`), Slide 4: one mascot, `112px` square, top right of the header. See `docs/design/STATIC_CANVAS_AND_VISUAL_WEIGHT.md` section 9e.
