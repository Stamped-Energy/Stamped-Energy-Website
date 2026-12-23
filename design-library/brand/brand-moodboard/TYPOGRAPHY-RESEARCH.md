# Typography research for Stamped

Structured notes on the font research behind the Stamped brand. **Fonts are not final.** Vinayak asked Design on 21 Dec 2026 not to lock fonts just because a set was proposed, and to judge independently.

Sources: `brand-type-specimens/` in this repo (the "Fifteen trios" specimen sheets and READMEs), Brand Book Volume 01 Chapter 03 ([`../brand-book/volume-01-foundation-colour-type.html`](../brand-book/volume-01-foundation-colour-type.html)), [`../brand-book/DESIGN.md`](../brand-book/DESIGN.md) section 3, [`audit.md`](audit.md), the direction boards, and Design's font review reply to Vinayak on 21 Dec 2026.

## 1. The "Fifteen trios" specimen study

`brand-type-specimens/` holds the first three trios (four sheets including a summary). `brand-type-specimens/v2/` adds twelve more trios plus an overview of all fifteen. Each sheet sets the same Stamped words in several structures (deck title, prescription card, site hero, KPI panel, cover, one-pager, letterhead). Where the ideal face is paid, the sheet names it and sets a free file instead. Figures on the sheets are example values.

| # | Trio | Faces set on the sheet | Note on sheet |
| :--- | :--- | :--- | :--- |
| 1 | Engineering heritage | IBM Plex Sans, IBM Plex Mono, IBM Plex Serif | SIL Open Font License |
| 2 | Swiss precision | Instrument Sans, JetBrains Mono, Instrument Serif | Free stand-in for the paid Suisse Int'l / Suisse Int'l Mono / Suisse Works family |
| 3 | German industrial | D-DIN, Red Hat Mono, Newsreader | D-DIN by Datto, SIL Open Font License |
| 4 | Luxury, editorial | Fraunces, Fragment Mono, Manrope | Free stand-in for Canela; Manrope stands in for Söhne |
| 5 | Fashion display | Bodoni Moda, Martian Mono, Public Sans | Free stand-in for Ogg; Public Sans stands in for Graphik |
| 6 | Editorial cover | Cormorant Garamond, Spline Sans Mono, Figtree | Free stand-in for GT Super; Figtree stands in for GT America |
| 7 | Financial grotesque | Satoshi, DM Mono, Literata | Free stand-in for Söhne; Literata stands in for a text face such as Tiempos |
| 8 | American gothic | General Sans, Azeret Mono | Free stand-in for GT America |
| 9 | Swiss professional | Switzer, Intel One Mono, EB Garamond | Free stand-in for Graphik |
| 10 | Industrial grotesque | Schibsted Grotesk, Inconsolata, Petrona | Free stand-in for Neue Haas Grotesk |
| 11 | Deep-tech product | Geist, Geist Mono, Geist Serif | These are the faces themselves; nearest paid cousin for the sans: ABC Diatype |
| 12 | Geometric industrial | Outfit, Sono, Fraunces at text size | Free stand-in for Aeonik |
| 13 | Technical grotesque | Space Grotesk, Commit Mono | Commit Mono stands in for Berkeley Mono |
| 14 | Quiet, Apple | Inter, Roboto Mono, Source Serif 4 | Free stand-in for SF Pro, SF Mono, and New York |
| 15 | Quiet, Linear | Plus Jakarta Sans, Spline Sans Mono | Free stand-in for PP Neue Montreal |

The specimen files are PNG and PDF and live on `main` under `brand-type-specimens/`, not in this folder.

## 2. What was in use before this round

From `audit.md` (early 21 Dec 2026): the 7 Dec Industrial Workbench system used DM Sans (display, headings, body, labels) and Spline Sans Mono (machine codes, tags, timestamps, numbers). Older docs still referenced Space Grotesk, Inter and Geist.

## 3. The display font showdown (Brand Book Volume 01, Chapter 03)

Volume 01 compares "Vinayak's 3 favorite trios" plus the product UI baseline, all at Medium `500` and Semibold `600`:

| # | Candidate | Shown as | Volume 01 note |
| :--- | :--- | :--- | :--- |
| 01 | Quiet, Apple | Inter Tight (paid: SF Pro), 500 / 600 | Recommended lead. Paired with IBM Plex Mono. Proven on "PLANT PHYSICS FIRST." and the ultra-clean Semibold 600 hero. Crisp Swiss tension, zero fragility |
| 02 | Quiet, Linear | Plus Jakarta Sans (paid: PP Neue Montreal), 500 / 600 | Warmer Linear-grade editorial poise, generous counters |
| 03 | Geometric Industrial | Outfit (paid: Aeonik), 500 / 600 | Sharp geometric precision, circular bowls, hardware authority |
| 04 | Product baseline | DM Sans (unified single family), 500 / 600 | Shared with the 7 Dec Workbench product UI; maximum web-to-product continuity |

## 4. Why Light 300 heroes were rejected

Earlier direction boards (B1, B1+ v1, agency v2) set monumental Inter Tight Light `300` / `400` headlines, following Forgis's light-weight display. The Brand Book retires thin Light `300` on hero headlines: display uses confident Medium `500` / Semibold `600` with tight tracking (`-0.03em` to `-0.04em`, leading `0.98` to `1.06`) so Stamped reads as solid and industrial. "Thin Light 300 weight used on hero headlines" is on the Brand Book anti-pattern checklist.

## 5. Why Spline Sans Mono was rejected

Vinayak said on 21 Dec 2026 that he did not like the mono used for telemetry such as "QT-1" and temperature readings, which was `Spline Sans Mono`. It was replaced by `IBM Plex Mono`, with `JetBrains Mono` shown alongside as an alternate on the typography board. "Spline Sans Mono used anywhere" is on the Brand Book anti-pattern checklist.

## 6. Current open recommendation

Design's recommendation on 21 Dec 2026, open for Vinayak's call:

- **Display:** `Inter Tight` 500 / 600.
- **Body and product UI:** `DM Sans`.
- **Telemetry and indices:** `IBM Plex Mono`, `JetBrains Mono` as alternate. Always `tabular-nums`.
- **Future paid upgrade for display:** `Suisse Int'l` or `Neue Haas Grotesk`, both with Swiss industrial weight.
- **Not preferred:** `Plus Jakarta Sans` and `Outfit`. Design judged both too rounded and friendly at hero scale (`Plus Jakarta Sans` reads consumer SaaS, `Outfit` reads startup template); their paid cousins `PP Neue Montreal` and `Aeonik` are better but still lean software-startup rather than heavy industry.

Scale rules from Volume 01: hero 600 at `-0.036em` / `1.00` line height; head 500 at `-0.025em` / `1.10`; body 400 at `-0.010em` / `1.50`; mono labels uppercase at `+0.120em`.
