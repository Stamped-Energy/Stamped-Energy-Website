# Motion & Animations

## Website web animations (canonical, indexed in place)
All active web animations live in `components/v2/` and `components/motion-slots/` and are indexed in `index.json`:
- `ExplodedMachineStage.tsx` — scroll & interactive 30° isometric explosion driven by `data-layer` groups
- `PlatformLineAgentsStage.tsx` + `MachineLiveOverlays.tsx` — sticky connected isometric floor with zoom stages
- `AskAiShowcase.tsx` — mascot + prompt showcase (check PR #45 for scroll-driven updates)
- `SolutionMachineScrollStage.tsx`, `SolutionsAgentsOrbitStage.tsx`, `V2WorldModelScroll.tsx`, `IndustriesScrollShowcase.tsx`, `IndustryScrollRail.tsx`, `ScrollMotion.tsx`, `VernierRuler.tsx`
- `components/motion-slots/*` — A00–A12 & B01 legacy v1 slot visuals

## Clapboard Remotion sources (`clapboard/`, reference)
All 5 Remotion film directories from `Vinayak-RZ/clapboard` (`c29c6cd`):
- `stamped-film/` (58 files: `FrameMascot.tsx`, `S13AskLotsAtRisk.tsx`, `S13AskMascot8D.tsx`, `S07LivingTwin.tsx`, `S11AskMascot.tsx`, primitives, camera, motion, timing, tokens)
- `stamped-film-v2/` (9 files incl. OFL `DMSans-*.ttf` and `SplineSansMono-*.ttf`; note `Spline Sans Mono` is dropped for website work)
- `stamped-film-agents/` (`AgentsFilm.tsx`, `scenes.tsx`)
- `stamped-film-day/` (`DayFilm.tsx`, `line.tsx`, `scenes.tsx`)
- `stamped-film-rewind/` (`RewindFilm.tsx`, `Order.tsx`, `scenes.tsx`, `ui.tsx`)
- `motion-design-SKILL.md`

**Runtime note:** Clapboard scenes use Remotion's frame-based APIs (`useCurrentFrame`, `interpolate`, `spring`, `remotion`, `@remotion/fonts`) and will **not** run directly inside Next.js. They are stored as `reference`. Web equivalents already exist for the Ask AI mascot flow (`AskAiShowcase.tsx`), the living twin walkthrough (`PlatformLineAgentsStage.tsx`), and the mascot (`StampedMascot.tsx`). Other notable scenes (`S13AskLotsAtRisk.tsx`, `S13AskMascot8D.tsx`, `S11aOrderFeasibility.tsx`, `S14CompoundingOutcomes.tsx`, `DayFilm.tsx`, `RewindFilm.tsx`) are listed as web-port candidates in `index.json`.

## Hairline (`hairline-ref/`, MIT reference)
Notes and MIT licence from `@lucasmarkes/hairline` (v0.5.1, commit `034f4bf`). **Do not ship Hairline's stock brand-mark figures in Stamped work.**
