# Industry page review (automotive vs rest of site)

Review run against `cursor/industry-pages-8b5e-8b5e`, comparing `/industries/automotive` to homepage, `/platform`, `/solutions`, `/industries`, `/about`, and field-note patterns.

## Findings and fixes

| Severity | Finding | Fix |
|----------|---------|-----|
| High | Records intro on steel/cement/pharma/chemicals appended `WORLD_MODEL_DIGITAL_TWIN_GLOSS` ("working digital twin", "one shift clock" era wording) | Replaced with approved `WORLD_MODEL_RECORDS_INTRO` on every industry page |
| High | Non-auto agent charts fell back to automotive defaults ("Billet exit temp", press tonnage, IH/FP lines) | Phase 2: per-industry `chartConfig` on all four agents |
| High | `RecordsClockVisual` world-model sidebar hard-coded forging/auto states | Added `records.modelStates` + `eventTime`; automotive wired; other pages get their own in Phase 2 |
| Medium | Worked-decision lifecycle "Proposed" said `Best of ${tested} fixes` (e.g. Best of 30) | Uses `worked.bestLabel` (e.g. Best of 11 safe) |
| Medium | Automotive hero used rolling-mill `/brand/v2/story-hot-bar.jpg` | Automotive → `/brand/v2/press-steel-hall.jpg`; steel → `story-hot-bar.jpg` |
| Medium | Industry FAQ reimplemented `FaqSection` with hex colours | Now composes shared `FaqSection` + other-industries footer |
| Medium | Results heading hard-coded; figures re-sorted by % | Uses `page.results.heading`; keeps approved figure order |
| Low | `AgentMiniChart` used `--font-dm-sans` / `--font-azeret-mono` | Switched to site `--font-sans` / `--font-mono` |
| Low | Duplicate React `key` on loss-stage `article` | Removed; key stays on `ScrollDriftCard` |
| Medium | Stage cards / records rows thinner on non-auto (no `visualSrc`, `chips`, `shortRecord`) | Phase 2 brings full automotive-parity fields |
| Medium | Non-auto `showFloorFigures: false` hid the five approved result figures | Phase 2 sets `showFloorFigures: true` (only the five allowed figures; no invented numbers) |
| Low | Industry pages use `#5C6168` body grey vs theme `on-surface-variant` `#475569` (blue-slate) | Kept `#5C6168` on industry instruments per brand/deck neutral rule; theme migration is site-wide, out of scope |
| Low | `records.sheetLabels` unused in UI | Left on type for future sheet visual; not shown |
| Low | `AgentMarkCanvas.tsx` unused | Not deleted this pass |

## Animation wiring (verified in code)

- `IndustryScrollScene` + `useTrack` sets CSS `--sp` with `restAt: 1` so finished state is visible without JS / under reduced motion.
- Consumers: process strings (`istr-*`), records clock (`irc-*`), verify chart (`ivc-col`), results grid (`irs-grid`).
- Hero uses `ScrollParallax`; stage cards use `ScrollDriftCard`.
- FAQ / start band / closing use site shared patterns (`FaqSection`, obsidian start band, `V2ClosingBand`).

## Open follow-ups

- Lane SVG motifs inside `RecordsClockVisual` (waveform / soft lot / run bars) remain illustrative forging-shaped geometry; labels and model states are per industry. Full motif packs per vertical would be a larger visual pass.
- Theme.css still ships blue-slate `#475569` as `on-surface-variant`; industry pages correctly prefer `#5C6168`.

## Quality pass (31 Dec 2026)

The animation wiring listed above (`IndustryScrollScene`, `ProcessStringsVisual`, the verify columns) has been replaced by the site's shared scenes. See ADR-074.
