# Implementation Plan — Full SEO / GEO / AEO (ADR-029)

_Status: Implementation complete in-repo 2026-08-20. Deploy + GSC + LinkedIn URL pending founders._

## Goal

Make stamped.work crawlable, FAQ-ready for AEO, entity-ready for GEO, keyword-mapped per route, and content-rich with `/resources` landers and durable case-study URLs.

## Scope

- Sitemap helpers and soft-fail
- Homepage FAQ + Speakable + SearchAction
- Per-page keywords + `COMPANY_LINKEDIN_URL`
- Restore `/case-studies/[slug]`
- `/resources` hub + three guides
- Detailed `llms.txt` / `llms-full.txt`
- Docs: `SEO_GEO_AEO.md`, `PROGRESS.md`, `DECISIONS.md`

## Non-goals

- Guaranteeing #1 for global EMS head terms
- Inventing customers or fleet metrics
- Editing the Cursor plan file
- Creating GBP / Wikidata / LinkedIn page (founder actions)

## Phase breakdown

1. Sitemap completeness  
2. Homepage FAQ / AEO  
3. Keywords + entity constant  
4. Case study detail restore  
5. Resource guides  
6. llms expansion  
7. Docs + build validation  

## Validation

- `npm run build` green (resources + case-study routes present)
- Post-deploy: GSC sitemap resubmit

---

# Implementation Plan — `/platform` static product page (ADR-026)

_Status: Implementation complete. Hero layout updated 2026-08-20 (ADR-028)._

## Goal

Rebuild `/platform` as a static product page: short hero, three surfaces, four models, technical core capabilities, bordered Connect-to-Improve loop, already-have vs Stamped-adds, weeks-only close.

## Scope

- `lib/content/platform.ts`
- `app/platform/page.tsx`
- `HiwOpening`, `HiwProseStack`, `HiwStaticLoop`, `HiwOutcomesBand`, `HiwDeployment`
- Unmount `HiwPinnedJourney` and live dashboard
- Docs: `docs/website-copy.md`, `PAGE_SEO.platform`, HowTo JSON-LD, ADR-026

## Non-goals

- Homepage HIW pin
- Inner-page closing CTA
- Cloning CVector chrome or eight-model catalog
- Editing the Cursor plan file

## Phase breakdown

1. Content SSOT
2. Layout (hero, surfaces, models, capabilities, static loop)
3. Compare + two-week deployment
4. Docs / SEO

---

# Implementation Plan — About CVector-style structure (ADR-023)

_Status: Implementation complete. Four conventional commits: content → layout → inner CTA strip → docs._

## Goal

Restructure `/about` to CVector section order (photo hero with white type, narrative Our Story, founders, values last) and remove shared inner-page closing CTAs everywhere except the homepage.

## Scope

- `lib/content/about.ts` and inner-page `finalCta` keys / `VerticalPage` type
- `components/about/*`
- Unmount and delete `MarketingClosingCta`, `HiwPageCta`, `IndustryPageCta`
- Docs: `DECISIONS.md` ADR-023, `PROGRESS.md`, `docs/website-copy.md`

## Non-goals

- Careers, investors, job listings
- New hero or founder photography
- Homepage `LandingClosingCta`, navbar, or footer
- Cloning CVector type, colors, or sentences

## Dependencies

- Existing `/industries/die-casting.jpeg` and `/team/*` photos
- GSAP + `SectionBadge` already on About
- `/about` already in dark-hero nav allowlist

## Risks

- White headline contrast on the photo (bottom-weighted scrim)
- Conversion: inner pages lose the dedicated discovery band; Contact remains in nav/footer

## Deliverables

- `/about`: cinematic hero → narrative story → founders → values
- Homepage-only page-level closing CTA
- ADR-023 recorded

---

# Implementation Plan — Homepage hero plant-flow (ADR-022)

_Status: Implementation complete. Visual QA against `handoff/hero-plant-flow/hero-plant-flow.html` remaining._

## Goal

Replace the homepage hero MotionSlot with the handed-off Stamped plant-flow motion graphic, ported faithfully into Next.js.

## Scope

- `components/sections/hero/HeroPlantFlow.tsx` (client)
- `components/sections/hero/HeroPlantFlow.css`
- `components/sections/hero/heroPlantFlowEngine.ts`
- `components/sections/Hero.tsx` visual slot
- IBM Plex Mono 600/700 for chip/live tags
- Docs: ADR-022, PROGRESS

## Non-goals

- Deleting `handoff/hero-plant-flow/`
- Replacing other MotionSlots (HIW, WhatIs, Solutions, Problem)
- New visual language or invented fleet metrics
- EMS / MES / PLC-replacement claims
- Dev preview route

## Dependencies

- Public assets `/hero-plant-flow/plant.png` and `/hero-plant-flow/logo.png`
- Existing hero GSAP intro on `[data-hero-animate="visual"]`
- Site fonts: Space Grotesk, Inter, IBM Plex Mono

## Risks

- Chip (0,0) flash if visibility is forced before SVG layout
- Prescriptions panel clipped if stage is shorter than Frame 10 aspect
- GSAP `autoAlpha` racing the plant-flow open sequence
- Mobile viewport vs stage width (graphic uses min-width 860px + horizontal scroll)

## Deliverables

- Animated plant → Stamped → prescriptions flow on `/`
- Reduced-motion static placement
- Handoff folder left in place

---

# Implementation Plan: deck and document kit (ADR-068)

_Status: built on `design/deck-document-kits`, 29 Dec 2026._

1. Start page and settled rules: done
2. Deck kit with 15 layouts: done
3. A4 kit with proposal, one-pager, case study and note: done
4. Build, check and export command: done
5. Cold-start test with a client the kit has not seen: done
6. Point `stamped-external` at the kit: to do, in that repository

# Implementation Plan: a kit for everything Stamped makes (ADR-069)

_Status: built on `design/deck-document-kits`, 30 Dec 2026._

1. Patterns that work at any size, with pictures and a search: done
2. Starters for posts, print, stalls, film, email, landing page and six more documents: done
3. Ideas guide, recipes and a map of the live site's sections: done
4. Independent reviews, then cut, redraw and correct: done
5. Remove old library folders that nothing uses, and state that the library is for design, not copy (ADR-070): done
6. A plant engineer checks the example chemistry and settings: to do

## Library fixes after the cold test (30 Dec 2026)

- [x] Strings chart, slide, pattern, post and film
- [x] Tried fixes as counted marks
- [x] Still website section starter and size table
- [x] Results pictures, limits wording, slide sizes and counts corrected
- [ ] Owner to decide on one set of greys

## Industry page quality pass (ADR-075)

- [x] Platform strings scene, tested-fix scene, example action card, shared opening and results
- [ ] Engineer checks the example figures on the five cards
