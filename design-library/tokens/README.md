# Tokens

Decks and documents take their colours, fonts and sizes from [`../collateral/tokens.css`](../collateral/tokens.css). The website takes them from `styles/theme.css`.

## Website (locked 22 Dec 2026 — indexed in place)
- `styles/theme.css` — CSS variables (`--brand-*`, semantic tokens, motion easing)
- `styles/v2-editorial.css` — editorial layout styles
- `docs/design/brand-tokens.md` — human + agent summary

Locked palette: `#FFFFFF` ground, `#0B0E11` ink, `#F75440` orange, `#F6F6F7` plate, `#E5E7EB` hairline, `#1D4ED8` constraint, `#25774F` verified, `#D0312D` fault, `#334155` modelled.
Small orange text on light surfaces: `#C2361F` (`accent-text`, 5.47:1 on white, 5.06:1 on `#F6F6F7`).
Contrast on orange: On `#F75440` orange fills, white text only: primary buttons >= 14px weight 600 (brand exception), full orange bands/footer >= 24px (3.33:1 WCAG large text). No small white text on orange, and no dark/obsidian text or buttons on orange.
Brand pairing: **DO NOT put `#F75440` orange on top of `#0B0E11` black/obsidian.** Even though `#F75440` on `#0B0E11` passes WCAG at 5.80:1, it is disallowed by Stamped's brand pairing rule. Use orange on white, white on orange (buttons >= 14px weight 600, or bands >= 24px), or white on black. `design-library/kit/reference/home-limits-desktop.jpg` and `design-library/kit/reference/home-limits-phone.jpg` are legacy frames from before 26 Dec 2026 that show orange on an obsidian chapter. They are pending Vinayak's call and must NOT be copied for new work.
Spacing scale: 4, 8, 12, 16, 24, 32, 48, 64, 96px.
Locked type: `Hanken Grotesk` (400/500, >= 24px; weight 300 is retired), `DM Sans` (400/500, <=20px), `Azeret Mono` (400/500/600).

## Product & external references (stored here)
- `stamped-tokens.yaml` — 7 Dec token export from `stamped-external` (superseded 29 Dec 2026)
- `stamped-design-system.md` — cross-surface token specification
- `design-system.md`: earlier brand system doc (superseded 26 Dec 2026; Spline Sans Mono and warm-stone neutrals)
- `operational-ui-design.md` — product workbench UI specification (reference)
- Product UI CSS tokens also live in `../components/product-ui-styles/tokens.css`.

## Rules added 26 Dec 2026

The contrast, pairing, spacing, type step, Azeret Mono and fixed nav mark rules live in [`../../DESIGN.md`](../../DESIGN.md) and [`../../docs/design/brand-tokens.md`](../../docs/design/brand-tokens.md). Those two win over the older exports in this folder. `stamped-tokens.yaml` is a 7 Dec export kept for reference; its beige canvas values are not used.
