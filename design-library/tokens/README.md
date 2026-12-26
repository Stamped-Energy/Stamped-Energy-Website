# Tokens

## Website (locked 22 Dec 2026 — indexed in place)
- `styles/theme.css` — CSS variables (`--brand-*`, semantic tokens, motion easing)
- `styles/v2-editorial.css` — editorial layout styles
- `docs/design/brand-tokens.md` — human + agent summary

Locked palette: `#FFFFFF` ground, `#0B0E11` ink, `#F75440` orange (white text only), `#F6F6F7` plate, `#E5E7EB` hairline, `#1D4ED8` constraint, `#25774F` verified, `#D0312D` fault, `#334155` modelled.
Small orange text on light surfaces: `#C2361F` (`accent-text`, 5.47:1 on white, 5.06:1 on `#F6F6F7`).
Contrast on orange: white on `#F75440` is 3.33:1, allowed on primary buttons as a brand exception and on orange bands only for text 24px or larger.
Brand pairing: generally no orange on top of black or obsidian. Use orange on white, white on orange, or white on black.
Spacing scale: 4, 8, 12, 16, 24, 32, 48, 64, 96px.
Locked type: `Hanken Grotesk` (300/400/500, >=28px), `DM Sans` (400/500, <=20px), `Azeret Mono` (400/500/600).

## Product & external references (stored here)
- `stamped-tokens.yaml` — multi-theme token export from `stamped-external`
- `stamped-design-system.md` — cross-surface token specification
- `design-system.md` — earlier brand system doc (reference)
- `operational-ui-design.md` — product workbench UI specification (reference)
- Product UI CSS tokens also live in `../components/product-ui-styles/tokens.css`.

## Rules added 26 Dec 2026

The contrast, pairing, spacing, type step, Azeret Mono and fixed nav mark rules live in [`../../DESIGN.md`](../../DESIGN.md) and [`../../docs/design/brand-tokens.md`](../../docs/design/brand-tokens.md). Those two win over the older exports in this folder. `stamped-tokens.yaml` is a 7 Dec export kept for reference; its beige canvas values are not used.
