# Stamped Design Inspiration & Reference Ledger

**Last updated:** 26 Dec 2026 (IST)  
**Visibility:** Internal (this repository is **private** as of 23 Dec 2026, 1:10 PM IST). Keep credentials and temporary share links out of this file. Never place external reference screenshots in `public/` or serve them on the live site.  
**Rule:** Read this file before starting design work on `stamped.work`. When a new external or internal reference informs a design decision, add an entry with its exact URL, what we took, where it lives, what must not be copied, and its status (`in use`, `explored only`, or `retired`).

Companion docs:
- Brand & token spec: [`DESIGN.md`](../../DESIGN.md) and [`brand-tokens.md`](brand-tokens.md)
- Forgis live motion capture notes: [`v2-handoff/FORGIS_MOTION_STUDY.md`](v2-handoff/FORGIS_MOTION_STUDY.md)
- Media licensing ledger: [`../media-licenses.md`](../media-licenses.md)
- Rebuild design note (23 Dec 2026): [`../design-notes/2026-12-23-homepage-scroll-rebuild.md`](../design-notes/2026-12-23-homepage-scroll-rebuild.md)
- Moodboard binary releases (private org repo `Stamped-Energy/stamped-external`): [`design-assets-2026-12-21`](https://github.com/Stamped-Energy/stamped-external/releases/tag/design-assets-2026-12-21) and [`design-assets-2026-12-21-v3`](https://github.com/Stamped-Energy/stamped-external/releases/tag/design-assets-2026-12-21-v3) (12 boards with provenance lines under every tile)
- Figma moodboard page: [01 Brief & Moodboard](https://www.figma.com/design/aJM33Oss85AWqtaUQ27hvB/01-Stamped-Brand---Foundations?node-id=15-2)

---

## 1. Structure & Scroll Motion

| Reference | URL | What we take | Where it appears | Must not copy | Status |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Forgis** (homepage, `/product`, `/technology`, `/deployments`) | https://www.forgis.com | Full-bleed dark video hero contracting on scroll; pinned scroll chapters; high-contrast Obsidian/White/Signal alternation; rotating brand mark tied to scroll; quiet closing mark | `V2HomeHero`, `V2WorldModelScroll`, `V2ClosingBand`, `EditorialNavbar`, overall page cadence | Glow gradients, fake live telemetry tickers, yellow accent, news marquee, Forgis copy or trademarks | **in use** |
| **Nominal** | https://nominal.io | Dark hardware hero with clean editorial type; real UI proof bands ("agents do the digging") | `AskAiShowcase`, `V2VerificationBand` rhythm | Their brand palette, exact card chrome, product copy | **in use** (principle) |
| **Hadrian** | https://hadrian.co | Real factory-floor documentary photography grids and operational seriousness | Photography direction across homepage & inner routes | Their imagery or layouts verbatim | **explored only** |
| **Machina Labs** | https://machinalabs.ai · https://machinalabs.ai/capabilities | Industrial-tech capability framing and bold hardware scale | Board 02 & Board 10 benchmarks | Dark neon overlays, competitor framing | **explored only** |
| **Linear** | https://linear.app · https://linear.app/method | Hairline editorial restraint, crisp product-method storytelling, calm UI contrast | `V2RecordsScatter`, `EditorialNavbar` restraint | Purple/indigo SaaS gradients or Linear dark theme defaults | **in use** (principle) |
| **Stripe / Stripe Press** | https://stripe.com · https://press.stripe.com/built-to-grow | Editorial publishing hierarchy, crisp product card clarity | Long-scroll reading rhythm, Field Notes & FAQ | Stripe mesh gradients, financial copy patterns | **explored only** |
| **Vercel** | https://vercel.com | Clean architectural technical diagrams and monochrome contrast | Technical diagram clarity rules | Triangle brand geometry, black-on-white SaaS boilerplate | **explored only** |
| **Anduril / Applied Intuition / Saronic** | https://anduril.com · https://appliedintuition.com · https://saronic.com | Defence/autonomy visual gravity and full-bleed hardware framing | Board 02 peer benchmarking | Defence tone or militaristic copy | **explored only** |
| **Agency benchmarks (Board 08)** | https://ethiack.com/ · https://obys.agency/ · https://www.polestar.com/us/ · https://teenage.engineering/ · https://teenage.engineering/products · https://koto.studio/ · https://www.pentagram.com/ · https://rivian.com/ · https://www.instrument.com/work | Chiaroscuro lighting, scale tension (display vs whisper mono), single-subject framing, 45–60% negative space, matte hardware craft | Agency craft bar (`docs/design/v2-handoff/`) | Copying any single studio signature | **explored only** |
| **Captured, no teardown notes (Board 08)** | https://locomotive.ca/en · https://www.wearecollins.com/ · https://daylightcomputer.com/ · https://studiofreight.com/ · https://www.instrument.com/ | Captured into moodboard archive for motion/editorial reference; no written notes yet | Archive only | — | **explored only** |
| **CVector** (ADR-016 to ADR-021, 11 Aug 2026) | *(no canonical URL recorded in repo)* | Earlier homepage, navbar dropdowns, About story rhythm, and `/platform` column rhythm | Replaced by Editorial v2 (22 Dec 2026) & scroll rebuild (23 Dec 2026) | Do not restore CVector chrome, beige grounds, or Space Grotesk/Inter stack | **retired** |

---

## 2. Navbar, Wordmark & Footer

| Reference | URL | What we take | Where it appears | Must not copy | Status |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Forgis plant scenes** (product, Hyperion) | https://www.forgis.com | Ground with no hard edge; soft contact shadows; material moving in the open and never under a machine; colour only on the machine that matters; pieces that move at slightly different times | `lib/plant/ground.ts`, `lib/plant/assembly.ts` | Their machines, layout, dark fog, copy | **in use** |
| **Forgis rotating brand emblem** | https://www.forgis.com | Scroll-linked continuous rotation on the brand mark (we rotate the Stamped octagon pinwheel gently ~23°+ across scroll rather than a full dizzy spin) | `EditorialNavbar` (`StampedMarkSvg`), `V2ClosingBand` quiet mark | Full 360°+ distracting spin or Forgis floating position | **in use** |
| **Retracting capsule navbar pattern** | *(requested directly by Vinayak, 23 Dec 2026)* | Full frosted bar at top; retracts on scroll down past 96px into a centred 48x48px mark showing **only** the rotating vector mark; expands on scroll up, hover, focus, or tap. Per `DESIGN.md` section 5a, the collapsed mark needs a solid opaque backing and a top safe zone (mark height plus 16px) on desktop, or docks to a top corner with a 16px inset on phones, keeping a 48x48px tap target, so it never overlaps text or charts | `components/v2/layout/EditorialNavbar.tsx` | Scroll progress hairline (removed per feedback), oversized pills that block headings | **in use** |
| **Stamped Wordmark Option C** | Internal (`app/layout.tsx`, `public/brand/v2/stamped-mark.svg`) | Loaded genuine **Hanken Grotesk 600** (`font-semibold`, `tracking-[-0.035em]`, `18px`, `22px` vector mark, `7px` gap) after discovering weight 600 was missing and faux-bolded by the browser | `EditorialNavbar`, `EditorialFooter` (scaled proportionally) | Faux-bold CSS weights or rasterized PNG logo marks | **in use** |
| **Parley-style engraved footer** | *(referenced in commit `ce7bdad`; external source URL not recorded in repo — marked unverified below)* | Calm editorial footer layout with engraved/technical grounding | `components/v2/layout/EditorialFooter.tsx` | Any external brand assets or copy | **in use** (adapted) |

---

## 3. Copy & Voice

| Reference | URL / Location | What we take | Where it appears | Must not copy | Status |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Stamped Copy SSOT & Positioning** | `lib/content/v2-home.ts`, `Stamped-Energy/stamped-external` `copy/STAMPED_COPY_GUIDE.md` | H1 `Turn plant data into action.` is retired. Live site hero: `Find and test better ways to run your plant.` Locked short headline in the copy guide: `AI that finds and tests better ways to run your plant.` Locked tagline: `AI for plant operations.` Main public line: `Stamped finds what could run better in your plant, recommends improvements and tests them before the line changes.` Also take concrete plant-floor stories, and never say `ML` alone | All pages & components | Meta UI instructions ("Scroll to separate…", "Switch machines…", "Click to explore…"), invented KPIs, literal `[N]` placeholders | **in use** |
| **Vinayak's editorial copy rules** | Internal skill `write-like-vinayak` & 22 Dec 2026 feedback | Pure product/brand copy; zero tracked-out mono eyebrows above every heading; zero decorative `01/02/03` on non-sequential sections; zero redundant subheads repeating the headline | Homepage & inner pages | Generic B2B SaaS hype ("unlock", "supercharge", "revolutionize") | **in use** |

---

## 4. Typography, Colour & Graphic Language

| Reference | URL | What we take | Where it appears | Must not copy | Status |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Josef Müller-Brockmann — *Beethoven* (1955)** | https://commons.wikimedia.org/wiki/File:Josef_M%C3%BCller-Brockmann._beethoven_poster(1955).jpg | Mathematical 16-band nested concentric circular arcs (rare brand moment only) | `V2VerificationBand` (max 1 per page, gentle scroll turn) | Never paste arcs on the hero, UI cards, closing orange CTA, or repeated layouts | **retired** from page design (reference only) |
| **Josef Müller-Brockmann — 1957 orange grid poster** | https://commons.wikimedia.org/wiki/File:Josef_M%C3%BCller-Brockmann_1957.jpg | Disciplined column grid and assertive flat orange blocks | Section proportions & Signal Orange discipline | Literal poster layouts | **explored only** |
| **Müller-Brockmann — *Raster Systeme* & *Musica Viva*** | https://commons.wikimedia.org/wiki/File:Raster-Systeme-Cover.jpg · https://commons.wikimedia.org/wiki/File:Musica_Viva._M%C3%BCller-Brockmann.jpg | Ruled Swiss grid discipline | Layout spacing & hairline structure | Diagonal poster rotations in UI chrome | **explored only** |
| **Armin Hofmann — *Form & Farbe* (1951)** | https://commons.wikimedia.org/wiki/File:Form_Farbe_Gewerbemuseum_Winterthur_1951.jpg | Giant display words on black against whisper-small technical facts | Obsidian section scale contrast | — | **explored only** |
| **Kunsthalle Basel posters (1959, 1962)** | https://commons.wikimedia.org/wiki/File:1959_-_Kunsthalle_Basel_-_4_Bildhauer.jpg · https://commons.wikimedia.org/wiki/File:1962_-_Kunsthalle_Basel_-_Rothko_Chillida.jpg · https://commons.wikimedia.org/wiki/File:Kunsthalle_Basel_Gubler_Zurkinden_1959.jpg | Stacked flat-colour fields and strict colour economy | Flat Signal Orange `#F75440` + pure `#FFFFFF` type | Black text on orange (rejected) | **explored only** |
| **NASA Graphics Standards Manual (1976)** | https://archive.org/details/NASA_Graphics_Standards_Manual | One signal colour paired strictly with neutral grey and white; logotype colour-use rules | Colour restraint (`#F75440` + `#0B0E11` + `#FFFFFF`) | NASA worm/meatball shapes | **in use** (principle) |
| **Olivetti / Giovanni Pintori (2 Archive.org scans)** | https://archive.org/details/lfapintori0042 · https://archive.org/details/lfapintori0026 | Sculptural lettering and flat panels framing technical tiles (**unknown copyright status; internal moodboard reference only**) | Internal moodboard Board 05 only | Never publish or reproduce scans | **explored only** |
| **Braun Atelier catalogue (1987–88)** | https://archive.org/details/1987-88-braun-die-atelier-anlage | Matte industrial dial craft, tabular legibility, disciplined controls | Technical drawing & control vocabulary | Braun logos or exact industrial housing | **explored only** |
| **Stamped Brand Book v1.1 & Editorial v2** | `DESIGN.md`, `stamped-external` PR #322 / #324 | Pure white `#FFFFFF` ground, Obsidian `#0B0E11`, Signal Orange `#F75440` with **white text only**, Hanken Grotesk / DM Sans / Azeret Mono, `rounded` refined geometry (not 0px everywhere) | Site-wide | Beige/warm-stone grounds, amber UI, Light 300 heroes | **in use** |
| **Curated X design-craft posts (11 posts, Board 06)** | See complete list in Section 8 below | Anti-AI-slop rules, typography restraint, layout rhythm | `docs/design/v2-handoff/` & critique gates | — | **explored only** |

---

## 5. Machine Drawings & Technical Plates

| Reference | URL / Location | What we take | Where it appears | Must not copy | Status |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Stamped machine-anatomy library (PR #325, #326, #327)** | `Stamped-Energy/stamped-external` `design/machine-anatomy/` | Layered pure-vector 30° isometric plates with section metadata; scroll-driven Rotary kiln explode → hold → reassemble | `ExplodedMachineStage` (scroll-only on `/`, interactive on `/platform#inspector`) | Do not paste the whole plant isometric twin everywhere as filler wallpaper | **in use** |
| **Bespoke scroll-drawn agent SVGs (23 Dec 2026)** | `components/v2/home/V2AgentsStackingCards.tsx` | Pure functional technical drawings unique to each discipline: thermal zone profile (Process), stepped shaft + caliper (Quality), 4-lane changeover schedule (Planning), rotating radial bearing + vibration trace (Maintenance) | Four full-width sticky stacking cards on `/` | Glowing node-and-wire "AI architecture" boxes or generic icons | **in use** |
| **William Sellers & Co. Machine Tools Catalogue (1895)** | https://archive.org/details/WilliamSellersAndCoMachineToolsCatalogue1895 | Crisp orthogonal machine-tool drafting weight and hatching restraint | Board 11 drawing quality bar | Literal Victorian typography | **explored only** |
| **Quackenbush Metal-Turning Lathe & Gas Engine Governor patents** | https://commons.wikimedia.org/wiki/File:H._M._Quackenbush_Metal-Turning_Lathe_-_DPLA_-_af0524f6a00f077226e64f85092c34e4_(page_1).jpg · https://commons.wikimedia.org/wiki/File:Gas_Engine_Governor_Patent_656,_408.jpg | Part callout clarity and exploded mechanical line hierarchy | Board 11 reference | Patent frame borders | **explored only** |
| **1913 Governor ink engraving (Stamped internal)** | `hackathon-banner/src/ink-gov-1913-clean.png` (local archive) | High-contrast monochrome engraving texture | Board 04 / print archive | Overusing vintage engraving on modern UI | **explored only** |
| **VeriCut 9.5 (2024) corporate brochure sheets** | `stamped-external` `brochure/old-versions/ref/` *(no public URL recorded)* | Print brochure layout benchmarks (used when Mobbin connector lacked paid tier) | Board 04 archive | VeriCut branding | **explored only** |

---

## 6. Ask AI & Mascot

| Reference | URL / Location | What we take | Where it appears | Must not copy | Status |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **`Vinayak-RZ/clapboard` Ask AI composition** | https://github.com/Vinayak-RZ/clapboard (verified paths on `main`: `packages/remotion-templates/src/stamped-film/components/FrameMascot.tsx`, `packages/remotion-templates/src/stamped-film/scenes/S11AskMascot.tsx`, `packages/remotion-templates/src/stamped-film/scenes/S13AskLotsAtRisk.tsx`, `packages/remotion-templates/src/stamped-film/scenes/S13AskMascot8D.tsx`, `stamped/context/sources/ask-product.md`) | Scroll-staged Ask AI choreography: typed prompt → reactive mascot (`listening → thinking → answering`) → cited answer + chart/table/timeline/queue | `components/v2/shared/AskAiShowcase.tsx` (`/` and `/platform`), commit `804f382` & 23 Dec scroll-only rebuild | Auto-timers, clickable tab buttons on homepage, fake claims without `Example data` label | **in use** |
| **`bloub` mascot expression engine (MIT, Jérémy Perret)** | Local vendored `lib/mascot/bloub/` (`LICENSE` retained) | Pure-function-of-time face, eye gaze, blink, and easing math adapted onto Stamped's octagon pinwheel mask | `lib/mascot/engine.ts`, `components/v2/mascot/StampedMascot.tsx` | Keep MIT license notice intact | **in use** |

---

## 7. Photography & Video

| Reference | URL | What we take | Where it appears | Licence & status |
| :--- | :--- | :--- | :--- | :--- |
| **Mixkit #1673 — Aerial view of a factory at night time** | https://mixkit.co/free-stock-video/aerial-view-of-a-factory-at-night-time-1673/ | Looping silent VP9 WebM (`2.1 MB`, 1280×720, 24fps, 11.5s trimmed & graded) + `1600×900` poster fallback | `public/brand/v2/hero-plant-night.webm`, `hero-plant-night-poster.jpg` (`V2HomeHero`) | Mixkit Stock Video **Free License** (commercial OK, no attribution required). Verified 23 Dec 2026. retired by ADR-053, replaced by the Pexels film |
| **Pexels industrial steel mill photos (3)** | https://www.pexels.com/photo/industrial-steel-factory-interior-with-machinery-36397942/ · https://www.pexels.com/photo/wagons-with-vats-of-molten-metal-in-a-steelworks-6804258/ · https://www.pexels.com/photo/the-inside-of-a-steel-mill-8803230/ | Chiaroscuro steelworks mood references | Board 12 | Pexels licence; check per-file before shipping on live site. **explored only** |
| **HAER & Trumbull Steel (1913) archival photos** | https://commons.wikimedia.org/wiki/File:Hot_sheet_mills_-_Trumbull_Steel_1913.jpg · [HAER reheating furnace](https://commons.wikimedia.org/wiki/File:HEATED_CAKES_MECHANICALLY_TRANSFERRED_FROM_REHEATING_FURNACE_TO_RUN-OUT_LINE_OF_-43_HOT_MILL_FOR_STRIP_ROLLING._-_American_Brass_Foundry,_70_Sayre_Street,_Buffalo,_Erie_County,_NY_HAER_NY,15-BUF,25-16.tif) · [HAER generator house](https://commons.wikimedia.org/wiki/File:INTERIOR_OF_1902_GENERATOR_HOUSE._EAST_EXTERIOR_WALL_IS_AT_LEFT._CLERESTORY_AT_TOP_IS_ALSO_SEEN_FROM_THE_OUTSIDE_IN_PHOTO_-_14._-_Boston_Manufacturing_Company,_144-190_Moody_HAER_MASS,9-WALTH,4-66.tif) | Clerestory daylight, monumental scale, industrial honesty | Board 12 | Public domain archival references. **explored only** |
| **Stamped AI-generated art-direction photos (Boards 09 & 12)** | `design-assets-2026-12-21`: `hero-plant-hall.png`, `macro-machined-steel.png`, `floor-warm-stone-light.png` (+ 4 Board 12 editorial photos) | Art-direction studies showing lighting, material texture, and shadow pockets | Internal moodboard only (always label as AI-generated on boards) | Internal art-direction studies. **explored only** |

---

## 8. Complete Moodboard Catalog (Boards 01–12 & Direction Boards)

Generated from `Stamped-Energy/stamped-external` `design/brand-moodboard/REFERENCES.json` (21 Dec 2026): **12 boards**, **4 direction boards**, **87 catalogued references**, **11 X design-craft posts**, **103 provenance-labelled board tiles**.

### Direction boards & evolution
1. **Direction B1: Architectural Industrial** — obsidian gravity + industrial framing. Superseded in parts by Brand Book v1.1 (retired Light 300 display, warm-stone ground).
2. **Direction B2: Precision Editorial** — crisp Swiss white + flat Signal Orange. Rejected `Spline Sans Mono` and dense card grids; kept white ground & flat orange energy.
3. **Final Direction B1+: Stamped Brand & Foundations** — Vinayak verdict (21 Dec 2026): looked *"pretty cheap"* due to cramped reused strips, boxed dashboard feel, and black text on orange.
4. **Stamped, B1+ Agency Edition (v2)** — fixed pure white `#FFFFFF` on `#F75440`, chiaroscuro photography, scale tension, and Forgis-level scroll grammar. Later simplified further (removed warm stone, removed hero eyebrow/subline/second button/arcs, retired Light 300 hero).

### All 11 X design-craft posts (Board 06 research)
- https://x.com/RealMarvelX/status/2129124480827957477
- https://x.com/Voxyz_ai/status/2106474370860548341
- https://x.com/impeccable_ai/status/2066890036646449455
- https://x.com/RoundtableSpace/status/2093318933151658245
- https://x.com/RoundtableSpace/status/2113106821091143750
- https://x.com/birmeya/status/2121592703708282983
- https://x.com/alex_atoms/status/2124407298626027692
- https://x.com/marcthecreatorr/status/2079200716049289503
- https://x.com/WojakTheDev/status/2127843282285998425
- https://x.com/nozmen/status/2132452497927073977
- https://x.com/MomenBuilds/status/2132984874931769562

### Full `REFERENCES.json` index (87 entries)
| ID | Category | Source URL | Provenance |
| :--- | :--- | :--- | :--- |
| `forgis-home-hero` | industrial AI benchmark | https://www.forgis.com | external URL |
| `forgis-world-model` | industrial AI benchmark | https://www.forgis.com | external URL |
| `forgis-data-chaos` | industrial AI benchmark | https://www.forgis.com | external URL |
| `forgis-hyperion` | industrial AI benchmark | https://www.forgis.com | external URL |
| `forgis-pillars` | industrial AI benchmark | https://www.forgis.com | external URL |
| `forgis-control` | industrial AI benchmark | https://www.forgis.com | external URL |
| `forgis-product-hero` | industrial AI benchmark | https://www.forgis.com/product | external URL |
| `forgis-isometric` | industrial AI benchmark | https://www.forgis.com/product | external URL |
| `forgis-agent-card` | industrial AI benchmark | https://www.forgis.com/product | external URL |
| `forgis-throughput-yellow` | industrial AI benchmark | https://www.forgis.com/product | external URL |
| `forgis-overview` | industrial AI benchmark | https://www.forgis.com/product | external URL |
| `forgis-ui-tiles` | industrial AI benchmark | https://www.forgis.com/product | external URL |
| `nominal` | industrial and technical peer | https://nominal.io | external URL |
| `hadrian` | industrial and technical peer | https://hadrian.co | external URL |
| `machina-labs` | industrial and technical peer | https://machinalabs.ai | external URL |
| `anduril` | industrial and technical peer | https://anduril.com | external URL |
| `applied-intuition` | industrial and technical peer | https://appliedintuition.com | external URL |
| `saronic` | industrial and technical peer | https://saronic.com | external URL |
| `linear` | industrial and technical peer | https://linear.app | external URL |
| `vercel` | industrial and technical peer | https://vercel.com | external URL |
| `stripe` | industrial and technical peer | https://stripe.com | external URL |
| `workbench-ds` | Stamped current work | (internal / no recorded URL) | internal / unrecorded URL |
| `product-ui-pr292-twin` | Stamped current work | (internal / no recorded URL) | internal / unrecorded URL |
| `product-ui-pr292-commit` | Stamped current work | (internal / no recorded URL) | internal / unrecorded URL |
| `new-website-dark-hero` | Stamped current work | (internal / no recorded URL) | internal / unrecorded URL |
| `brochure-v8-cover` | Stamped current work | (internal / no recorded URL) | internal / unrecorded URL |
| `brochure-v8-hardhat` | Stamped current work | (internal / no recorded URL) | internal / unrecorded URL |
| `hackathon-banner` | Stamped current work | (internal / no recorded URL) | internal / unrecorded URL |
| `business-card` | Stamped current work | (internal / no recorded URL) | internal / unrecorded URL |
| `twin-line-a-normal` | Stamped twin, diagrams and print | (internal / no recorded URL) | internal / unrecorded URL |
| `twin-line-a-constraint` | Stamped twin, diagrams and print | (internal / no recorded URL) | internal / unrecorded URL |
| `twin-kit` | Stamped twin, diagrams and print | (internal / no recorded URL) | internal / unrecorded URL |
| `twin-press-shop` | Stamped twin, diagrams and print | (internal / no recorded URL) | internal / unrecorded URL |
| `governor-engraving` | Stamped twin, diagrams and print | (internal / no recorded URL) | internal / unrecorded URL |
| `vericut-corporate` | Stamped twin, diagrams and print | (internal / no recorded URL) | internal / unrecorded URL |
| `vericut-force` | Stamped twin, diagrams and print | (internal / no recorded URL) | internal / unrecorded URL |
| `jmb-beethoven-1955` | poster and print | https://commons.wikimedia.org/wiki/File:Josef_M%C3%BCller-Brockmann._beethoven_poster(1955).jpg | external URL |
| `jmb-1957-orange` | poster and print | https://commons.wikimedia.org/wiki/File:Josef_M%C3%BCller-Brockmann_1957.jpg | external URL |
| `hofmann-form-farbe-1951` | poster and print | https://commons.wikimedia.org/wiki/File:Form_Farbe_Gewerbemuseum_Winterthur_1951.jpg | external URL |
| `kunsthalle-1959-sculptors` | poster and print | https://commons.wikimedia.org/wiki/File:1959_-_Kunsthalle_Basel_-_4_Bildhauer.jpg | external URL |
| `kunsthalle-1962-rothko-chillida` | poster and print | https://commons.wikimedia.org/wiki/File:1962_-_Kunsthalle_Basel_-_Rothko_Chillida.jpg | external URL |
| `kunsthalle-1959-gubler` | poster and print | https://commons.wikimedia.org/wiki/File:Kunsthalle_Basel_Gubler_Zurkinden_1959.jpg | external URL |
| `jmb-grid-systems` | poster and print | https://commons.wikimedia.org/wiki/File:Raster-Systeme-Cover.jpg | external URL |
| `jmb-musica-viva` | poster and print | https://commons.wikimedia.org/wiki/File:Musica_Viva._M%C3%BCller-Brockmann.jpg | external URL |
| `nasa-1976-colour` | poster and print | https://archive.org/details/NASA_Graphics_Standards_Manual | external URL |
| `nasa-1976-logotype` | poster and print | https://archive.org/details/NASA_Graphics_Standards_Manual | external URL |
| `olivetti-caratteri` | poster and print | https://archive.org/details/lfapintori0042 | external URL |
| `olivetti-lettera-22` | poster and print | https://archive.org/details/lfapintori0026 | external URL |
| `ethiack` | agency and studio benchmark | https://ethiack.com/ | external URL |
| `obys` | agency and studio benchmark | https://obys.agency/ | external URL |
| `polestar` | agency and studio benchmark | https://www.polestar.com/us/ | external URL |
| `teenage-engineering` | agency and studio benchmark | https://teenage.engineering/ | external URL |
| `koto` | agency and studio benchmark | https://koto.studio/ | external URL |
| `pentagram` | agency and studio benchmark | https://www.pentagram.com/ | external URL |
| `rivian` | agency and studio benchmark | https://rivian.com/ | external URL |
| `locomotive` | agency and studio benchmark (captured, not on Board 08) | https://locomotive.ca/en | external URL |
| `collins` | agency and studio benchmark (captured, not on Board 08) | https://www.wearecollins.com/ | external URL |
| `daylight` | agency and studio benchmark (captured, not on Board 08) | https://daylightcomputer.com/ | external URL |
| `studio-freight` | agency and studio benchmark (captured, not on Board 08) | https://studiofreight.com/ | external URL |
| `instrument` | agency and studio benchmark (captured, not on Board 08) | https://www.instrument.com/ | external URL |
| `photo-hero-plant-hall` | Stamped art-direction photo | https://github.com/Stamped-Energy/stamped-external/releases/download/design-assets-2026-12-21/hero-plant-hall.png | external URL |
| `photo-macro-machined-steel` | Stamped art-direction photo | https://github.com/Stamped-Energy/stamped-external/releases/download/design-assets-2026-12-21/macro-machined-steel.png | external URL |
| `photo-floor-daylight` | Stamped art-direction photo | https://github.com/Stamped-Energy/stamped-external/releases/download/design-assets-2026-12-21/floor-warm-stone-light.png | external URL |
| `getdesign-md` | design system reference | (internal / no recorded URL) | internal / unrecorded URL |
| `designprompts-dev` | design system reference | (internal / no recorded URL) | internal / unrecorded URL |
| `instrument-work` | agency website | https://www.instrument.com/work | external URL |
| `linear-method` | product editorial website | https://linear.app/method | external URL |
| `teenage-products` | hardware website | https://teenage.engineering/products | external URL |
| `machinalabs-home` | industrial-tech website | https://machinalabs.ai | external URL |
| `machinalabs-capabilities` | industrial-tech website | https://machinalabs.ai/capabilities | external URL |
| `stripe-press-built-to-grow` | editorial publisher website | https://press.stripe.com/built-to-grow | external URL |
| `sellers-drilling-machines` | machine-tool catalogue | https://archive.org/details/WilliamSellersAndCoMachineToolsCatalogue1895 | external URL |
| `sellers-eye-bar-drill` | machine-tool catalogue | https://archive.org/details/WilliamSellersAndCoMachineToolsCatalogue1895 | external URL |
| `quackenbush-lathe-patent` | patent drawing | https://commons.wikimedia.org/wiki/File:H._M._Quackenbush_Metal-Turning_Lathe_-_DPLA_-_af0524f6a00f077226e64f85092c34e4_(page_1).jpg | external URL |
| `gas-engine-governor-patent` | patent drawing | https://commons.wikimedia.org/wiki/File:Gas_Engine_Governor_Patent_656,_408.jpg | external URL |
| `braun-atelier-stack` | Braun catalogue | https://archive.org/details/1987-88-braun-die-atelier-anlage | external URL |
| `braun-receiver-r2` | Braun catalogue | https://archive.org/details/1987-88-braun-die-atelier-anlage | external URL |
| `haer-reheating-furnace` | industrial photography | https://commons.wikimedia.org/wiki/File:HEATED_CAKES_MECHANICALLY_TRANSFERRED_FROM_REHEATING_FURNACE_TO_RUN-OUT_LINE_OF_-43_HOT_MILL_FOR_STRIP_ROLLING._-_American_Brass_Foundry,_70_Sayre_Street,_Buffalo,_Erie_County,_NY_HAER_NY,15-BUF,25-16.tif | external URL |
| `haer-generator-house-clerestory` | industrial photography | https://commons.wikimedia.org/wiki/File:INTERIOR_OF_1902_GENERATOR_HOUSE._EAST_EXTERIOR_WALL_IS_AT_LEFT._CLERESTORY_AT_TOP_IS_ALSO_SEEN_FROM_THE_OUTSIDE_IN_PHOTO_-_14._-_Boston_Manufacturing_Company,_144-190_Moody_HAER_MASS,9-WALTH,4-66.tif | external URL |
| `pexels-steel-factory-interior` | industrial photography | https://www.pexels.com/photo/industrial-steel-factory-interior-with-machinery-36397942/ | external URL |
| `trumbull-hot-sheet-mills-1913` | industrial photography | https://commons.wikimedia.org/wiki/File:Hot_sheet_mills_-_Trumbull_Steel_1913.jpg | external URL |
| `pexels-molten-metal-ladles` | industrial photography | https://www.pexels.com/photo/wagons-with-vats-of-molten-metal-in-a-steelworks-6804258/ | external URL |
| `pexels-inside-steel-mill` | industrial photography | https://www.pexels.com/photo/the-inside-of-a-steel-mill-8803230/ | external URL |
| `editorial-clerestory-press-hall` | Stamped editorial photo | (internal / no recorded URL) | internal / unrecorded URL |
| `editorial-cnc-manifold-white` | Stamped editorial photo | (internal / no recorded URL) | internal / unrecorded URL |
| `editorial-braun-dial-macro` | Stamped editorial photo | (internal / no recorded URL) | internal / unrecorded URL |
| `editorial-reheat-billet-dark` | Stamped editorial photo | (internal / no recorded URL) | internal / unrecorded URL |

---

## 9. Rejected Directions, Dropped References & Vinayak's Taste Rules

### Vinayak's stated likes
- Pure white `#FFFFFF` on Signal Orange `#F75440` (never black or dark ink on orange).
- Dramatic chiaroscuro industrial photography & silent looping ambient plant hero video.
- Continuous scroll-driven motion tied directly to scroll progress (including rotating navbar brand mark collapsing into a compact capsule).
- Ultra-clean hero with minimal text landing one sharp point.
- Refined rounded geometry (not default `0px` everywhere).
- Bespoke mechanical/technical line art tied to what the machine actually measures or moves.
- Forgis-level restraint, pacing, and contrast alternation (`#FFFFFF` / `#0B0E11` / `#F75440`).

### Rejected / retired directions & why
- **Warm stone / beige `#FAFAF9` ground** — retired 21 Dec 2026 in Brand Book v1.1 in favour of pure `#FFFFFF`.
- **Black text on orange fills** — rejected 21 Dec 2026 ("white works better than black on orange").
- **Light `300` hero headlines** — retired in Brand Book v1.1 in favour of Medium `500` / Semibold `600`.
- **Faux-bold `600` wordmark** — fixed 23 Dec 2026 by actually loading `Hanken Grotesk` weight `600`.
- **`Spline Sans Mono`** and **`IBM Plex Mono`**: both retired. `Azeret Mono` is the sole locked monospace font, for product telemetry and data, and optional on marketing pages.
- **CVector chrome & IA (ADR-016 to ADR-021)** — retired in Editorial v2 rebuild.
- **Industry card matrices on `/` and `/industries`** — removed 23 Dec 2026 (`V2IndustriesMatrix`, `IndustriesHubMatrix`). Industry routes remain linked in nav/footer/sitemap.
- **Meta UI instructions & buttons inside scroll scenes** — rejected 22–23 Dec 2026 (no "Scroll to separate…", no Explode buttons, no tab pills in homepage World Model / Machine Anatomy / Ask AI).
- **Navbar scroll-progress hairline** — removed 23 Dec 2026.
- **Over-pasting isometric twin or Beethoven arcs everywhere** — rejected 21 Dec 2026 (twin only where full plant line fits; 16-band arc max once per page, never in hero or closing CTA).
- **Generic AI-slop patterns** — tracked-out uppercase mono eyebrow above every heading, decorative `01/02/03` numbering on non-sequential sections, glowing node-and-wire SVG boxes, redundant subheads, and generic fade-ups hiding text.
- **Mixkit restricted-licence clips** — checked 7 other Mixkit industrial videos on 23 Dec 2026; they carried Restricted License terms and were rejected. Only Free License clip **#1673** shipped.

---

## 10. Unverified / Missing-Source Items (Do Not Guess)

- **CVector canonical URL**: not recorded inside `DECISIONS.md` or `REFERENCES.json`.
- **Parley footer reference URL** (referenced in commit `ce7bdad`): no external URL recorded in repo docs.
- **`https://machyniq.com/` (owner-supplied):** given directly by Vinayak Raizada as a positioning and website reference alongside Forgis.
- **`https://stamped.ai.studio/` (owner-supplied):** given directly by Vinayak Raizada; he likes **only** its navbar and footer, and wants our website to be far better overall.
- **Bedrock**: not found in checked repo/moodboard files; still unconfirmed.
- **`Vinayak-RZ/clapboard` Ask AI paths (verified via `gh api` on `main`, 23 Dec 2026):** `packages/remotion-templates/src/stamped-film/components/FrameMascot.tsx`, `packages/remotion-templates/src/stamped-film/scenes/S11AskMascot.tsx`, `packages/remotion-templates/src/stamped-film/scenes/S13AskLotsAtRisk.tsx`, `packages/remotion-templates/src/stamped-film/scenes/S13AskMascot8D.tsx`, `stamped/context/sources/ask-product.md`.
- **`getdesign.md` and `designprompts.dev`**: listed in `REFERENCES.json` without `https://` URL fields.
- **VeriCut 9.5 (2024) PDF source**: local brochure sheets in `stamped-external/brochure/old-versions/ref/` with no recorded public URL.
- **Olivetti / Pintori Archive.org scans** (`lfapintori0042`, `lfapintori0026`): copyright status unknown; internal moodboard reference only.

## 23 Dec 2026: Polish pass (ADR-051)

- **Used:** masked line reveals for headings, one scroll-driven scene per idea, large display type with open space, and a full-width closing section.
- **Made our own:** the scenes draw one example forge lot moving from six records, to a model, to a change checked against limits. All artwork is drawn in code; nothing was imported from the design library.
- **Left out:** glows, gradients, count-up numbers, autoplay scenes and stock photos inside the story.

## 23 Dec 2026: Plant model pass (ADR-052)

- **Used:** short heroes and few pages, as on Forgis and similar company sites; one drawn object that returns across the site; very large type with plain ruled lists.
- **Made our own:** the forge line, the morphing agent marks, the limits drawing and the drift line are all canvas code.
- **Footer:** the plant drawing was re-cut as a line engraving. Replaced in ADR-054 by the original drawing.
- **Left out:** exploded machine views, industry pages, icon cards and claimed savings.

## 23 Dec 2026: Anatomy pass (ADR-053)

- **Used:** full-screen industrial film in the hero, as on the agency and industrial sites reviewed; large plain figures with one drawing beside them; one idea per scroll scene.
- **Made our own:** all machines come from our anatomy figures. Each page has its own plant.
- **Footage:** Pexels, listed in `docs/media-licenses.md`.
- **Left out:** count-up numbers, customer names, and any figure that is not already approved.

## 24 Dec 2026: Element mix pass (ADR-054)

- **Used:** one graphic idea per section, chosen for the idea: a plan, a scale, a signed slip, a strip chart, a photograph. Isometric drawing only where the plant itself is the subject.
- **Made our own:** the model printer and pipe rack are built with the anatomy kit (MIT) in `design-library/machines/anatomy/web-scenes/`. The flat graphics are drawn in code.
- **Left out:** PLC and cable pictures, moving dots, machines beside figures.

## 24 Dec 2026: Refinement pass (ADR-056)

- **String-line train charts** (E. J. Marey's Paris to Lyon timetable): the order picture. One line per order, level while it is worked on and sloping while it moves.
- **Topographic maps:** the process setting picture. Good parts are the height, the team's limits are the survey marks.
- **Steel micrographs:** the material picture. Closer bands mean harder steel.
- **Factory layout drawings:** the investment picture, seen from above with column grids and rails.
- **Owner's notes:** four options listed down one side crowded the section, simple blocks and dots looked generic, and the plant needed more machine detail and more of the screen.
