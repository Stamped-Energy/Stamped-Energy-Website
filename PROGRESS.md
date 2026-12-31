# Progress

## Current Phase

**Six industry pages (PR 57),** including plastics and injection moulding. Reviewed on desktop, phone, reduced motion and without JavaScript. Open: an engineer's check of the example figures.

**Strings, a counted chart of tried fixes and a website recipe (ADR-074)** on branch `design/library-review-fixes` (PR 55, on top of PR 54): fixes from the cold test of the library. Library greys are neutral; the live website still uses blue-slate greys and awaits the owner's decision (ADR-074). Open: hero text contrast on the live site.

**Small block machines are icons only (ADR-073)** on branch `design/deck-document-kits`: replaced everywhere they were pictures, and the build refuses them above 64px. Deferred by the owner: ten detailed machine drawings, listed under "To be drawn" in `design-library/machines/README.md`.

**Action cards (ADR-072)** on branch `design/deck-document-kits`: three card formats and ten visuals, used in the deck, proposal, landing and datasheet starters and in three patterns. The kit now has 50 patterns, 16 starters and 35 charts. Not done: an engineer's check of the example figures.

**A kit for everything Stamped makes (ADR-069)** on branch `design/deck-document-kits`: 48 patterns, 15 starters, 26 charts and 78 drawings for decks, documents, films, posts, print, email and pages, with an ideas guide and a map of the live site's sections. Reviewed independently and corrected. Older folders that nothing used are gone (ADR-070). Next: an engineer checks the example figures, and `stamped-external` points at the kit.

**Deck and document kit (ADR-068)** on branch `design/deck-document-kits`: a start page for all design work, 15 slide layouts, four A4 starters, charts drawn from data, and one command that builds, checks and exports. Next: point `stamped-external` at the kit and use it for the next client deck.

**Edgeless floor, carts and working machines (ADR-061)** on branch `feat/editorial-polish-pass`: records start as a loose pile and are straightened onto one clock; every plant scene has a floor that fades out, shadows on the grid and carts in an open aisle; Platform and Agents machines are put together part by part; the press, kiln and tower fan move; the engineer's signature is redrawn.

**Record cards and exploded assembly (ADR-060)** on branch `feat/editorial-polish-pass`: Home's records open as six straight cards that close to rows and open out onto one clock; each machine is built in four or five steps on a centre line, with the camera on the machine being built.

**Straight lines and counted marks (ADR-059)** on branch `feat/editorial-polish-pass`: results and limits restored; furnace, investment, records and agents redrawn after the owner's review, with their own phone and tablet layouts. Replaces ADR-058.

**Review pass and design kit (ADR-057)** on branch `feat/editorial-polish-pass`: every page reviewed for design, shop-floor accuracy and code; a separate preview copy for outside opinions; reusable design material in `design-library/kit/`.
**Refinement pass (ADR-056)** on branch `feat/editorial-polish-pass`: the opening builds a detailed forge line from its parts, the decisions section uses four real plant documents, quality and drift graphics are redrawn, planning has a target figure, and the quality bar is written down in `docs/design/QUALITY_BAR.md`.

**Records opening and wider decisions (ADR-055)** on branch `feat/editorial-polish-pass`: Home opens with loose paper records that line up on one clock and become the ground of the plant model; the decisions scene covers orders, settings, material and investment; the results have their own scene; Platform describes each agent more fully; the Faridabad note is a four-minute read with its own pictures.

**Element mix pass (ADR-054)** on branch `feat/editorial-polish-pass`: the isometric machines are kept to the Home records and world model scenes, the Platform plant and the Agents hero. Decisions, agents, limits and results on Home are flat data graphics, the plug-in section lines up six real records, the About story is told in photographs, the footer drawing is clean, and the article page has a new layout with the latest note bundled for previews without a database. No pull request yet, waiting for the owner's review.

**Plant model pass (ADR-052)** on branch `feat/editorial-polish-pass`: records now draw a plant model, a simulation scene tries three decisions on it, the Platform, Agents, Industries, About and survey pages are rebuilt, and the site is down to seven main pages. No pull request yet, waiting for the owner's review.

**Site audit and polish pass (ADR-051)** on branch `feat/editorial-polish-pass`: the homepage follows one example lot from records to model to limits, headings rise line by line, the closing section is full width, and inner pages lose their tiny uppercase labels and warm off-white grounds. Notes in `docs/design-notes/2026-12-23-site-audit-and-polish-pass.md`.

**Self-improving system on the site (ADR-042):** `/platform` has a new section, "A system that gets better every week.", with its own animation, and an "Ask your plant" item; How it works mentions the once-a-shift sweep; the homepage calls Stamped a self-improving agentic system, says the models retrain on each result, and adds the FAQ "Does Stamped get better over time?".

**Motion, mobile and solution pages (ADR-041):** the What Stamped does animation resumes instead of replaying after scrolling away; How it works and `/platform` no longer run past a phone screen; solution pages have two-sentence intros, four example actions each and a new "How Stamped ..." section with an animation per area.

**SEO, GEO and AEO pass (ADR-040):** audit-driven fixes with GEO Optimizer and Unlighthouse, typed JSON-LD, FAQs on solution pages and How it works, RSS and AI discovery files. GEO average 69.9 to 86.5. Off-site work (Search Console, Bing, Wikidata, Crunchbase, Google Business Profile) is listed in `SEO_GEO_AEO.md`.

**Weekly SEO consolidation (14 Dec 2026):** one branch carries unmerged metadata from #37, #39, #40 and #41, plus a descriptive hero-diagram alt and sitemap `lastmod` fallbacks of 2026-12-14 on the routes those PRs changed. Nothing visible on the page changed.

**Solution area framing v3.1 (ADR-038):** Process now improves control policies, Quality adds real-time alerts, Planning re-plans with the whole plant in view, and Maintenance is prescriptive. Applied sitewide, with method wording chosen by placement instead of a stock "machine learning and AI".

**Homepage motion revival (ADR-036)** on branch `cursor/homepage-motion-revival`: pinned How it works journey back with four stage visuals, Solutions area loops, Impact rule draw, offscreen pause for slot loops, shorter What Stamped does.

**Previous: Copy v3 rebrand to "Stamped" (ADR-033)** on branch `copy/stamped-copy-v3` (PR #12). New approved copy across home, `/solutions` (four improvement areas), `/platform`, `/industries` (+ automotive), `/about`, `/contact`, `/case-studies`; SEO metadata, JSON-LD, `llms.txt` aligned; old solution pillars retired with 308s; steel, cement, pharma and chemical pages restored in v3 voice (ADR-034); dead components carrying retired copy deleted. `tsc` + `next build` green.

## Completed Phases

- [x] Project rules created (`.cursor/rules/`)
- [x] Documentation stubs created
- [x] `AGENTS.md` orchestration added
- [x] Site architecture and tech stack defined
- [x] Next.js 15 + Tailwind v4 + GSAP + Lenis scaffold
- [x] Centralized theme tokens (`styles/theme.css`)
- [x] Typed content layer (`lib/content/`)
- [x] Landing page sections implemented
- [x] Contact form + `/api/contact` stub route
- [x] Production build and lint validation
- [x] GSAP + ScrollTrigger + Lenis motion provider (replaced Framer Motion)
- [x] SEO/AEO - page titles, meta descriptions, canonical/OG/Twitter on all routes
- [x] SEO/AEO - JSON-LD (Organization, WebSite, FAQ, HowTo, Article, Breadcrumb, Person, Speakable)
- [x] SEO/AEO - dynamic sitemap priorities, robots.ts, `llms.txt`
- [x] Multi-vertical industries + ICP + scenario content
- [x] Merge Blog + Case Studies public UI (ADR-009)
- [x] Flat theme overhaul (ADR-010)
- [x] **IA overhaul (ADR-011)** - Solutions hub + pillars; `/platform` + `/how-it-works` 308; six-step Improve loop; homepage 7 sections; slim About/Contact; Verified with evidence copy; orphan cleanup
- [x] **Polish pass** - homepage outcomes band; detailed Solutions pillar pages; IU-style Industries hub (thesis + comparison + FAQ); thinner vertical pages; real-time intelligence copy; em-dash scrub; footer craft
- [x] **Nav mega-menus (ADR-012)** - Solutions + Industries IU-style numbered list dropdowns (click hub / hover items); Solutions hub numbered briefs + Explore CTAs; homepage outcomes/Rx commit `e8823c8`
- [x] **Solutions craft (ADR-013)** - photo heroes, bordered outcomes, Rx cards, numbered levers; Improve copy = decisions taken / verified outcomes (no followed-vs-ignored)
- [x] **Typography (ADR-014)** - Helvetica Neue system stack for display + body site-wide; drop Inter / Plus Jakarta; C3-inspired type rhythm only
- [x] **Solutions ML narrative** - agentic load-energy + plant-tuned models copy; AgenticEnergyVisual + EarlyDetectionVisual (illustrative, GSAP); problem band dark / method band light with black visual cards; equipment chart shows dual paths + single “40-50% earlier…” line (no badge box)
- [x] **Industries By industry zig-zag (ADR-015)** - black alternating image/copy cards from existing vertical metrics/equipment; full-card links; no fleet claims or named customers; replaces comparison table
- [x] **Client-facing QA (2026-08-01)** - vertical copy scrub (truncated %, run-ons, competitor-style attributions); hero isometric bg matched to `#f7faf5`; `tsc` + `next build` green
- [x] **Mobile UX polish** - About stacked founders + shorter copy; Improve loop vertical on mobile; industries zig-zag stacks; larger ML visual taps; navbar `h-11` menu button
- [x] **Founder bios + hero trim (2026-08-02)** - restore medium-long founder bios (mobile clamp kept); remove homepage hero ICP bill floor line
- [x] **CVector-inspired home content (ADR-016 Phase 1)** - ₹-scored CVector-shaped copy; solution display rename; footer columns
- [x] **CVector chrome (ADR-016 Phase 2)** - navbar/footer restyle
- [x] **CVector homepage structure (ADR-016 Phase 3)** - new section stack + MotionSlot placeholders; FAQ off home
- [x] **CVector docs/SEO (ADR-016 Phase 4)** - ADR-016, meta titles, build green
- [x] **Copy v3 / Stamped rebrand (ADR-033, 2026-10-03)** - `lib/content/*` rewritten from `docs/copy/stamped-copy-v3.md`; solution areas process/quality/planning/maintenance; verticals cut to automotive; contact form site-survey fields; WhatsApp behind `NEXT_PUBLIC_WHATSAPP_URL`
- [x] **CVector visual QA (ADR-016 Phase 5)** - founder-reviewed; no further layout fixes this pass
- [x] **Typography (ADR-017)** - Space Grotesk + Inter + IBM Plex Mono replacing Helvetica Neue
- [x] **Homepage HIW pin (ADR-018)** - client GSAP ScrollTrigger pin/scrub through Data → Analysis → Prescriptions → Decisions; stacked mobile / reduced-motion
- [x] **CVector-style nav dropdowns (ADR-018)** - Solutions/Industries button triggers (not hub links); compact hover panel; item links only
- [x] **Stitch DESIGN.md** - overwrite root DESIGN.md with YAML tokens + six Stitch sections extracted from homepage/chrome; North Star “Plant-office decision layer”
- [x] **OpenMontage brand pack (ADR-019)** - self-contained product context + C-Vector motion audit + Impeccable `DESIGN_VIDEO` + `stamped-industrial` playbook + prompts; four docs commits
- [x] **Remaining pages DESIGN.md pass (ADR-020)** - shared SectionBadge + MarketingClosingCta; Solutions hub/pillars; Platform outcomes band (pin kept); Industries hub + segments; About story; Contact; Case Studies shell polish; `tsc` + `next build` green (2026-08-11)
- [x] **CVector solution pillars (ADR-021)** - Outcomes → 4 How-it-works zig-zag (reserved media) → 3 practical Rx examples → Industries → CTA on both pillars; no Benefits band
- [x] **Homepage hero plant-flow (ADR-022)** - OpenMontage handoff ported into `HeroPlantFlow`; replaces MotionSlot in homepage hero visual slot
- [x] **About CVector-style structure (ADR-023)** - cinematic photo hero, narrative Our Story, founders, values last; inner-page closing CTAs removed except home `LandingClosingCta`
- [x] **Origin story copy (ADR-024)** - company-voice Our Story + intelligence layer hero; light homepage problem/what-is; canon in STAMPED_CONTEXT / VOICE_AND_CLAIMS; `external/` still pending
- [x] **Public copy canon in external (ADR-025)** - `external/brand/` COPY_CANON + WEBSITE_COPY; rupee-scored / rupee-ranked on site; old About hero superseded
- [x] **Platform page static revamp (ADR-026)** - surfaces, models, capabilities, static loop, weeks-only close; dashboard and pin unmounted
- [x] **Industry pages plant zig-zag (ADR-027)** - accordion unmounted; in-this-plant photo zig-zag; three Rx; three gains; FAQ dropdowns; automotive template applied to all five verticals
- [x] **Platform product hero (ADR-028)** - homepage-style split: H1 left, body/CTAs right; no side chrome; contact two-column form + hero CTA
- [x] **Mobile content distill** - Impact three stats on small screens; HIW bullets and resource blurbs hidden on phone; zig-zag bodies clamped. Problem chromes stay on mobile. Desktop unchanged.
- [x] **Solution Rx cards** - mobile keeps compact cards; desktop shows What / Why / Effort / How you check. Outcomes: three on small screens, six from `md` up.
- [x] **Industry photo rematch (2026-08-20)** - steel zig-zag uses mill/forging/cooling shots; pharma hero + band use cleanroom/chillers/utility hall
- [x] **SEO/GEO/AEO full pass (ADR-029)** - sitemap helpers; homepage FAQ + Speakable; SearchAction; per-page keywords; case-study detail URLs restored; `/resources` hub + 3 guides; detailed llms.txt / llms-full; docs sync; `npm run build` green
- [x] **Four-outcome copy pass (ADR-030)** - H1 Turn plant data into action; hero Rx carousel + Asset Health examples; snapshots synced; two pillars unchanged
- [x] **CMS rich-text H1 (ADR-031)** - TipTap levels 1–3; H1 toolbar; larger `.rich-article h1`; markdown `#` import; AI prompts updated
- [x] **Resources IA consolidation (ADR-032)** - `/resources` removed; 308 → `/case-studies`; nav/footer Resources unified; BlogHero plant photo; guides SSOT deleted; `npm run build` green
- [x] **Anatomy pass (ADR-053, 2026-12-23)** - every plant scene drawn from the anatomy machines, new hero film, approved figures on Home and Agents, plug-in scene on Platform, shrinking navbar restored

## Remaining Phases

- [x] Homepage MotionSlots A01–A04 — problem strips, product visual (`components/motion-slots/`)
- [x] **Homepage motion revival (ADR-036, 2026-10-03)** — pinned HIW journey with A05–A08 stage visuals (Analysis relabelled), four Solutions area loops (`SolutionsAreaVisuals`), Impact rule draw, slot loops pause offscreen, shorter What Stamped does
- Retired with ADR-033: energy-pillar chromes (`SolutionsVisuals`, `LoadEnergyHiwVisuals`, `AssetHealthHiwVisuals`)
- [ ] First OpenMontage production using `stamped-industrial` playbook (outside this repo)
- See **`SEO_GEO_AEO.md` → Remaining** for SEO list. Highlights:
- [x] LinkedIn Company URL set to `linkedin.com/company/stamped-ai` (Organization `sameAs`, `llms.txt`, social surfaces via `COMPANY_LINKEDIN_URL`)
- [ ] **GSC:** resubmit sitemap + URL Inspection after deploy
- [ ] **Google Business Profile**
- [ ] **Wikidata entry** for Stamped
- [ ] **Copy v3 follow-ups (ADR-033):** set `NEXT_PUBLIC_WHATSAPP_URL`; ~~set up a domain mailbox and replace `stamped.energy@gmail.com`~~ (done 30 Oct 2026: public address is `contact@stamped.work` via Cloudflare Email Routing; form sender stays on gmail until stamped.work is verified in Resend); real precision-machining photo (homepage industries uses a CNC energy infographic); fill [N] placeholders and the first permitted plant result once a pilot allows; confirm the hosting answer for "Where does our data go?"
- [ ] **CMS posts (DB, not code):** retitle the precision machining post and remove the town name; unpublish the cement and chemical posts; review post bodies for % / ₹ / "Stamped Energy"
- [ ] Bump `external/` submodule brand files to copy v3 (submodule not checked out on this box)
- [ ] Contact form email/CRM forwarding
- [ ] Customer logos, testimonials

## Active Blockers

- Branch `copy/stamped-copy-v3` is committed locally only; push needs GitHub credentials.

## Push / PR readiness

`main` is ahead of origin with ADR-023/024/025 About, origin-story, and copy-canon work. Push when requested or at auto-push threshold. Submodule `external/` brand files are local until stamped-external is committed and the pin is bumped.

## Industry pages brought up to the site's standard (31 Dec 2026, ADR-075)

Done on the industry pages branch. Production build passes with the type step off, because `schema-dts` is not installed on this computer. The example card figures need an engineer's check.
