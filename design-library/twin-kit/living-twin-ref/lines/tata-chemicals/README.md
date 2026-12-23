# Tata Chemicals twin

Illustrative twin of the line, not a live Stamped deployment. Internal: keep this name off public pages.

- `spec.json`: the layout spec.
- `stills/normal@2x.png`, `stills/normal-1x.png`
- `stills/reactor-selected@2x.png`, `stills/reactor-selected-1x.png`

Re-render with `node render.mjs --spec lines/tata-chemicals/spec.json` from the twin root.

## Assumed equipment
Drawn with a dashed footprint (and an "assumed" tag unless the whole twin is assumed).
- Everything: generic chemical process (reaction, separation, drying, utilities) with batch records, DCS tags and lab results as data sources

## Known weak spots
- Generic process, not a site or product
- Utilities zone is sparse

No plant figures are shown. Callouts carry names and states only, marked as example scenarios.
