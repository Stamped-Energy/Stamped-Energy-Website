---
name: clapboard-motion-design
description: Commercial motion craft from huashu-motion (rhythm, languages, punch-up) applied to Stamped HyperFrames and Remotion — not a second render stack.
---

# Motion design (huashu-motion doctrine)

**Source of truth:** `vendor/huashu-motion/skills/huashu-motion/` (MIT). Read upstream `SKILL.md` for the full director workflow; use this file for how clapboard applies it.

## When to open huashu-motion

| Situation | Read first |
|-----------|------------|
| Film feels like slides with easing | `references/punch-up.md`, `references/rhythm.md` |
| Picking how things should move | `references/library/README.md` → one `languages/*.md` |
| Before animating (any backend) | Write a short **rhythm sheet** per `references/rhythm.md` §2–4 |
| HyperFrames GSAP film | `references/contract.md` easing/transform rules (mirror in HF timelines) |
| Remotion/React film | Same rhythm + language; implement with `packages/remotion-templates/src/stamped-film/motion.ts` and springs where appropriate |
| Standalone launch film (HTML + `om` CLI) | Optional: run `vendor/huashu-motion/cli/bin/om` under `examples/` only — **not** the default Stamped path |

## Clapboard defaults (do)

1. **Three tests** (upstream SKILL): product-specific visuals; energy has hook → burst → peak → land; no stretch is “caption under a static card”.
2. **Route:** Stamped teasers/explainers → **hybrid** (continuous spine + one montage burst on the beat map). See `scripts/beat-map.py` / `beat_map.json`.
3. **Hook ≤ 3 s:** motion, cut, or hit before frame 90 @ 30fps — not a fade-in on an empty field.
4. **Contrast every section:** change shot scale + speed + at least one of colour density / type scale / camera push.
5. **Easing:** brand `expo.out` (`motion.curve` in `brand.json`); hard tech moves 0.25–0.5 s; holds ≥ 1.5 s on the mark. Springs only for UI-ish bounces, not every entrance.
6. **Sound on landing:** align SFX onset to visual landings; use **earshot** `kit` preset `launch` when cutting to music (`skills/audio/SKILL.md`).
7. **Treatment before build:** `treatment.md` or storyboard section with energy curve + four stills (hook, hero, densest, end) — video-director gate.

## Do not

- Do not substitute huashu’s HTML/`om render` for HyperFrames/Remotion on Stamped deliverables without explicit user choice (`docs/RENDER-BACKENDS.md`).
- Do not copy huashu demo palettes, fonts, or “Made with huashu-motion” signature into client work.
- Do not paste 20 language files into the repo — link and apply one language per film.
- Do not use composer-mode ABC scores as default; clapboard uses CC0 beds + `beat_map.json` (ABC is optional inspiration for hit placement).
- Do not animate `left`/`top` in GSAP (use transforms); in Remotion prefer `transform` + `interpolate`/`spring`.

## Punch-up checklist (static / motion-poor)

Before final render, agent confirms:

- [ ] Rhythm sheet exists; hook in first 3 s documented
- [ ] No scene > ~2 bars @ project BPM without a new event (cut, land, camera move, word)
- [ ] At least one **burst** (4–8 events/bar) in the middle third
- [ ] Shot scale changes at the hero/drop
- [ ] Motion keys aligned to `beat_map.json` downbeats for hard cuts
- [ ] `earshot timeline` + `critique` on preview mux if claiming sync or mix quality
- [ ] Reference composition: Remotion `HuashuMotionDemo` for Stamped kinetic rhythm patterns

Example: `packages/remotion-templates/src/huashu-motion-demo/HuashuMotionDemo.tsx`.