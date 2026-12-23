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
