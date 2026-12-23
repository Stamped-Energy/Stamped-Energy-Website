# Proof: the kit draws what the screens show

`baseline` = the r2 company-map renderer (`site.mjs`, before the kit). `kit` = `composer/compose.mjs` reading `layouts/*.json` and the parts in `parts/`. Both at 1400 x 900, same view options.

| Scene | Pixels differing (of 1,260,000) | Notes |
| --- | --- | --- |
| Plant 1 | 0 | Identical |
| Plant 2 | 0 | Identical |
| Plant 3 | 0 | Identical |
| Company | 1,794 | Only the dock doors of Plants 2 and 3 moved. The r2 renderer drew docks without the plant's `y` offset, so they sat in the wrong place on the company map; the kit fixes that. |
| Line A | Side by side | `layouts/line-a.json` was made with `tools/line-to-layout.mjs` from the r3c line spec. Same machines, order, zones, flows and coverage as the r3c line view. |

The plant comparisons were run with `reserveLettering` off, to match r2 exactly. With it on (the default from r4), machine labels move off department lettering, which fixes the Plant 2 inspection label and the GR-1 label touching "Broaching and hobbing".

Files: `plant-1-compare.png`, `plant-2-compare.png`, `plant-3-compare.png`, `company-compare.png`, `line-a-compare.png`.
