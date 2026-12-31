# Decisions

Architecture and workflow decisions for this project.

---

## ADR-001: Cursor workflow rules

**Date:** 2026-06-08

**Context:** Need a disciplined, phase-based AI development workflow for this repository.

**Alternatives:**

1. Single monolithic `.cursorrules` file
2. Modular `.cursor/rules/*.mdc` with scoped activation
3. `AGENTS.md` only

**Selected:** Modular `.mdc` rules + `AGENTS.md` orchestration.

**Rationale:** `.mdc` supports `alwaysApply` and intelligent activation; rules are version-controlled and shareable; `AGENTS.md` provides a single entry point without extra token cost.

---

## ADR-002: Centralized theme and content layers

**Date:** 2026-06-08

**Context:** Founder requires easy re-theming and maintainable edits for both humans and AI agents.

**Alternatives:**

1. Hardcode colors and copy in components
2. Tailwind config-only tokens without a dedicated theme file
3. `styles/theme.css` for colors + `lib/content/` for copy

**Selected:** `styles/theme.css` (all brand colors as CSS variables) + `lib/content/` (typed site and landing content).

**Rationale:** Re-theming is a one-file edit; copy changes do not require touching layout or animation code; strict separation improves maintainability and reduces regression risk.

---

## ADR-003: Frontend stack for marketing site

**Date:** 2026-06-08

**Context:** Need a premium industrial SaaS landing page with scroll-driven animation.

**Alternatives:**

1. Next.js + Framer Motion only
2. Next.js + GSAP + Lenis
3. Static HTML/CSS

**Selected:** Next.js 15 App Router + TypeScript + Tailwind v4 + GSAP/ScrollTrigger + Lenis.

**Rationale:** Matches approved plan and competitor-quality scroll storytelling; GSAP gives precise pinned/scrub control; Lenis provides premium smooth scroll; Next.js supports API route for contact form.

---

## ADR-004: Revert Framer Motion to GSAP + Lenis

**Date:** 2026-06-08

**Context:** Framer Motion scroll reveals and hero entrance did not run reliably in Next.js 15 due to SSR/hydration and `whileInView` remount issues. Greenovative’s live platform uses GSAP 3.11, ScrollTrigger, Lenis, and AOS - all client-only.

**Alternatives:**

1. Keep debugging Framer Motion (`useAnimation`, `useInView`, hydration gates)
2. CSS-only Intersection Observer reveals
3. GSAP + ScrollTrigger + Lenis with client-only `MotionProvider` (Greenovative stack)

**Selected:** GSAP + ScrollTrigger + Lenis via centralized `MotionProvider`, `useGSAP` in `Reveal` / `StaggerReveal` / `Hero`.

**Rationale:** Same proven stack as Greenovative; no SSR animation state; ScrollTrigger waits for Lenis `scrollerProxy` before child components animate; `useGSAP` handles cleanup on route unmount.

---

## ADR-005: How It Works opening - interactive SLD (Option C)

**Date:** 2026-06-08

**Context:** Opening needed to explain unified plant data without a GIF-first hero. Three options were considered: GIF animation, static diagram, or interactive single-line diagram (Locus-style).

**Alternatives:**

1. GIF/WebM plant animation (high production cost, not interactive)
2. Static illustrated SLD (clear but passive)
3. Interactive SVG SLD with hover/tap tooltips + core capabilities strip below hero

**Selected:** Option C - `PlantSldDiagram` (9 nodes, hub-and-spoke) + `HiwCapabilities` (4 cards) + refreshed hero copy.

**Rationale:** Teaches the data model on first paint; no asset dependency for MVP; optional custom icons can be swapped in later without layout changes.

---

## ADR-006: Generic vertical page template vs duplicated industry pages

**Date:** 2026-06-08

**Context:** Expand from automotive-only to five industry verticals (cement, steel, pharma, chemical, automotive) with full 8-section template and new ICP (₹200 Cr+, ₹20-30L+/month bills).

**Alternatives:**

1. Duplicate automotive page structure per vertical (5× page files + components)
2. Shared `VerticalPageContent` model + generic `components/industries/vertical/*` + dynamic `app/industries/[slug]/page.tsx`
3. CMS-driven vertical pages (deferred - no CMS for marketing copy yet)

**Selected:** Shared content model (`lib/content/vertical-pages/`) + slug-agnostic components + dynamic route with `generateStaticParams`. Keep `/industries/automotive` as thin wrapper for backward compatibility.

**Rationale:** One template enforces strategy doc section order; copy changes stay in typed content files; adding a sixth vertical is content-only. Automotive segments preserved; other verticals use optional segments block.

**Impact:** Hub, mega menu, homepage tiles, sitemap, and FAQ schema auto-include all live verticals from `industriesContent.verticals[]`.

---

## ADR-007: Homepage FAQ - single content source feeding both UI and schema

**Date:** 2026-06-24

**Context:** Sustainability positioning required 3 new FAQ items. Previously `homepageFaqSchema` held 5 hard-coded Q&As that were never rendered to users (schema-only). Google expects FAQPage schema content to be visible on the page.

**Alternatives:**

1. Add the 3 items to schema only (keeps invisible-content risk, duplicates copy)
2. Single `landingContent.faq` source rendered as a visible accordion (`HomeFaq`) and used to derive `homepageFaqSchema`
3. Separate visible FAQ component with its own copy, schema unchanged (drift between the two)

**Selected:** Option 2 - one typed source (`landingContent.faq`, 8 items), a visible `HomeFaq` accordion, and `homepageFaqSchema.mainEntity` mapped from the same array.

**Rationale:** Eliminates schema/UI drift, makes all FAQ content visible (Google requirement), and adds the sustainability items in both places from one edit point.

**Impact:** Editing `landingContent.faq` updates both the rendered accordion and the JSON-LD. Positioning update is additive only - hero H1 and the four-stat recovery band (`Outcomes`) are unchanged.

---

## ADR-008: Homepage IA - challenge/solution framing over triple workflow loop

**Date:** 2026-06-29

**Context:** Homepage told the same Connect→Verify story three times (hero loop strip, mid-page HowItWorks, Industry 4.0 band), causing scroll fatigue. ENLYZE-style challenge→solution framing and a Traditional vs Stamped investment/ROI chart were desired without changing brand colors or hero layout.

**Alternatives:**

1. Full IA rewrite per marketing plan (new identity line section, accordion challenges, six pay-as-you-save placements)
2. Targeted cut of redundancy + extend existing Problem section + add comparison chart
3. Keep all three loop sections; only edit copy

**Selected:** Option 2 - remove hero `HeroEnergyLoop`, homepage `HowItWorks`, and `IndustryFourPointZero`; extend `Problem` with solution bullets; add `PayAsYouSaveComparison` with SVG chart using brand tokens; surface pay-as-you-save in hero badge, Why Stamped card, FAQ, and closing CTA. Skip separate identity-line section (Problem intro carries the message). ICP bill floor stays ₹20 lakh+.

**Rationale:** ~25% shorter homepage with clearer narrative (problems → commercial model → prescription proof → trust). Reuses existing card patterns; full workflow detail remains on `/how-it-works` only.

**Impact:** Homepage section order changed. `HeroEnergyLoop`, `HowItWorks`, and `IndustryFourPointZero` components remain in repo but are not mounted on `/`. FAQ count increases to 9 items (schema auto-updates from `landingContent.faq`).

---

## ADR-009: Public Case Studies nav merges onto `/blog` (CRM CaseStudy untouched)

**Date:** 2026-07-31

**Context:** Nav exposed both Blog and Case Studies as separate public surfaces. Product intent is one public section labeled Case Studies, fed by CRM blog posts, while Case Study admin/CRM remains for later.

**Alternatives:**

1. Move listing to `/case-studies` and redirect `/blog` there; migrate article URLs
2. Keep `/blog` as the canonical path; nav/footer label **Case Studies**; permanent-redirect `/case-studies*` to `/blog`; article URLs stay `/blog/[slug]`
3. New `/insights` route and dual redirects

**Selected:** Option 2 initially; refined so the **canonical listing is `/case-studies`**, with exact `/blog` → `/case-studies` redirect. Article URLs remain `/blog/[slug]`. UI copy uses **Case studies & blogs**.

**Rationale:** Nav label Case Studies matches the public path; article SEO stays on `/blog/[slug]`. Case Study Prisma model and `/blog/admin/case-studies` stay unchanged.

**Impact:** Homepage spotlight public fetch is blog-only. Sitemap lists `/case-studies` + `/blog/{slug}`. Exact `/blog` redirect must not catch `/blog/admin` or `/blog/[slug]`.

---

## ADR-010: Flat surfaces, demo-deck beige, near-black green

**Date:** 2026-08-01

**Context:** Marketing site used pervasive decorative gradients and a greener surface (`#f0f4ee`) / secondary (`#031811`) that no longer matched product demo decks in `stamped-external`.

**Alternatives:**

1. Keep gradients; only nudge token hexes
2. Flat UI: remove all marketing gradients; adopt demo-deck `--surface` `#f7faf5`; push secondary to near-black green `#000a07`; pin platform pack to `v2026.08.01`

**Selected:** Option 2.

**Rationale:** Demo decks are the cross-repo visual reference. Flat overlays preserve photo contrast without wash/glow. Token changes stay centralized in `styles/theme.css`.

**Impact:** ~30 components lose gradient layers (solid `bg-secondary/70` scrims where needed). Submodule `external/` pinned to `v2026.08.01`. `tsconfig.json` excludes `external/` so consumer fixtures are not typechecked by the website.

---

## ADR-011: Solutions hub + Platform IA (two pillars, Improve loop)

**Date:** 2026-08-01

**Context:** Marketing IA still centered on “How It Works” and a long homepage that retold the loop multiple times. Product SSOT (ADR-026 / stamped-external) defines one **Stamped Intelligence** product with two pillars and a six-step Improve loop. Public proof language must lead with **Verified with evidence**, not DISCOM-as-hero.

**Alternatives:**

1. Keep `/how-it-works` label; add Solutions as a mega-menu
2. Simple nav: Solutions · Platform · Industries · Case Studies · About · Contact; `/platform` replaces `/how-it-works` (308); Solutions hub + two pillar routes; homepage distilled to seven sections

**Selected:** Option 2.

**Rationale:** Matches Infinite Uptime–style product IA without cloning visuals. Pillars map to customer language (load/energy efficiency vs equipment intelligence). Improve is public with non-creepy calibration copy. Distill gates prevent Platform and home from triple-retelling the loop.

**Impact:**

- Routes: `/solutions`, `/solutions/load-energy`, `/solutions/equipment-intelligence`, `/platform`
- Redirect: `/how-it-works` → `/platform` (308)
- Content SSOT: `lib/content/solutions.ts`, `lib/content/platform.ts`
- Homepage mount ≤7 sections; About ≤3 blocks; Contact = form + email
- HowTo JSON-LD = 6 steps; sitemap + `llms.txt` updated
- Proof copy sitewide: Verified with evidence; bill confirmation optional

---

## ADR-012: List mega-menus for Solutions and Industries

**Date:** 2026-08-01

**Context:** Industries nav used an image-heavy explorer panel. Solutions had no hover menu. Infinite Uptime’s Solutions dropdown (numbered text rows, hub click vs item click) is the structural reference.

**Alternatives:**

1. Keep image tiles for Industries; add Solutions as a flat link only
2. Shared list mega-menu: click label → hub; hover items → pillar/vertical pages; no images in the dropdown

**Selected:** Option 2 (`ListMegaMenu` + Solutions/Industries wrappers).

**Rationale:** Faster scan for B2B buyers; matches approved IA; keeps brand tokens (no IU purple clone). Hub pages still carry richer content.

**Impact:** `megaMenu: "solutions" | "industries"` on nav links; IndustriesExplorerPanel remains for optional hub explorer only.

---

## ADR-013: Solutions page craft + Improve public copy

**Date:** 2026-08-01

**Context:** Solutions hub and pillar pages were thin text stacks vs Industries photo heroes and homepage Rx craft. Public Improve-step copy used “followed vs ignored,” which reads surveillance-adjacent.

**Alternatives:**

1. Keep flat Solutions pages; keep followed-vs-ignored Improve language
2. Match Industries/Platform section grammar (photo heroes, bordered outcomes, Rx cards); reframe Improve as decisions taken / verified outcomes

**Selected:** Option 2.

**Rationale:** Craft parity for buyer trust. Improve language stays human-gated without implying tracking of follow/ignore behavior.

**Impact:** `SolutionsHero`, enriched hub/pillar sections; copy updates in landing, platform, solutions, HomeImproveLoop, SEO HowTo, PRODUCT.md. `external/` SSOT untouched.

---

## ADR-014: Helvetica Neue site-wide typography

**Date:** 2026-08-01

**Context:** Dual Google fonts (Inter + Plus Jakarta Sans) felt generic vs enterprise industrial positioning. User asked for C3 AI–style typography (Helvetica Neue) and spacing, not C3 brand colors or IA.

**Alternatives:**

1. Keep Inter + Plus Jakarta
2. Licensed Helvetica Now webfonts (requires purchase)
3. System Helvetica Neue stack site-wide for display and body

**Selected:** Option 3.

**Rationale:** Matches C3’s Helvetica Neue character legally without a webfont license. One family for display and body. Apple renders Helvetica Neue; Windows falls back to Arial.

**Impact:** Removed `next/font` Inter/Jakarta from `app/layout.tsx`. Tokens in `app/globals.css`. Admin and rich-article styles updated. `DESIGN.md` identity fonts updated.

---

## ADR-015: Industries hub By industry zig-zag cards

**Date:** 2026-08-01

**Context:** Hub “By industry” was a Generic EMS vs Stamped comparison table. User wanted a reference-style alternating image/copy band on black, with existing process data only.

**Alternatives:**

1. Keep comparison table; add a separate photo strip
2. Replace table with zig-zag industry cards (existing metrics/equipment tags; no fleet claims or named customers)

**Selected:** Option 2.

**Rationale:** Matches requested layout and buyer scan path. Full-card links to vertical pages. Indicative ranges only from published vertical content.

**Impact:** `hub.byIndustry` in `lib/content/industries.ts`; `IndustriesHubComparison` rewritten. Anchor `#comparison` preserved for hero CTA.

---

## ADR-016: CVector-inspired homepage and chrome

**Date:** 2026-08-11

**Context:** Founder wanted the marketing home, navbar, and footer to follow CVector’s narrative structure and closely adapted copy (₹-scored), while staying on Stamped tokens and product truth. Animations deferred to placeholders.

**Alternatives:**

1. Keep prior ≤7-section home and only tweak copy
2. Rebuild home to CVector section flow (minus testimonials/security), rename two live pillars publicly, MotionSlot placeholders for later animation

**Selected:** Option 2.

**Rationale:** Stronger industrial narrative and clearer product story. Overrides DESIGN.md homepage section cap and allows an impact metrics band with indicative disclaimer. Public solution names: Industry Energy Management (`/solutions/load-energy`) and Asset Health Intelligence (`/solutions/equipment-intelligence`). Plant Margin Optimization deferred. FAQ removed from home (no orphan FAQPage schema on `/`).

**Impact:** New home sections under `components/sections/`; chrome restyle in Navbar/Footer; content in `lib/content/landing.ts` / `solutions.ts` / `site.ts`; docs and SEO titles updated.

---

## ADR-017: Space Grotesk + Inter + IBM Plex Mono typography

**Date:** 2026-08-11

**Context:** Founder disliked Helvetica Neue (ADR-014) and wanted CVector’s type feel. CVector uses ABC Monument Grotesk + Inter; Monument Grotesk requires a paid Dinamo web license. Founder chose legal free Option B.

**Alternatives:**

1. License ABC Monument Grotesk + Inter (exact CVector)
2. Space Grotesk (display) + Inter (body) + IBM Plex Mono (labels)
3. Inter-only with weight contrast

**Selected:** Option 2.

**Rationale:** Ships immediately without font procurement; preserves grotesk headline + clean body + mono label rhythm similar to CVector. Self-hosted via `next/font/google`.

**Impact:** `app/layout.tsx` loads three Google fonts; `app/globals.css` tokens; SectionBadge/MotionSlot use `font-mono`; `DESIGN.md` updated; supersedes ADR-014 Helvetica Neue as system of record.

---

## ADR-018: Homepage HIW pin + simple nav dropdowns

**Date:** 2026-08-11

**Context:** Homepage How it Works was click/tab-only and scrolled past. Solutions/Industries mega-menus linked hub pages from the trigger and were too heavy vs CVector’s simple hover menus.

**Alternatives:**

1. Keep click HIW + mega-menus
2. Pin/scrub HIW (desktop) + CVector-style hover dropdowns with non-link triggers

**Selected:** Option 2.

**Rationale:** Scroll-driven HIW matches `/platform` `HiwPinnedJourney` and keeps GSAP client-only (`isReady`). Dropdown triggers are buttons (not `/solutions` or `/industries`); only item links navigate. Hub routes remain for footer/SEO.

**Impact:** `HomeHowItWorks.tsx` pin/scrub; `SimpleNavDropdown.tsx`; Solutions/Industries menus rewritten; `ListMegaMenu` unused by chrome this pass.

---

## ADR-019: OpenMontage brand / motion / product context pack

**Date:** 2026-08-11

**Context:** Founder wants agentic video production via OpenMontage for Stamped explainers, launches, and future site motion, using C-Vector animation grammar as inspiration while keeping Stamped product truth and website tokens. Site `DESIGN.md` alone is insufficient for self-contained video agents.

**Alternatives:**

1. Point OpenMontage at root `DESIGN.md` only
2. Build portable `docs/openmontage-brand/` with product context copies, video DESIGN (Impeccable brand register), C-Vector audit, playbook, prompts
3. Fork OpenMontage inside this monorepo and embed brand there only

**Selected:** Option 2.

**Rationale:** Agents need Stamped Master/ICP/claims without browsing Research+DOcs at runtime. Separates website anti-clone (site UI) from video motion inspiration. Playbook matches OpenMontage schema; four milestone commits. Fonts inherit Space Grotesk / Inter / Plex Mono (identity continuity vs Impeccable greenfield reflex-reject).

**Impact:** New `docs/openmontage-brand/**`; root `DESIGN.md` §7 pointer; no live site animation implementation in this ADR.

---

## ADR-020: Remaining pages DESIGN.md pass (hybrid 2.5)

**Date:** 2026-08-11

**Context:** After ADR-016 home + Stitch `DESIGN.md`, inner marketing pages still used mixed eyebrow patterns and uneven closing CTAs. Founder approved a CVector-inspired hybrid pass: visual system + light Stamped-truth copy + selective restructure—not a full CVector product clone.

**Alternatives:**

1. Visual-only token alignment (no section changes)
2. Full CVector section clones (Agent Skills, Plant Margin, Knowledge Center, careers, testimonials)
3. Hybrid 2.5: shared `SectionBadge` + `MarketingClosingCta`, selective bands (solutions who-acts/industries strip, platform outcomes, about story, industries segments), light ₹ / evidence copy

**Selected:** Option 3.

**Rationale:** Matches home chrome without inventing products or claims Stamped cannot make. Keeps `/platform` pinned Connect-to-Improve journey. Eight-commit marketing matrix; OpenMontage pack remains ADR-019.

**Impact:** `MarketingClosingCta`; SectionBadge on inner heroes/sections; Solutions pillars + hub; Platform outcomes band; Industries hub/verticals; About story + CTA; Case Studies article shell; `IMPLEMENTATION_PLAN.md` for this pass.

---

## ADR-021: CVector-structured solution pillar pages

**Date:** 2026-08-11

**Context:** Founder wanted heavier structural inspiration from CVector solution pages (especially Industrial Energy Management) to better showcase Stamped, beyond the hybrid DESIGN.md pass (ADR-020).

**Alternatives:**

1. Keep ADR-020 pillar layout with minor copy tweaks
2. Full CVector clone including Benefits UI demos and testimonials
3. CVector shell without Benefits: Outcomes → How it works (4 zig-zag + reserved media) → 3 practical Rx examples → Industries → CTA; Stamped ₹ / DISCOM truth

**Selected:** Option 3.

**Rationale:** Matches requested emphasis while skipping Benefits band and testimonials. Storage language mapped to stagger / ToD / idle-holding / ramp (no battery claim). Examples sourced from `Research+DOcs/external/demo-decks/prescriptions-examples.md`. GSAP method visuals retired from pillars in favor of reserved visual slots.

**Impact:** Rewrote `lib/content/solutions.ts` pillar model; `SolutionOutcomes`, `SolutionHowItWorks`, `SolutionExamples`, `SolutionMediaSlot`; both `/solutions/load-energy` and `/solutions/equipment-intelligence`.

---

## ADR-022: Homepage hero plant-flow graphic

**Date:** 2026-08-14

**Context:** Homepage hero still used a MotionSlot placeholder. OpenMontage handed off a complete plant → Stamped → prescriptions motion graphic (`handoff/hero-plant-flow/`).

**Alternatives:**

1. Keep MotionSlot until a later animation pass
2. Invent a new React/GSAP visual
3. Port `hero-plant-flow.html` faithfully into a client component and swap it into the existing `data-hero-animate="visual"` slot

**Selected:** Option 3.

**Rationale:** The HTML is the visual SoT (wires, chip timing, prescription copy, reduced-motion). Porting avoids a new visual language. GSAP intro stays on the wrapper; chip motion stays in the handoff engine (rAF + SVG `getPointAtLength`). Prescription copy is indicative plant actions from the handoff — not EMS/MES/PLC-replacement claims.

**Impact:** `components/sections/hero/HeroPlantFlow.tsx` + CSS + engine; `Hero.tsx` visual slot; assets at `/hero-plant-flow/*`. Handoff folder kept as reference. IBM Plex Mono 600/700 loaded for chip/live tags.

---

## ADR-023: About page CVector-style structure; inner-page CTAs home-only

**Date:** 2026-08-19

**Context:** `/about` already had Hero → Story → Team → Values → CTA, but Story was a timeline and the hero was a short inner-page banner. Founder asked for CVector About structure (image + white type, narrative Our Story, founders, values last) without cloning CVector copy or chrome. Inner-page `MarketingClosingCta` bands were then removed from every route except home.

**Alternatives:**

1. Keep the 2025–2026 journey timeline and only restyle the hero
2. Full CVector About clone (investors, careers, jobs)
3. CVector section order with Stamped copy: cinematic photo hero, narrative story, two founders, values last; homepage keeps `LandingClosingCta`; delete shared inner-page CTA wrappers

**Selected:** Option 3.

**Rationale:** Matches requested IA without careers/investors Stamped does not have. ADR-011 “About ≤3 blocks” and ADR-020 shared `MarketingClosingCta` on inner pages are superseded for this surface. Nav and footer still route to `/contact`.

**Impact:** `lib/content/about.ts` story narrative; `AboutHero` / `AboutStory` / `AboutTeam` / `AboutValues`; deleted `MarketingClosingCta`, `HiwPageCta`, `IndustryPageCta` and `finalCta` content keys. Home `LandingClosingCta` unchanged.

---

## ADR-024: Origin story copy (company voice)

**Date:** 2026-08-19

**Context:** Founder set a new “why we were built” pitch for customers and VCs, shaped like CVector’s About story but with Stamped facts (SCADA, ERPs, people on the ground, AI). Founder names stay off the story.

**Alternatives:**

1. Keep the previous floor-vs-bill / founder-named About story
2. Full CVector paste including “economic intelligence layer” and named founders
3. Approved origin-story sentences in company voice; product claims (read-only, ₹, verified with evidence) unchanged; `external/` later

**Selected:** Option 3.

**Rationale:** One origin narrative for About, home (light), and this-repo canon. Anti-clone still blocks CVector metrics and brand; origin-story sentences are an explicit exception in `VOICE_AND_CLAIMS.md`.

**Impact:** `lib/content/about.ts`, `plantDecisionMoves`, light `landing.ts` homeProblem/whatIs; `STAMPED_CONTEXT.md`; `docs/website-copy.md`. `external/` not updated (superseded by ADR-025).

---

## ADR-025: Public website copy SSOT in external/brand; rupee compounds spelled out

**Date:** 2026-08-19

**Context:** Origin-story copy on About, home, and solutions is the public voice, but `external/` still had no copy pack, so agents in the platform submodule (or other consumer repos) could pick Master / Client Positioning / the old About hero. Compound phrases used the rupee symbol (`₹-scored`, `₹-ranked`), which the founder does not want.

**Alternatives:**

1. Leave copy canon only in Main_Website `docs/openmontage-brand/`
2. Rewrite Master Document and Client Positioning as if they were homepage copy
3. Add portable `external/brand/` (COPY_CANON + WEBSITE_COPY snapshot) as the copy SSOT for agents without the website repo; align OpenMontage canon with live `lib/content/`; spell rupee compounds as words; keep `₹` on amounts

**Selected:** Option 3.

**Rationale:** Live pages remain the string SSOT. Other-repo agents get a snapshot plus origin/problem/solution rules. GTM decks stay in Client Positioning, explicitly not public About/home. Amounts like ₹2-5L stay symbolic; only `₹-` compounds change.

**Impact:** `lib/content/site.ts`, `landing.ts`, `solutions.ts`, `lib/seo/pages.ts`; `docs/website-copy.md`; OpenMontage STAMPED_CONTEXT / VOICE / SITE_IA; `external/brand/`; `external/.cursor/rules/stamped-copy.mdc`; `external/AGENTS.md`. Submodule pointer still needs a stamped-external commit and pin bump when releasing.

---

## ADR-026: `/platform` static product page (surfaces, models, capabilities)

**Date:** 2026-08-19

**Context:** `/platform` still led with a live dashboard iframe, a GSAP-pinned six-step journey, a pharma-flavoured before/after, and a four-phase deployment that stretched into Month 3+. Founder wanted a CVector-like stacked product page without cloning CVector IA (five surfaces, eight models, agent chat as a peer product).

**Alternatives:**

1. Keep dashboard + pin animation; only rewrite copy
2. Full CVector /product clone (knowledge graph, weather, quality, fleets, Knowledge Center)
3. Static page: three buyer surfaces, four models, separate technical capabilities, bordered Connect-to-Improve loop, already-have vs Stamped-adds, weeks-only close

**Selected:** Option 3.

**Rationale:** Buyer is plant director / electrical HOD. Public product is two pillars plus an intelligence layer, not a model zoo. Alarms and prescriptions stay one surface. Chat stays one sentence inside Agents. Core capabilities remain the stack (ingestion → time alignment → intelligence → closure), not a second pitch of the surfaces. Homepage HIW pin is unchanged.

**Impact:** `lib/content/platform.ts`; `app/platform/page.tsx`; `HiwOpening` (no demo); `HiwProseStack`; `HiwStaticLoop`; `HiwOutcomesBand` / `HiwDeployment`; HowTo JSON-LD and `PAGE_SEO.platform`; `docs/website-copy.md`. `HiwPinnedJourney` unmounted, not deleted.

---

## ADR-027: Industry pages plant zig-zag (accordion out)

**Date:** 2026-08-19

**Context:** All five industry vertical pages led with a process accordion (`IndustrySegments`: one-open, +/−, nested challenge/help lists, % chips). Founder rejected that UX. CVector industry pages keep benefits always visible. Platform already uses zig-zag for working view; industry pages needed a different treatment that still uses process photography.

**Alternatives:**

1. Keep the accordion (including a mobile-only variant)
2. Clone CVector Benefits + Impact + four-solution catalog as extra bands
3. Same five-section IA on all verticals: short hero, always-visible in-this-plant zig-zag (photo + short copy), three example prescriptions, three gain cards, FAQ `<details>`

**Selected:** Option 3. Automotive is the copy template. Economics, waste table, and integration stay unmounted. `IndustrySegments.tsx` stays in the repo, unmounted.

**Rationale:** Photography and process names are useful. Expand/collapse is not. Zig-zag matches platform working-view rhythm without reusing the models dark grid. What you gain already plays the Benefits job later on the page.

**Impact:** `IndustryPlantZigZag`; `IndustryVerticalPage`; `IndustryFaq`; `IndustryOutcomes` (three cards); `lib/content/vertical-pages/*.ts` `plantBand`; `PAGE_SEO` vertical metas; `docs/website-copy.md` §§8–12.

---

## ADR-028: Platform product hero (CVector `/product` rhythm)

**Date:** 2026-08-20

**Context:** `/platform` hero was a centered copy island on a light band. On wide viewports it read empty. Founder asked to match the [CVector product hero](https://www.cvector.com/product) rhythm, not clone copy, dollars, agent-skills catalog, or 2–3 week SLA.

**Decision:** Split type like the homepage hero: H1 on the left, body + CTAs + weeks support line on the right. No side chrome or plant-graph animation. Keep origin on About. Contact: taller photo hero with jump-to-form CTA, two-column form + unused stats, em dash removed from hero body.

**Alternatives:** Photo overlay like solutions (heavier, fights “product” page). Plant-graph chrome on the right (rejected: animation read poorly). Empty right like CVector (still feels empty on our layout). Dashboard mock (conflicts with ADR-026).

**Impact:** `HiwOpening`; `lib/content/platform.ts` hero; `ContactPageView`; `lib/content/contact.ts`; `docs/website-copy.md` §§6, 14.

---

## ADR-029: Full SEO / GEO / AEO remediation

**Date:** 2026-08-20

**Context:** Technical SEO foundation existed, but production discovery, homepage AEO, entity `sameAs`, case-study proof URLs, commercial long-tail landers, and AI crawler files had drifted. GSC was registered with weak/no impressions. Founder approved a full remediation plan.

**Alternatives:**

1. Meta-keywords-only pass (insufficient for rank)
2. Content landers without fixing sitemap/FAQ (discovery still broken)
3. Full crawl + AEO + resources + case-detail restore (selected)

**Selected:** Phased remediation: uncapped sitemap helpers; homepage FAQ + Speakable; SearchAction to `/case-studies?search=`; per-page keywords; restore `/case-studies/[slug]`; `/resources` hub + three guides; detailed `llms.txt` / `llms-full.txt`; docs sync. LinkedIn company URL left as `COMPANY_LINKEDIN_URL` until founders paste the real page.

**Rationale:** Rank for this ICP is blocked more by crawl health, entity clarity, and missing intent pages than by missing HTML keyword tags. Restoring FAQ and durable case URLs gives AEO and E-E-A-T something to cite.

**Impact:** `app/sitemap.ts`, `lib/blog/posts.ts`, `lib/case-studies/studies.ts`, `app/page.tsx`, `Hero`, `HomeImpact`, `BlogCatalog`, `app/case-studies/*`, `lib/content/resource-guides/*`, `app/resources/*`, `lib/seo/*`, `public/llms.txt`, `SEO_GEO_AEO.md`, `PROGRESS.md`.

---

## ADR-030: Homepage hero and Rx copy from four-outcome catalogue

**Date:** 2026-08-27

**Context:** Client feedback and the LNM four-outcome catalogue (A Energy, B Equipment, C Real-time action, D Plant context) clarified that plants want execution from data, not energy-only monitoring. Public site must stay two pillars; C and D are expressed in copy, not navigation.

**Alternatives:**

1. Add a third Solutions pillar for real-time action or plant context (rejected: catalogue explicitly says C and D are not products)
2. Broad site rewrite to de-emphasize energy (rejected: A remains primary commercial wedge)
3. Slight copy pass: C-layer H1, hero carousel, Asset Health examples (selected)

**Selected:** H1 **Turn plant data into action.** Hero prescription carousel mixes A/B findings with assigned-action copy; owner in label on 7 of 9 cards (Demand and Leak stay outcome labels). Asset Health example prescriptions shift to micro-stop inspect and weekly watchlist. Industry Energy Management examples unchanged.

**Rationale:** Aligns homepage with catalogue positioning without MES/OEE claims or IA change. Supporting hero paragraph stays energy-led.

**Impact:** `lib/content/landing.ts`, `heroPlantFlowEngine.ts`, `HeroPlantFlow.tsx`, `lib/content/solutions.ts`, `docs/website-copy.md`, `external/brand/WEBSITE_COPY.md`, `handoff/hero-plant-flow/hero-plant-flow.html`, `SEO_GEO_AEO.md`, `public/llms.txt`.

---

## ADR-031: CMS rich-text H1 headings

**Date:** 2026-09-21

**Context:** Blog/case-study TipTap editor only exposed H2/H3. Editors needed an H1 option with larger published typography. Page title remains a separate page-level H1.

**Alternatives:**

1. Keep H2/H3 only (rejected: editor request)
2. Style-only “large H2” without semantic H1 (rejected: authors asked for real H1)
3. Enable TipTap heading level 1 + CSS + markdown import + AI prompt updates (selected)

**Selected:** `RICH_EXTENSIONS` levels `[1, 2, 3]`; toolbar H1; `.rich-article h1` larger than h2; markdown `#` import; FAQ extractors accept H1 questions; AI writer prompts allow `#` sparingly.

**Rationale:** Matches author workflow with minimal surface-area change in the shared rich-content stack.

**Impact:** `lib/rich-content/document.ts`, `RichArticleEditor.tsx`, `styles/rich-article.css`, `BlogMarkdown.tsx`, `lib/seo/extract-faq.ts`, `lib/blog/ai-workflow.ts`, `lib/case-studies/ai-workflow.ts`.

---

## ADR-032: Consolidate Resources nav onto Case Studies & Blogs

**Date:** 2026-09-23

**Context:** Public IA had a separate `/resources` guides hub while case studies and blogs already lived at `/case-studies`. Nav “Resources” should match the merged proof surface; standalone guide landers duplicated discovery paths.

**Alternatives:**

1. Keep `/resources` hub and only change nav href (rejected: orphan hub and split IA)
2. Move guides under `/case-studies/guides/*` (rejected: scope; guides removed for now)
3. Remove `/resources` routes; 308 to `/case-studies`; nav/footer → `/case-studies` (selected)

**Selected:** Delete `app/resources/*`, `lib/content/resource-guides/*`, and related `PAGE_SEO` entries. Permanent redirects `/resources` and `/resources/:path*` → `/case-studies`. Regenerate `public/llms.txt`. Case studies listing hero uses existing forging plant photo with dark overlay.

**Rationale:** Single public “Resources” destination aligns with `docs/website-copy.md` and reduces maintenance. Redirects preserve bookmarks from the short-lived guides hub (ADR-029).

**Impact:** `lib/content/site.ts`, `next.config.ts`, `app/sitemap.ts`, `lib/seo/pages.ts`, `lib/seo/llms-index.ts`, `components/blog/BlogHero.tsx`, `app/case-studies/page.tsx`, `components/layout/NavLinkItem.tsx`, `public/llms.txt`, `SEO_GEO_AEO.md`, `PROGRESS.md`.

---

## ADR-033: Copy v3, "Stamped" rebrand, four improvement areas

**Date:** 2026-10-03

**Context:** The approved copy v3 (`docs/copy/stamped-copy-v3.md`) repositions Stamped from energy-bill optimisation to AI for plant operations (process, quality, planning, maintenance, with energy counted in all four). Customer copy must say "Stamped" (not "Stamped Energy") and "machine learning and AI"; approved outcome paragraphs are used word for word; no unbacked % or rupee figures, no DISCOM claims, no hard-stop "we never" lists; CTA "Book a site survey".

**Alternatives:**

1. Edit strings in place and keep the two energy pillars and five verticals (rejected: the pages are built around rupee/MD claims the new copy does not back)
2. Rewrite content, restructure `/solutions` into four areas, keep only the automotive vertical, delete dead components that still carried retired copy (selected)

**Selected:**

- `lib/content/` rewritten (landing, solutions, platform, industries, automotive, about, contact, caseStudies, resources, icp, site). New `app/solutions/[slug]` for process, quality, planning, maintenance.
- 308 redirects: `/solutions/load-energy` → `/solutions/process`, `/solutions/equipment-intelligence` → `/solutions/maintenance`, `/industries/{cement,steel,pharma,chemical}` → `/industries`.
- Homepage "How it works" uses a static Plant data → Models → Actions → Results diagram (`components/diagrams/PlantFlowDiagram.tsx`); the pinned step animation and its visuals were removed. Unrendered components and content (payAsYouSave, workflow, scenarios, old pillar pages, vertical economics) deleted.
- Example action cards keep copy v3 [bracketed] placeholders and an "Example" label.
- WhatsApp buttons render only when `NEXT_PUBLIC_WHATSAPP_URL` is set.
- Contact form: the `billSize` column is reused for "Main processes", "What's on your mind" and "Best way to reach you" (joined into one string client-side) to avoid a Prisma migration. Admin and email label it "Plant details".
- SEO: Organization/WebSite/SoftwareApplication name "Stamped"; entity sentence from `icp.seo.entityDefinition`; HowTo is the four-step loop; automotive FAQ schema built from page FAQ only; keywords per the website update plan; `public/llms.txt` regenerated.
- Kept: contact email `stamped.energy@gmail.com` (no domain mailbox yet), package/repo names, env var names, session-secret dev string.

**Rationale:** One source per page in `lib/content/`, with nothing left in the tree that could resurface retired claims.

**Impact:** `lib/content/*`, `lib/seo/*`, `app/solutions/*`, `app/industries/*`, `app/sitemap.ts`, `next.config.ts`, `components/{sections,solutions,industries,how-it-works,about,contact,layout,motion-slots}`, `lib/contact/notify.ts`, `public/llms.txt`, `.env.example`, `docs/website-copy.md`, `docs/copy/stamped-copy-v3.md`.

---


## ADR-034: Copy v3 revision 2, industry pages restored around the four areas

**Date:** 2026-10-03

**Context:** Vinayak asked that every industry stay visibly covered so no prospect thinks Stamped does not serve them. ADR-033 had cut cement, steel, pharma and chemical (308 to `/industries`) and trimmed automotive to three processes.

**Selected:**

- `/industries/{steel,cement,pharma,chemical}` restored (redirects removed) and rewritten in the v3 voice. Each page has a new "Where efficiency is lost" section (`IndustryImprovementAreas`) with the four areas and an energy line inside each, an "In this plant" zig-zag, area-tagged example action cards and an FAQ.
- Process-industry pages are qualitative and carry an honest hero note and FAQ answer that first deployments are in auto components (copy guide section 1). No %, rupee or result claims.
- `/industries/automotive` covers forging, heat treatment, precision machining, die casting and rubber moulding.
- Industries hub: industry x area matrix, five industry cards, auto-component process tiles. Nav and footer list all five industries plus the hub. Homepage industries section adds links to the other industries.
- Example actions across hero ticker, solution pages, platform visuals and industry pages now span process, quality, planning, maintenance and energy; furnace hot-idle before the charge is ready, under-filled baskets with a compatible lot, forge-to-furnace handoff waits, tool life and staggered starts were added.
- Hero headline renders as one balanced string in a 7/12 column so it sits on three lines on desktop.
- SEO: page configs, sitemap entries, FAQ JSON-LD (via `verticalFaqSchema`), `knowsAbout`, `public/llms.txt` updated.

**Impact:** `lib/content/{industries,landing,solutions,site,icp,types}.ts`, `lib/content/vertical-pages/*`, `components/industries/*`, `components/sections/{Hero,HomeIndustries}.tsx`, `components/solutions/SolutionAreaPage.tsx`, `components/motion-slots/HiwStageVisuals.tsx`, `lib/seo/*`, `app/sitemap.ts`, `next.config.ts`, `public/llms.txt`.

## ADR-035: Copy v3 revision 3, pilot pricing and owner objections

- **Pricing model (Vinayak, 3 Oct 2026):** during the site survey we agree only the price of the pilot; the pilot is a paid 8 to 12 week engagement priced on its own and not tied to an annual contract value; the annual contract price is decided after the pilot, based on its results. This supersedes the copy-guide line "the success criteria and the annual price are agreed in writing first".
- Single source: `lib/content/engagement.ts` (ENGAGEMENT_STEPS, ENGAGEMENT_SUMMARY, PRICING_ANSWER, BEFORE_YOU_BOOK), used by /contact, /platform, the home FAQ, JSON-LD (Offer, HowTo on /contact) and llms.txt.
- New `components/engagement/BeforeYouBook.tsx` (cost, install, team time, data) near the CTA on solution, industry, platform and contact pages; `EngagementSteps.tsx` on /contact.
- Home FAQ adds cost, paper/Excel records, team time and supervisors; data answer expanded without hosting claims (still [CONFIRM]).
- Mobile hero shows readable example action cards under the unchanged animation; three true reassurance points under the hero CTAs.
- Persona review: `/workspace/stamped-website/research/persona-review-delhi-ncr.md`.

---

## ADR-036: Homepage motion revival and shorter homepage copy

**Date:** 2026-10-03

**Context:** After ADR-033 the homepage read as plain and text-heavy: How it works was a static diagram plus two long paragraphs, Solutions and Impact had no motion, and What Stamped does ran to about 120 words. Vinayak asked to bring back suitable earlier animations with retuned text and to shorten What Stamped does.

**Alternatives:**

1. How it works: keep the static diagram and animate it (rejected: least visual lift); show the four stage visuals in a grid with no pin (rejected: loses the guided story); restore the scroll-pinned journey (selected).
2. Solutions: reuse the two retired energy-pillar chromes relabelled (rejected: only two areas, MD/AHU metaphors); keep static (rejected); one compact loop per area (selected).

**Selected:**

- Partly reverses ADR-033. `HomeHowItWorks` is the pinned Data → Models → Actions → Results journey again, restored from `7b6aa09^` with a shorter scroll (`+=180%`, start under the 72px navbar), a progress rail on the step nav and `landingContent.homeHowItWorks.steps` replacing the two paragraphs. `AnalysisStageVisual` is restored as "Best runs vs today" with drift / restarts / waits legends; no kW, HVAC or rupee values. `PlantFlowDiagram` stays for `/platform`.
- `SolutionsAreaVisuals.tsx`: Process (drift out of best-run band, new aim), Quality (lot flagged and held), Planning (Press 3 down, re-plan), Maintenance (gas per kg creep, card to maintenance). Built on the exported `StageShell`, `poly`, `wait` and the `hiw-chromes.css` palettes.
- `HomeImpact`: accent rules draw in with a stagger.
- `useSlotLoop` now stops engines offscreen and restarts them on return, so only visible loops run.
- What Stamped does is cut to about 50 words plus a one-line kicker. This overrides the "word for word" note for the homepage only; the full approved paragraph stays in `lib/content/platform.ts` and `public/llms.txt`.

**Rationale:** Motion where it explains the product (the loop, each area's action), less prose, and no extra cost from loops nobody can see.

**Impact:** `components/sections/{HomeWhatIs,HomeHowItWorks,HomeSolutionsRows,HomeImpact}.tsx`, `components/motion-slots/{useSlotLoop,HiwStageVisuals,SolutionsAreaVisuals}.tsx`, `components/motion-slots/solutions-areas.css`, `lib/content/landing.ts`.

---

## ADR-037: Homepage FAQ cut from 11 to 8 questions

**Date:** 2026-10-03

**Context:** Vinayak found the homepage FAQ too long and asked for about seven or eight boxes, answering related questions together.

**Selected:** Merged pairs into one box each, keeping the approved answer text: hardware + MES/ERP/SCADA (`hardware`), who decides + experienced supervisors (`supervisors`), how actions reach the floor + team time (`reach-the-floor`). Removed ids `who-decides`, `mes-erp-scada`, `team-time`. The automotive page now uses `supervisors` only, and the industries hub uses `hardware` instead of `mes-erp-scada`. FAQ JSON-LD and `public/llms.txt` follow from `landingContent.faq` (llms.txt regenerated from `buildLlmsTxtBody`). `docs/copy/stamped-copy-v3.md` is unchanged as the source copy record.

**Impact:** `lib/content/{landing,industries}.ts`, `lib/content/vertical-pages/automotive.ts`, `public/llms.txt`.

## ADR-038: Solution area framing v3.1 and placement-based method wording

**Date:** 2026-10-03

**Context:** Vinayak clarified what each area actually does. Process improves the plant's control policies, not just matching its best run. Quality raises real-time alerts while a lot can still be saved, not only flagging it afterwards. Planning re-plans with the context of the whole plant. Maintenance is prescriptive, aware of production constraints and watches specific energy consumption. He also asked that "machine learning and AI" stop being a required phrase, because every vendor says it.

**Alternatives:** (1) Change only the four `/solutions` pages and the homepage. (2) Name methods such as digital twins and reinforcement learning everywhere. (3) Never name methods. (4) Apply the new framing sitewide and name methods only where the reader is technical.

**Selected:** Option 4. The new framing is applied to `/solutions/*`, homepage summaries, Impact, How it works and FAQ, `/platform` Models, all five industry pages, the industries hub, SEO metadata, JSON-LD and the homepage animation labels. Digital twins, mathematical models of the process, reinforcement learning and machine learning are named only on the Process page, `/platform` and the Process and `/platform` SEO descriptions. Elsewhere the default wording is "builds models of your plant from the data it already records". "AI" stays in the category line, title tags and metadata. Real-time alerts are qualified "where live data is connected", and every recommendation still goes to the team to decide.

**Rationale:** The old "best run" framing undersold control improvement, and a stock method phrase reads as generic. Naming methods only where the reader is technical keeps short copy plain while still showing depth.

**Impact:** `docs/copy/stamped-copy-v3.md` (new "Describing the technology" placement table; approved texts use the plainer default), `docs/website-copy.md`, `lib/content/{solutions,landing,platform,icp,industries}.ts`, `lib/content/vertical-pages/*`, `lib/seo/{pages,schemas,llms-index}.ts`, `lib/blog/constants.ts`, `components/motion-slots/{SolutionsAreaVisuals,HiwStageVisuals}.tsx`, `public/llms.txt`.

## ADR-039: Industries section no longer auto-first

**Date:** 2026-10-03

**Context:** The homepage Industries section and the `/industries` hub led with "Built for auto-component makers first", and the homepage cards were all auto sub-processes. Vinayak wants the section general across industries, with auto components, steel and cement shown and pharma and chemicals listed as places the same four areas apply.

**Selected:** Homepage title "Different plants, the same four places to improve." with three cards (auto components, steel, cement), pills for pharma and chemicals, and one "See all industries" link. The grid is now three columns, one column below `sm`. Hub hero title is "Built for plants across industries.", with the same split in its description and SEO description. The automotive industry page keeps its own auto-specific copy.

**Impact:** `lib/content/{landing,industries}.ts`, `components/sections/HomeIndustries.tsx`, `lib/seo/pages.ts`, `docs/copy/stamped-copy-v3.md`.

## ADR-040: Audit-driven SEO, GEO and AEO pass

**Date:** 2026-10-03

**Context:** `SEO_GEO_AEO.md` still described the retired energy-intelligence positioning, several titles and descriptions ran past search-result limits, and nothing measured whether search engines or AI answer engines could read the site well. Vinayak asked to use open-source SEO, GEO and AEO tools to drive the work.

**Alternatives:** (1) Add SEO libraries such as `next-seo` or `next-sitemap` as runtime dependencies. (2) Hand-audit without tools. (3) Run external auditors only, and add just `schema-dts` for typed JSON-LD.

**Selected:** Option 3. GEO Optimizer (`geo-optimizer-skill` 4.18.3, via `uvx`) and Unlighthouse (via `npx`) run as audits, and `schema-dts` is the only new package (dev only). Next.js metadata, sitemap and robots already cover what the runtime libraries offer. The fixes:
- Every JSON-LD builder is typed.
- Titles are capped at 60 characters and descriptions at 160 by `npm run seo:check`.
- A WebPage node on every page carries `dateModified`.
- The Organization schema carries `founder`, `alternateName`, `slogan` and the LinkedIn `sameAs`.
- `/feed.xml` (RSS) is added, and robots.txt names six more AI crawlers.
- Visible FAQs with FAQ JSON-LD are on the four solution pages and `/platform`, plus Service schema on each solution page.
- Content-generated AI discovery files: `/.well-known/ai.txt` and `/ai/{summary,faq,service}.json`.
- Accessibility fixes found by Lighthouse.

**Rationale:** Audits give a before and after number instead of a checklist, and avoiding runtime SEO packages keeps the bundle and the architecture unchanged. Generating the AI files from `lib/content` keeps them in step with the copy.

**Impact:** GEO average 69.9 to 86.5. Lighthouse averages: accessibility 0.92 to 0.96, SEO 0.978 to 0.985 (the remaining misses are local robots.txt fetch timeouts). Files: `lib/seo/*`, `app/{feed.xml,ai,.well-known}/`, `lib/content/{solutions,platform}.ts`, `components/ui/{FaqSection,Button}.tsx`, `scripts/{seo-check.ts,geo-audit.py}`, `SEO_GEO_AEO.md`, `public/llms.txt`.

## ADR-041: Animation resume, mobile overflow fix and a "how we do it" section on solution pages

**Date:** 2026-10-04

**Context:** Vinayak raised three things. The homepage What Stamped does animation replayed its intro whenever it scrolled back into view. Parts of How it works and `/platform` ran past the screen on phones, and the What we do section was dense there. The solution pages opened with long paragraphs, and he wanted a section explaining how each area works, with some technology but generalised headings.

**Alternatives:** (1) Keep animations running offscreen so they never restart. (2) Pause offscreen and pass a resume flag so engines skip their intro. For the solution pages: (a) longer hero copy naming methods, (b) a separate section after Example actions with a general heading, light method wording and a new animation per area.

**Selected:** Option 2 and option (b).
- `useSlotLoop` passes `resume: true` on every start after the first. `WhatIsProductVisual` then jumps straight to its docked, live state. The other loops have no intro, so they are unchanged.
- The overflow came from `aspect-ratio` combined with a mobile `min-height` on the visual slots, which forced their width past the screen. Mobile min-heights were removed, grid columns get `min-w-0`, and `.hiw-slot` clips its content. What we do gets smaller type and padding below `md`.
- Each solution area has a `method` block in `lib/content/solutions.ts` (heading, paragraph, three steps), shown by `SolutionMethodSection` right after Example actions, with text on the left and a `SolutionMethodVisual` animation on the right (text first on phones). Hero intros are two sentences, and each area has four example actions.
- Headings stay general ("How Stamped improves control", "catches it early", "re-plans", "plans the fix"). The paragraphs may mention a method lightly, such as a working model of the line, learning-based control, or models trained on past rejections. This loosens ADR-038's naming rule for the solution pages only.

**Rationale:** Pausing offscreen saves work on long pages, and a resume flag keeps that without a visible replay. Fixing the sizing cause is safer than clipping every animation. A separate section keeps the hero short while still showing depth to technical readers.

**Impact:** `components/motion-slots/{useSlotLoop,WhatIsProductVisual,SolutionMethodVisuals}.tsx`, `components/motion-slots/{hiw-chromes,method-visuals}.css`, `components/solutions/{SolutionMediaSlot,SolutionMethodSection,SolutionAreaPage}.tsx`, `components/how-it-works/*`, `components/ui/FaqSection.tsx`, `lib/content/solutions.ts`, `public/llms.txt`.

## ADR-042: Self-improving system, Ask and quiet-shift discovery on the site

**Date:** 2026-10-04

**Context:** Vinayak asked that the site show more of what the technology does, aligned with the expanded master document (`stamped-external` section 5): the self-improving agentic system, continuous retraining of plant models, asking the plant questions, and finding losses even when nothing has broken. He asked for confident present-tense copy, and declined two proposed trust lines (two model families agreeing, constraints checked by code).

**Selected:**
- `/platform`: a new "A system that gets better every week." section after Models (badge "Self-improving"), with four steps (learns from every decision, retrained on your data, tested before it changes, a record you can read) and an `ImproveLoopVisual` animation. "Ask your plant" added as a fourth item in "Your working view" with an `AskPlantVisual` animation; that section's title now mentions a place to ask. "Model the plant and rank the losses" adds the once-a-shift sweep.
- Homepage: What Stamped does adds "It is a self-improving agentic system, so it gets better with every result."; How it works step 4 says the models retrain on each result; a new FAQ "Does Stamped get better over time?" (also in FAQ JSON-LD, `/ai/faq.json` and `llms.txt`).
- The text-left, animation-right layout of the solution "How Stamped ..." sections is now the shared `StepsVisualSection`.

**Rationale:** Self-improvement and retraining are the strongest differences in the stack and were absent from the site. Every mention keeps "your team approves", matching the master document's speech rules.

**Impact:** `lib/content/{platform,landing}.ts`, `components/ui/StepsVisualSection.tsx`, `components/solutions/SolutionMethodSection.tsx`, `components/motion-slots/{PlatformLearningVisuals,SolutionMethodVisuals}.tsx`, `components/how-it-works/PlatformZigZagVisual.tsx`, `app/platform/page.tsx`, `public/llms.txt`.

## ADR-043: Example action cards, one label and fewer placeholders (4 Oct 2026)

**Context:** Example action sections said "Example actions" in the heading and again as an "Example" pill on every card, and many cards carried three to five [bracketed] placeholders.
**Decision:** The per-card "Example" pill is dropped wherever the section is already headed "Example actions" (homepage hero panel and mobile strip, solution pages, industry pages); the energy cards on `/solutions` keep it because that section has no such heading. Every example action now has at most one [bracketed] placeholder, and most have none: machine names are written plainly (Furnace 2, Press 3, bin 14) and secondary numbers are described in words.
**Impact:** Supersedes the per-card "Example" label in ADR-033's card rule. The "Numbers in [brackets] are placeholders" notes stay.

## ADR-044: Homepage H1 back to "Turn plant data into action." (4 Oct 2026)

**Context:** The copy v3 H1 "From monitoring your plant to improving it." replaced the original line in ADR-033. Vinayak asked for the original back.
**Decision:** The homepage H1 is "Turn plant data into action." again (two lines: "Turn plant data" / "into action."). The share image, its alt text and its cache version, and `llms.txt` follow. The supporting line, badge and the rest of the page are unchanged.
**Impact:** To avoid repeating the H1 right below it, the "What Stamped does" heading is now "From monitoring your plant to improving it." The line still closes the page as the call to action and the footer tagline, and the problem heading "Every plant has data. Very few turn it into action." is kept as a deliberate echo.

## ADR-045: SEO keywords placed in visible copy (8 Oct 2026)

**Context:** Vinayak supplied target terms: production planning and scheduling, machine utilisation and idle time, throughput and bottleneck reduction, operational continuity, process optimisation, quality and rejection reduction, predictive maintenance, plant data and industrial intelligence, AI agents for manufacturing, energy and load optimisation, power quality and utilities, automation and factory systems, MES/ERP/SCADA convergence, electrification and decarbonisation, and plant-floor decision-making.
**Decision:** Each term goes where a reader expects it, in visible copy, not just in the meta keywords field. Homepage: outcome detail (bottlenecks, idle time), a convergence sentence in the hardware FAQ, and a new FAQ "Is Stamped an AI agent for manufacturing?". Solution pages: browser titles for process optimisation, quality and rejection reduction, production planning and scheduling, and predictive and prescriptive maintenance; utilisation, idle time, bottleneck and throughput in the planning copy; a new maintenance FAQ "Is this predictive maintenance?" with operational continuity; power quality (voltage dips, power factor, where the meters record it) in the early-warning FAQ. Energy section: "Energy and load" label, utilities and load shifting, and one framing line on decarbonisation and electrified process heat. How it works: industrial intelligence and AI agents in the description, and automation, factory systems and MES/ERP/SCADA on one timeline in the comparison intro.
**Impact:** Power quality, electrification and decarbonisation are not in the master document yet; they are worded as a monitored signal and a framing line, not as separate features. Page keyword lists and `SEO_KEYWORDS` carry the terms for `llms.txt`.

## ADR-046: Persona-review fixes (8 Oct 2026)

**Context:** A review of the site as a plant owner, a prospective client and a VC found placeholder numbers in the homepage hero, a vague data answer, a buzzword-heavy AI-agent FAQ, repeated reassurance lines, and a Resources page that promised case studies that do not exist.
**Decision:** Homepage hero cards use plain example numbers (10 minutes, 3 hours, 2 hours) instead of [N]. The data answers (homepage FAQ, Before you book) state an NDA, a zero-trust architecture with encryption, and cloud storage in India, as confirmed by Vinayak; machine writes are not mentioned. The AI-agent FAQ is rewritten in plain English and keeps its keywords. On the homepage, "nothing new to install" stays only in the hero strip and "Stamped recommends and your team decides" only in the How it works intro and the supervisors FAQ; the closing line now reads "First finding usually within about two weeks." The Resources subtitle and the `llms.txt` index drop "case studies".
**Impact:** The energy-era posts in the blog database are unpublished in the blog admin, not in code.

## ADR-047: Stock photos to cut repeated images (8 Oct 2026)

**Context:** Five photos (die casting, forging, heat treatment, rubber moulding, steel) carried most of the site, and two blog covers repeated each other.
**Decision:** Solution heroes, the solutions hub and the About hero use new photos in `public/images/stock/`, all marked free to use under the Unsplash or Pexels licence (no Unsplash+ images, no visible third-party logos or watermarks). Sources: Unsplash vwWFHoMUj_0 (hot-metal-worker), esuJmhwbPls (caliper-inspection), GRyleMGhb0Y (control-panel-gauges), zCbBf-BZK3A (electrical-panel-displays); Pexels 34718922 (factory-floor-crates), 37602851 (factory-hall), 18475528 (kw-volt-amp-meters), 25537595 (substation-wide). The industry photos stay on industry cards and pages. The About hero uses the previously unused `industries/plant/steel/welding.jpg`, chosen by Vinayak over a textile-floor photo.
**Impact:** Blog covers live in the database; after deploy on 8 Oct the September energy post, the metering post and the 2025 energy post were switched to kw-volt-amp-meters, electrical-panel-displays and substation-wide.

## ADR-048: LinkedIn company page URL → stamped-ai (28 Oct 2026)

**Context:** Stamped’s LinkedIn company page moved from `linkedin.com/company/stamped-energy` to `linkedin.com/company/stamped-ai`.
**Decision:** Set `COMPANY_LINKEDIN_URL` in `lib/seo/constants.ts` to `https://www.linkedin.com/company/stamped-ai` and regenerate committed `public/llms.txt`. Founder profile URLs (`/in/utso`, `/in/vinayak-rz`) unchanged.
**Impact:** Organization JSON-LD `sameAs`, `/ai/summary.json` (`buildAiSummary`), and all surfaces that import `COMPANY_LINKEDIN_URL`. SEO docs updated.

## ADR-049: SSR motion pending guard (3 Nov 2026)

**Context:** On first load, the homepage painted fully from SSR, then GSAP (after `MotionProvider` `isReady` on a later frame) set hero and scroll-reveal targets to `autoAlpha: 0` and replayed intro animations — a visible “loads twice” flash.
**Decision:** Mark `<html data-motion-pending>` in the root layout and hide `[data-hero-animate]`, `[data-reveal]`, and `[data-stagger-item]` with CSS that mirrors GSAP initial states until motion boot completes. Initialize Lenis / ScrollTrigger in `useLayoutEffect` (no `requestAnimationFrame` deferral) and remove `data-motion-pending` after `isReady` in a follow-up layout effect so child `useGSAP` hooks apply inline styles first. Reduced motion clears pending immediately.
**Impact:** One paint path for animated chrome; no change to copy, SEO metadata, or animation timing tokens.

- 30 Oct 2026: Public contact address switched from `stamped.energy@gmail.com` to `contact@stamped.work`, routed via Cloudflare Email Routing. Contact-form notify recipients and the `CONTACT_FROM_EMAIL` sender stay on gmail until stamped.work is verified in Resend.

## ADR-050: Editorial design system v2 lock (22 Dec 2026)

**Date:** 2026-12-22

**Context:** Vinayak is redesigning `stamped.work` in this repo first (Forgis-grade editorial Swiss industrial), with machine-anatomy vectors and a pure white / obsidian / signal-orange palette. The prior marketing chrome used warm demo-deck beige (`#f7faf5`), near-black green secondary (`#000a07`), and Google fonts Space Grotesk, Inter, and IBM Plex Mono.

**Alternatives:**

1. Incrementally tint the existing v1 tokens while keeping beige and the old font stack.
2. Lock the 22 Dec handoff (`docs/design/v2-handoff/`) into `styles/theme.css`, `app/layout.tsx`, and root design docs; keep `--brand-*` / Tailwind aliases stable for existing pages until layout rebuilds land.

**Selected:** Option 2.

- **Typography:** Hanken Grotesk (300/400/500, display ≥28px), DM Sans (400/500, body/UI ≤20px), Azeret Mono (400/500/600, tabular nums). Dropped Space Grotesk, Inter, IBM Plex Mono, Spline Sans Mono, Instrument Serif, Geist.
- **Chrome colours:** `#FFFFFF` primary light ground, `#F6F6F7` cool surface, `#E5E7EB` hairline border, `#0B0E11` obsidian dark ground, `#F75440` signal orange (white text only on orange fills), brushed steel `#334155` / `#475569`, plus 7 Dec semantic UI tokens (constraint / verified / fault / modelled). No amber/yellow accents; no literal hex in public UI copy.
- **Motion tokens:** `--ease-expo-out` and `--ease-quart-inout` from the Forgis motion study; respect `prefers-reduced-motion`.
- **Visual vocabulary** (hero video, Vernier scales, signal-path routing, anatomy isometrics, rare 16-band Beethoven motif) documented in handoff; v1 MotionSlots retain legacy scene-mode fills until page-level rebuilds.

**Rationale:** Single source of truth in-repo before back-porting finalized docs to `stamped-external`. Preserving CSS variable names avoids breaking `/admin` and shipped pages while new editorial pages are built on top.

**Impact:** `DESIGN.md`, `docs/design/brand-tokens.md`, `AGENTS.md`, `styles/theme.css`, `app/globals.css`, `app/layout.tsx`, `docs/design/v2-handoff/*`. Supersedes warm beige + Space Grotesk / Inter / IBM Plex Mono as the **site chrome** standard (ADR-017 typography on marketing chrome). Does not change `lib/content/` copy in this ADR.

## ADR-051: Homepage follows one example lot (23 Dec 2026)

**Context:** The audit in `docs/design-notes/2026-12-23-site-audit-and-polish-pass.md` found that the homepage described its story in cards and stock photos without showing it, and that no headline used the masked reveal in our motion spec.

**Decision:** Lot 3307, already the example in Ask AI, now runs through the records, world model and limits scenes. The records grid and the four stock photos are replaced by drawings that change as the visitor scrolls. Headings use `RevealHeading`. The closing call to action is a full-width orange section on the homepage and inner pages.

**Rules:** Example data is always labelled. Text is hidden only by script, only below the fold, and never with reduced motion. The 16-band arc appears once on the homepage, in the limits scene. Small uppercase mono labels are replaced by sentence-case labels, except in the footer.

**Unchanged:** Main headline, SEO titles, schemas, routes, photos and video.

## ADR-052: The plant model carries the story, and seven pages (23 Dec 2026)

**Context:** The owner asked for the records section to become a working model, for simulation to be shown, for better machine and agent animations, for less text, and for one industries page or none.

**Decision:** One plant, drawn in code (`lib/plant/engine.ts`), stands for the world model everywhere. Homepage records draw it, a new scene tries three decisions on it, the Platform page walks along it and the Agents page labels it. The exploded machine is removed. Pages are Home, Platform, Agents (`/solutions`), Industries, About, Field Notes and Contact. Old agent and industry addresses redirect to the matching section.

**Why one Agents page:** The four agents share one model and one method, so separate pages would repeat each other. Split one out when it has a customer story, screens and enough of its own to say.

**Rules:** Comparisons are labelled as examples and show relative bars, never a claimed result. Maintenance is described as being built next. Scenes with several states use `restSteps` in `useTrack`, so reduced motion still shows each one. The survey form asks for name, company, WhatsApp or email, and one optional note.

## ADR-053: Anatomy machines draw every plant, and the approved figures are shown (23 Dec 2026)

**Context:** The owner found the simple plant drawing too plain beside the machine anatomy figures, asked for clearer world model scenes, a richer hero film, the approved improvement figures in view, and no artwork shared between pages.

**Decision:** Every plant on the site is drawn from the anatomy machines, rendered as sprites with one camera (`lib/plant/anatomy.ts`). `lib/plant/engine.ts` is removed. Home has a forge line, Platform a heat and utilities plant, and Agents a parts shop, so no page repeats another's machines. The world model scene now shows a copy lifting off the plant, three changes tried on it, and the one that holds going down to the real machine. On Platform, the Ask section is replaced by six plant sources wired into a control cabinet. The hero film is cut from six licensed clips.

**Figures:** Up to 40% less scrap, 30% less downtime, 15% better process efficiency and 20% lower energy costs (energy was 10% until the owner corrected it on 25 Dec 2026). They always carry "Seen across plants using Stamped." and stay off the simulation scenes and the Planning agent. No other percentage may be added.

**Changes ADR-052:** Maintenance is described in the present tense, because "being built next" beside a downtime figure contradicted itself. The old plant engine is retired.

**Navbar:** It shrinks to the mark on scroll again, including after a link is clicked, and on phones, where a tap opens it.

## ADR-054: The isometric style is one element among several (24 Dec 2026)

**Context:** The owner found the machine drawings used in too many places, the section under the hero too plain beside them, a PLC with cables wrong for the plug-in section, and random lines in the footer. They then asked for the isometric style not to become the whole identity.

**Decision:** Machines and other isometric drawings appear only where a physical plant is the subject: the Home records scene (a printer builds a model plant from six records) and world model, the Platform plant, and the Agents hero. Everything else uses an element that suits its idea:
- Plant decisions: a week plan with a lane for each stage.
- Agents: forty-eight marks read against their own scales. No "Example data" label, by the owner's choice.
- Limits: thirty lines through four limits, ending at a signed change slip.
- Results: a hundred strokes per figure, the approved share dropping away or added.
- Plug-in: six records on six clocks sliding until 11:40 lines up.
- About story: three full-screen photographs.
- Footer: the plant engraving, cropped above the pipe rack.

**Platform plant:** The boiler and kiln stand behind a pipe rack; the pump, heat exchanger and cooling tower stand in front as one water circuit. The control cabinet and the moving dots are gone. Heat moves as lit stretches of pipe.

**Articles:** `lib/blog/local-posts.ts` holds a copy of the latest published note. It is served only when the database cannot be reached, and edits belong in the database.

**Changes ADR-053:** The control cabinet, the machines beside the figures and the forging press in the limits scene are removed.

## ADR-055: Loose records become the model, and big calls go beyond planning (24 Dec 2026)

**Context:** The owner liked the earlier scattered records and asked for them to lead into the plant model. They also found that all three plant-wide examples were planning, wanted a better results animation and more words on each Platform agent, and asked for a shorter article with better pictures.

**Decision:**
- **Records:** six paper records straighten onto one shift clock. The rows lie down as the bed of the model and the plant is built on top of them. The record trays and rollers are removed from the printer scene.
- **Decisions:** one example each of an order, a process setting, a material and an investment, each with its own picture in `components/v2/home/decisions/`.
- **Results:** one pinned scene. The same hundred marks rearrange for each approved figure, and all four figures stay readable below.
- **Article:** the bundled copy is a shorter edit with pictures drawn by `scripts/article-figures.mjs`. The database copy and its pictures in `public/blog/` are unchanged.

## ADR-056: Real documents as pictures, a plant built from parts, and a written quality bar (24 Dec 2026)

**Context:** The owner asked for more refined animation across the site, more detailed machines at a larger size in the opening, a less crowded decisions section, a better quality graphic, a plant photograph on the Faridabad note, and a planning figure. They like the overall look and want future work held to it.

**Decision:**
- **Opening:** the records clear as they become the floor. The forge line is then put together from its real parts (`lib/plant/assembly.ts`) with a camera that follows the work. The next scene uses the same plant, so the model just built is the one being used. The miniature plant and its portal are removed.
- **Decisions:** one question at a time over a full-width picture: a string-line schedule, a contour map, a steel sample and a plant layout. The cases sit in one row below.
- **Agents:** quality parts are flanges measured by a passing gauge, with faulty bores off centre.
- **Platform:** drift is shown by a bundle of billet traces leaving the agreed limits.
- **Figures:** "Up to 20% more orders on time" is added for planning. It has not been measured, so it carries `target: true` and is labelled as our target.
- **Documents:** `docs/design/QUALITY_BAR.md` and `docs/design/SCENE_GUIDE.md` are the reference for new work, linked from `DESIGN.md`, `AGENTS.md`, `CLAUDE.md` and an always-on Cursor rule.
- **Follow-up, same day:** the furnace map's dots and thick line are replaced by a crosshair, a route that follows the slope and a live contour of equal results. Trays travel through the machines, steel grains glow as a recipe passes, and orders that make way leave a dotted trace. The planning agent now shows a job lifted off a stopped press and set down on another.

## ADR-057: Review pass, preview copy and a design kit (24 Dec 2026)

**Context:** The owner likes the look and asked for one more review of every page, a preview link to show other people before the site goes live, and design material that lets other agents reach the same quality.

**Decision:**
- **Shop-floor facts:** the steel case is about cooling rate, orders run heat to dispatch in the real sequence, examples agree with their pictures, and each figure changes the exact number of marks it claims.
- **Clarity:** the limits scene opens with proposals already moving and a phone version of the signed slip. The ask-your-plant panel answers sooner and keeps its height. The second world model chapter is retitled "Try a change there first." Text never overlaps while scenes change.
- **Layout:** the Platform opening clears its headline on small laptops, article figures are redrawn for phones, notes are shown large while there are fewer than four, and the mark leaves the column on article pages.
- **Preview copy:** `SITE_PREVIEW=1` keeps a deployment out of search results and stops the enquiry form from saving or sending. The copy runs without database or mail settings, so it shows the bundled article. It must never be set on the live site.
- **Design kit:** `design-library/kit/` holds approved frames, starters, vector drawings and preview tools.

## ADR-058: Pictures that look made by people (24 Dec 2026)

**Status:** Replaced by ADR-059 on the same day, after the owner reviewed it.

**Context:** The owner felt that some pictures and movements looked AI generated. The signs were grids of identical marks, sine waves used as readings, squiggles used as writing, soft floating cards, pill labels and bundles of flowing curves.

**Decision:**
- **Results:** each figure is drawn as the record that would prove it: a scrap tally, a machine run strip, an output chart, a half-hour meter and a dispatch register. The share that changes is counted exactly. One sheet slides over the next.
- **Limits:** four change slips are checked by hand against the furnace's limits. Three are refused with a reason and one is signed by the process engineer.
- **Records:** real entries in handwriting, a chart that behaves like a heater, ringed lab values and tie-on load tags.
- **Agents:** maintenance shows a vibration spectrum with the shaft and bearing peaks named.
- **Handwriting:** Kalam is added as `font-hand`, only for what a person would write on a record.
- **Surfaces:** labels, cards and slips have square corners and thin edges. Large soft shadows are gone from these scenes.

The signs and their remedies are in `docs/design/QUALITY_BAR.md` under "Made by hand, not generated".

## ADR-059: Straight lines and counted marks (24 Dec 2026)

**Context:** The owner reviewed ADR-058 on the site. The original results and limits scenes did not look AI generated and the new versions did. They also named the furnace contour map, the investment floor plan, the loose records and the four agents, which looked poor on phones and tablets.

**Decision:**
- The results (a hundred marks) and the limits scene (traces and one signature) are restored exactly.
- **Furnace:** a grid of runs, filled where parts are sound. The trial moves straight up and straight across.
- **Investment:** forty-eight trays stacked at five stages. The stack moves from press to furnace to dispatch.
- **Order:** right-angled lines, and an earlier attempt clears before the next.
- **Records:** six level strips, each on its own scale, slide onto one clock. No paper, tilt or handwriting. The Kalam font is removed.
- **Agents:** forty-eight straight marks laid out in the real size of the canvas, with no card, so phones and tablets get a full-width drawing.

The owner's likes and dislikes are listed in `docs/design/QUALITY_BAR.md` under "Made by people, not generated".

## ADR-060: Record cards and an exploded assembly (24 Dec 2026)

**Context:** The owner asked whether the records scene should start with cards again, and for a more refined machine assembly in the same direction. ADR-059's strips already looked half sorted, so lining them up said little. What had looked AI generated was tilt, handwriting and overlap, not cards.

**Decision:**
- **Cards:** six straight, flat cards in a strict grid, each set out the way that record is kept. No tilt, shadow, handwriting or overlap.
- **Movement:** every card first closes to the height of its own row, then opens out along the clock, one after another. A line of cards fills exactly the height of its rows, so no card crosses another.
- **Assembly:** each machine is split into four or five steps: foundation, frame, working parts, drive and pipework, then what the crew fits last. The parts hang in order on one orange centre line and close up in turn. The part that is moving is warm.
- **Camera:** it stays with the machine being built, then draws back to the whole plant.

**Consequences:** The part pictures in `public/brand/v2/plant/assembly/` are replaced, at about 1.6 MB in all. This changes the records and assembly parts of ADR-059 and ADR-056.

## ADR-061: An edgeless floor, carts in the aisle and machines that work (24 Dec 2026)

**Context:** The owner's review of the plant scenes: boxes slid underneath the machines, and the floor slab and the white lane drawn on it looked poor. They asked for the first records opening back, where the records start jumbled and are then straightened, for a better signature, and for the same care on every page with machines.

**Decision:**
- **Floor:** no slab, bay lines or lane. A soft tint and fine dots, both worked out in floor units, fade into the page. The lifted copy in the world model scene has its own dark, fading ground.
- **Shadows:** one tight shadow at each base and one long one away from the light, along the grid.
- **Work in progress:** carts drive a loop in the open aisle between the rows and wait at each machine. They are drawn after the back row and before the front row, so nothing passes under a base. The billets glow after the heater, are shorter after the press and go grey at the quench. On Home, the machine that has the first cart is the one that lights.
- **Working machines:** the press closes on its work, the kiln's tyres turn and the tower's fan spins, from short strips of rendered pictures.
- **Assembly everywhere:** Platform and Agents machines are put together in steps, as on Home, instead of being uncovered from the bottom up. An opening scene waits until its parts have arrived.
- **A change on its way:** in the world model scene an orange line runs along the aisle from the heater to the machine where the result shows.
- **Records:** six loose, overlapping sheets with typed entries. Each is turned straight into its row and opens out onto the clock, one after another. No handwriting.
- **Signature:** a filled pen mark with real pressure, written in stroke order. It is no real person's name.

**Consequences:** This replaces the card grid of ADR-060 and the floor, lane and moving boxes of ADR-056. `drawFloor`, `drawParts` and `drawAssembly` are gone; see `lib/plant/ground.ts` and `lib/plant/working.ts`.

## ADR-062: The home page opens with the mark being stamped (24 Dec 2026)

**Context:** The owner asked for a polished splash screen built around the logo, with the Forgis opening as inspiration.

**Decision:**
- **Picture:** the eight blades close in on a white sheet, at about a tenth of its height, and as they lock, the mark grows in one movement. The orange clears blade by blade to show the hero film inside the shape and the view passes through one blade into the page.
- **Length:** about 2.3 seconds. The headline starts to rise before the sheet has gone.
- **When:** each time Home is opened or reloaded. Moving between pages, section links, the back button and reduced motion skip it. A click, key, touch or scroll skips ahead.
- **How:** a small script in the page itself (`lib/motion/splash-script.ts`), so it starts before the rest of the site has loaded. It waits for the first film picture for at most 5 seconds, with the mark turning slowly. The drawing runs in a worker, so the page starting up cannot make it stutter.

**Consequences:** the hero entrance waits on `data-splash` in `styles/v2-editorial.css`. Keep both in step.

## ADR-063: Scenes play by themselves (24 Dec 2026)

**Context:** The owner passed on a critique: the pictures were good, but nothing happened unless the reader scrolled. Home was 36 screens tall, and about 31 of them were pinned scenes moved by the scroll. A site review the same day added that the results came late, and that the footer was not up to the rest.

**Decision:** (settled with the owner after a first version with only one scroll-led scene)
- **Scroll-led, because nobody should skip them:** on Home the records, the world model, the four agents and the results. On Platform the walk past the machines, on About the three chapters. All are shorter than before. Clicking a step, agent or figure scrolls to it (`lib/motion/useChapters.ts`).
- **Timed, because they are optional:** the big calls, the approval and ask your plant, and on Platform the six-minute stop and the plug-in scene. Each is one screen tall and plays on its own clock (`lib/motion/usePlayer.ts`) while it is in view, at about five seconds a part. The approval and plug-in scenes play once and stay finished. Once begun, such a scene runs to its end even if the visitor scrolls on.
- **No pause buttons**, by the owner's choice. A click on a part starts that part from its beginning, and the scene carries on from there (changed 25 Dec 2026; it used to hold). The big calls no longer carry the line "Example cases"; the picture's description still says so.
- **Every page except Home is fully scroll-led again** (changed later the same day by the owner, since those pages carry little motion). This covers the timed Platform scenes and shorter tracks above. The Agents machines assemble with the scroll and stay assembled. Each holds still on screen while it does, and takes at least 3 seconds however fast the scroll is. A version where the scroll only started it, and it then played by itself, was tried and undone by the owner. The dark opening picture on that page plays by itself and does not follow the scroll (25 Dec 2026).
- **Order:** the results come right after the approval scene, with a link to book a survey.
- **Footer:** one brand block, three short link lists without repeats, one legal line, then the print.

**Consequences:** Home is about 23 screens and Platform about 11. The scenes draw from the same 0 to 1 progress either way, so a scene can change from one kind to the other by swapping its hook. This replaces the rule against tabs and timers in the quality bar.

## ADR-064: A calmer world model build, and quieter machines on black (24 Dec 2026)

**Context:** The owner found the part-by-part assembly on Home too complex to follow. They also saw the press come out of its frame, a glow round the machines in the dark section, and captions that flashed before fading in.

**Decision:**
- **Build:** on Home the whole plant stays in view and rises in three layers: beds, bodies, then what is fitted last. No parts hang in the air, no centre line, and the camera only settles back. The scene is shorter. The Agents page keeps its part-by-part assembly.
- **Press:** the moving part is placed from the width it was measured on (`of` in `live.json`), so a finish stored at another size still fits.
- **Dark section:** the lifted copy casts black shadows and is a little below white. Outlines of the dark machines are mid grey (`web-sprites/quiet.mjs`, and the DARK colours in `render.mjs`).
- **Still cameras:** plant scenes move only with the scroll. The slow drift on a clock made every thin edge blink as it crossed pixels.
- **Agents scene:** an agent's story stays at its start until its turn, so its ending never shows early.

**Consequences:** This replaces the camera and assembly parts of ADR-056 and ADR-060 on Home only.

## ADR-065: Reduced motion as its own version, and questions people search for (25 Dec 2026)

**Context:** With reduced motion on, pages kept the scroll length meant for animation, so the same still sat on screen for several turns, some steps had no words, and Industries still opened its photographs by scroll. Separately, the Agents and Industries pages answered no questions, and the files for AI assistants still said Maintenance was not available.

**Decision:**
- **Reduced motion:** each scene is a few finished pictures, about half a screen of scroll each, joined by a short fade (`lib/motion/soft-cut.ts`). Nothing slides, wipes or grows. Timed scenes do not move on by themselves, so they get a "Next" button that only these visitors see.
- **Questions:** Home, Platform, Agents and Industries each show their own, worded the way people ask them, with the answer in the first sentence. The same text feeds the page, its FAQPage data and the assistant files.
- **Structured data:** each agent is a Service offered by the Stamped organisation, and the India Today article is linked from the organisation.
- **`public/llms.txt`** is written by `npm run seo:llms`. Run it after any change to the copy.

**Consequences:** Google stopped showing FAQ results in May 2026, so the questions earn their place as readable answers, with the markup as a help to other readers. No figure, customer or capability may appear in an answer that is not already agreed.

## ADR-066: Positive visual-weight kit, static canvas composition, and medium translation (27 Dec 2026)

**Context:** After locking Editorial v2 and adding core fundamentals (PR #50), static deck work exposed a structural gap: the design system listed many bans ("what not to do") but too little positive guidance on what carries visual weight. That led to bare slides, dead mid-canvas voids from `justify-content: space-between`, the scroll-driven 30-trace verification band squeezed verbatim onto a static slide, `#334155` blue-slate used as a wide filled baseline bar beside obsidian and orange, and real machine anatomy SVGs left under-used.

**Decision:**
- Add [`docs/design/STATIC_CANVAS_AND_VISUAL_WEIGHT.md`](docs/design/STATIC_CANVAS_AND_VISUAL_WEIGHT.md) as the canonical positive companion to `DESIGN.md`, `QUALITY_BAR.md`, and `brand-tokens.md`.
- Define 7 ranked visual-weight primitives (structural grounds/bookends, `#F6F6F7` architectural plates, real machine anatomy SVGs capped at 1 to 2 per deck, 10x10 counted-mark grids, true-zero to-scale bars, straight-mark diagnostic diagrams, and structured sign-off/telemetry readouts).
- Define 4 static-canvas layout archetypes (7/5 split, 5/7 visual-first split, 2-row bento, 4-plate row + bottom strip), ban `justify-content: space-between` as vertical filler on tall static frames, and define ground cadence across multi-page decks.
- Set a medium-translation rule: motion/scroll-dependent visuals (`V2VerificationBand.tsx`, scroll-scrubbed exploded assemblies, stacked record sheets, hero video) must be translated into static-native equivalents rather than copied verbatim.
- Record the neutral bar-fill discipline honestly: `#334155` and `#475569` remain runtime tokens in `styles/theme.css`, but because they are cool Tailwind blue-slates, static charts must use `#0B0E11` obsidian or `#E5E7EB` plate for baseline bars until a future runtime decision confirms whether to swap them to pure neutral greys. Never invent unapproved slates.
- Establish the **Law of Earned Ink** (every mark traces to a real number, a real physical artifact, or typographic hierarchy), five falsifiable pre-ship tests (Source-Class, 20% Perturbation, Removal/Data-Ink, Proxy-Symbol, Typographic-Default), and a **Hard SVG Rule for Agents** forbidding hand-coded bespoke illustrative SVGs, boxed-icon flowcharts (the Slide 2 failure mode), symbolic clipart, and fake schematic UI cards with synthetic sliders/pills/buttons in SVG or CSS (the Slide 4 failure mode).
- Add a cold-start **What to do instead** decision table by message type (for conceptual/problem slides: monumental typographic contrast + asymmetric editorial ledger or real licensed plant photo; for governance/human-in-the-loop slides without a live screenshot: plain typographic engineering specification ledger with zero fake controls).
- Require full-size visual inspection of every rendered slide, page, or section (never contact sheets alone), including explicit verification of horizontal spacing rhythm and grid alignment across every footer and metadata row (preventing bunched items and orphaned labels after copy edits, caught on Slide 1).
- Document inline colour/stroke adaptation for anatomy SVGs (`0.6px` to `1.4px` to `2.2px` on light; on `#0B0E11` obsidian, structural strokes lifted to `0.9-1.2px` `#6B7280` or `rgba(255,255,255,0.35)`, highlight sensor lifted to `1.6-2.0px` `#FFFFFF`, and warm-red fills `#1c1517`/`#211a1c` stripped).
- Incorporate all 8 findings from the cold-start validation test and independent design-director review: split the type-role table cleanly between Web / UI (1440px: DM Sans `<= 20px`, Hanken Grotesk `>= 24px`) and 1920x1080 static slides (DM Sans `20-28px`, Hanken Grotesk `>= 28px`, Azeret Mono `18-24px`, explicit slide steps `20, 24, 28, 32, 40, 48, 56, 64, 80px`); ban one-edge coloured accent stripes (`border-left`/`border-right` > 1px) and card-in-card white nesting inside `#F6F6F7` plates; reserve `#E5E7EB` strictly for `#FFFFFF` and add plate-interior hairline `rgba(11, 14, 17, 0.14)` / `#D1D5DB` inside `#F6F6F7`; tighten Archetype B bottom-left anchoring, Row B generic step-list bans, eyebrow discipline, programmatic SVG chart generation, Removal Test against prose-only plates, and 4/8px spacing verification in the QA sweep.

- Capture two visual-craft lessons from owner review of the v2 overview deck: (1) **Deck vs. Website Visual Medium Rule**, keeping raw real-plant photographs on `stamped.work` and anchoring minimal presentation decks with verified Stamped CAD anatomy drawings, programmatically computed data graphics, or tight Swiss typographic architecture; (2) **Anti-Stretched-Table and Aesthetic Craft Gate**, banning 3-to-5-row sparse tables stretched across giant `#F6F6F7` plates, translating verification mechanisms into script-generated calibrated plots (30 tracks meeting signed physical limits: 19 unsafe stopped at limits, 11 safe clearing every signed limit into a `Best plant-wide gain` ranking station, and 1 best safe option selected in `#F75440` for human sign-off; never framing the AI as having 29 of 30 proposals rejected by limits), and adding an explicit Pentagram/Linear portfolio bar to the section 8 full-size QA sweep.

**Open items for Vinayak and Utso:** Decide whether to replace `#334155` and `#475569` in `styles/theme.css` with pure neutral greys in a separate runtime PR; confirm whether `V2VerificationBand.tsx` (which still draws `#F75440` on obsidian) should be switched to white or moved onto a light ground; expand reusable programmatic chart primitives and light/dark CAD deck templates in `design-library/`; and sync finalized docs to `stamped` / `stamped-external` once merged.

## ADR-067: Dec 2026 engineering deck owner review lessons for decks and static collateral (28 Dec 2026)

**Context:** Vinayak reviewed the Dec 2026 automotive engineering walkthrough deck (private `stamped-external` PR #332) from v2 (`b1f54578`) through v3 (`d905e6e4`) and v4 (`8e9a9ddd`, `c3eaca7a`) to the finalized v5 (`cd1ed255`). He found v2 too sparse and too basic, with too much empty space, especially in the agent columns, and said the design felt "very empty, as if nothing is going on". He asked for the real product UI as the source of richer visuals, rebuilt natively rather than pasted as screenshots, then asked for all product blue and green to go, for fewer repeated shop names, and for the official mascot on the agents slide. He also asked for the white Stamped logo to be removed from the cover.

**Decision:**
- Record these lessons in [`docs/design/STATIC_CANVAS_AND_VISUAL_WEIGHT.md`](docs/design/STATIC_CANVAS_AND_VISUAL_WEIGHT.md) section 9, and cite the finalized Dec 2026 engineering deck v5 as the approved reference.
- Minimal does not mean sparse: every agent, feature or capability column carries a large, real operational visual (response curve with signed band, spec-limit drift strip, constraint Gantt, watch-limit wear bars), never bare text in an empty plate.
- Product surfaces in decks are rebuilt natively in HTML/CSS/SVG from the live product components, never pasted as raster screenshots. Internal mode names (`Ask`, `Live actions`, `Simulate`) and fictional demo plant names stay off customer slides. This clarifies, and does not lift, the ban on invented fake UI cards.
- Decks and static collateral use zero blue or green. Product constraint blue becomes ink, verified green becomes deep orange on a soft orange tint, and blue-slate greys become true neutral greys. The rule against orange on obsidian stays.
- No white-out Stamped logo on obsidian deck covers. Light covers use the orange mark.
- The official mascot appears at most once per slide, as inline SVG in orange, ink and white, clear of text and data.
- Whole-plant overview slides use general labels (`Line A / Line B / Line C`, `Active line`, `Critical asset`) instead of repeating the customer's shop names.
- Sync short pointers into `DESIGN.md`, `docs/design/brand-tokens.md`, `docs/design/QUALITY_BAR.md` and `design-library/mascot/README.md`.

**Scope note:** the zero blue and green rule applies to decks and static collateral. It does not change the product UI's own semantic colours.

## ADR-068: One kit for decks and client documents (29 Dec 2026)

**Context:** The library had 953 files and a lot of written rules, but nothing to start a deck or document from. Each client deck and proposal copied an earlier one and drifted. The two December proposals each carried about 23 text sizes, some under 8pt, on a retired cream ground. The rules for slides also disagreed with the approved engineering deck in a few places.

**Decision:**
- Add `design-library/collateral/`: one token file, one set of parts, 15 slide layouts, four A4 starters (proposal, one-pager, case study, note), 11 charts drawn from their data, and one command that builds a self-contained HTML file, a PDF and page pictures.
- The same command checks the result and stops on broken rules: fonts, sizes, colours, contrast, overlaps, cut-off text, blank areas, unlabelled example data, retired words, placeholders and leftover starter text.
- Client files refer to the kit and never copy its CSS. The build puts everything inside the finished file.
- Add `design-library/START_HERE.md` as the single entry point for web, product, deck and document work.
- Keep from the approved deck: large working charts for each agent, native product screens, the verification plot. Do not keep: the coloured stripe down one edge of its finding card, white cards inside grey plates, and text sizes off the scale. Sequences are ruled steps, not boxes with arrows.
- Mark `tokens/stamped-tokens.yaml` as superseded.

**Trade-offs:** Pages have a fixed size, so long text must be split by hand. The kit exports PDF and HTML, not PowerPoint. The check finds faults, not weak design, so every page still needs a look at full size.

**Public repository:** the starters use a made-up plant. Client work is made in the private `stamped-external` repository.

## ADR-069: The kit covers everything the company makes (30 Dec 2026)

**Context:** The owner asked for a library that covers sites, decks, documents, videos and anything else a company makes, with many things to refer to, so that agents choose from good examples instead of inventing. They also asked for independent reviews and for nothing useless in it.

**Decision:**
- Add 48 patterns in `design-library/collateral/patterns/`. Each says one thing, shows a real claim as its title, and states when to use it and when not. They work at any size: slide, page, post, print, film or web page.
- Grow the starters from 4 documents and a deck to 15, adding posts, print and stall pieces, film, email, landing page, quotation, review, datasheet, letter and brochure.
- Add 15 chart types, 26 in all. New ones include the model against measurements, matched pairs of lots, every part hour by hour, where a bad lot went, and what waits at each machine.
- Make 78 existing drawings callable by name, with the crop for each large machine and what its orange part is.
- Export video from a web page, frame by frame, with the frames written to disk before encoding.
- Add `IDEAS.md` (what to show and in what order) and `WEB_SECTIONS.md` (which live section says what). Search with `stamped.mjs ideas`, look up a chart with `stamped.mjs chart`.
- One orange item in a view. If two things are orange, neither leads.

**How it was checked:** four independent reviewers: a design critic, a usefulness audit, and two people-like tests where an agent with no background made a cement deck, a carousel, an event page, a stall film, a roll-up and a review. The design critic then looked again (7.5 for patterns and 7 for starters, up from 6.5) and found ten titles or numbers that contradicted their picture. Those were corrected and four more patterns cut.

**Trade-offs:** The check cannot tell whether a number in a sentence is true or a design is good. Process plants have few small machine drawings: no raw mill, preheater or silo. Without ffmpeg installed, video comes out as `.webm`.

## ADR-070: The library keeps only what is in use, and it is for design, not copy (30 Dec 2026)

**Context:** About half the library was older rounds of design and copies of other repositories: a brand book and boards in retired typefaces, film sources, product styles, superseded tokens, research notes, and drawings a command can make again. Agents had to read past it, and it contradicted the current rules. One folder and one script held real company names in a public repository.

**Decision:**
- Remove `brand/`, `components/`, `motion/`, `tokens/`, `gallery/`, `machines/exploded/`, the split machine parts, the product copy of the mascot, and the unused parts of `twin-kit/`. Also remove the two old "limits" pictures that showed orange on black.
- Keep what is used: `collateral/`, `kit/`, `machines/anatomy/`, `twin-kit/prototype-kit/`, `mascot/`, `share-image/`, `scripts/`.
- Move the mascot engine and its licence to `mascot/`. `split-machines.mjs` still makes the machine parts when someone needs them; git ignores the result.
- The library is for design. Words come from the copy guide in `stamped-external` and from `lib/content/`. Example words here are not approved copy.
- One version of each thing: whoever adds a better one removes the old one in the same change.

**Trade-offs:** The removed files remain in git history before this commit, which also means the company names do. Removing them from history would need a rewrite of a shared public branch. The index no longer scans for company names, because the list of names was itself the leak, so people must check for them.

## ADR-071: No generic pictures (30 Dec 2026)

**Context:** The owner rejected the landing page's opening picture, a casting drawn from a rounded box and circles, as "very generic AI stuff", and found the words too long.

**Decision:**
- Remove that drawing and its chart type, and three patterns with the same fault: a drawn phone, a four-step cycle and a flowchart of boxes.
- A picture must be a counted number, a real reading, one of our machine drawings, a real product screen, or the client's own drawing or photograph. The list of what never goes in is in `design-library/IDEAS.md`.
- The build stops on pictures drawn on the page from basic shapes.
- Add the `hours` chart and the `hour-by-hour` pattern: every part made, one square each, so the bad hour shows itself.
- Headlines of about six words, with one short sentence under them.

**Trade-offs:** The check catches shapes drawn on the page. It cannot catch a generic picture brought in as an image file, so a person still has to look.

## ADR-072: Action cards carry the whole decision, with a picture that proves it (30 Dec 2026)

**Context:** The owner found the approval cards too thin: a title, one band chart, two facts and three buttons.

**Decision:**
- One content order: who and by when, the action, why, what happens if left and if changed, then limits, cost or risk, records and undo where they apply, and the buttons.
- Three formats: `act wide` (with progress steps), `act tall` and `act line`. One replaces the `finding` card everywhere; its styles are removed.
- Eight new chart types (`runs`, `futures`, `window`, `lots`, `options`, `order`, `spectrum`, `day`), the existing `heat` and the machine drawings give the pictures.
- `starters/action-cards.html` holds ten finished examples.

**Trade-offs:** A full card needs room. In a small box use `line`, which drops detail, and give `options` three rows. All figures are illustrative and need an engineer's check.

## ADR-073: The small block machines are icons, never pictures (30 Dec 2026)

**Context:** The owner rejected a small block-drawn hobbing machine on a carousel card as cheap and generic, the second time this kind of figure was turned down. ADR-071 had banned hand-drawn shapes on the page but let the kit's own 49 block machines through.

**Decision:**
- Pictures are the detailed machine drawings, shown large, or real counts and readings.
- The block machines stay for use as icons only: 64px or smaller, beside words. The build gives an error above that, and flags any other simple SVG for a person to look at.
- Replace all of them in `line-map`, `plant-shops`, the landing page, the carousel, the LinkedIn cover and the stall back wall.
- Add `stamped:machine/<name>/plain` (no orange) and the `stacks` chart, one square for each part.

**Trade-offs:** There are 18 detailed machines and none for die casting, gear cutting, paint or welding. Those need the client's own photograph or a count until someone draws them.

## ADR-074: Strings, a counted chart of tried fixes, and a still website recipe (30 Dec 2026)

**Context:** The owner liked the strings on the platform page ("A six-minute stop becomes a scrapped lot") and asked for them in the library. They were not convinced by the chart of 30 tried fixes (lines in random order, dashed limits, crosses). They then turned down strings passing through walls ("alien and not professional"), and plain columns, and asked for a design that looks good and clearly shows what is happening. They called the counted marks decent, and asked to keep the best of the line versions too.

**Decision:**
- Add the `strands` chart: one string for each part in a lot. It is a deck slide, a pattern, a post and a short film (`film-strings`).
- Draw `verify` as counted round marks, like the website's results section. The same 30 marks stand at each limit: black ones go on, open ones stop there, and one orange mark is picked from the safe ones to sign. A short reason sits under each limit (`why`).
- Keep the best line version as its own chart, `cuts`, and pattern, `limits-lines`: straight lines grouped by the limit that stops them.
- Use strings only for parts that travel together. Options that are ruled out one limit at a time are counted marks.
- Add the `web-section` starter and a table of live sizes in `WEB_SECTIONS.md`. It keeps the live site's own greys until the owner decides on one set.
- **Blue-slate greys (Vinayak, 30 Dec 2026):** remove a blue-slate grey if no design uses it. The live website was checked: `#475569` is still rendered as secondary text and canvas labels, `#334155` in published articles, `#94A3B8` on white-tag stems, and `#1E293B` as shadows. Website app code, and the docs and website recipe that document those live values, are unchanged pending Vinayak's decision. The library's nine drawings, the static-canvas guidance and the older handoff drawings now use neutral greys: `#5C6168` for secondary text (6.24:1 on white), `#3F4246` for stronger ink and outlines, and `#9BA0A6` or `#D6D8DC` for lines and text on dark grounds.
- Retake the four results pictures from the live site, make every file use the slide sizes the build enforces, and remove unused capital labels and step numbers from `lib/content/v2-home.ts`.

**Trade-offs:** Past about 60 fixes the marks become too small to count. The chart's existing options are unchanged, so older files still work.

## ADR-075: Industry pages use the site's own scenes (31 Dec 2026)

**Context:** The owner found the five industry pages below the rest of the site: scroll motion of their own, a weak strings section and a crowded tested-fix card.

**Decision:**
- The losses section is the platform page's pinned strings scene, fed by each industry's stages.
- The tested-fix section is a pinned scene: 30 marks, three signed limits applied in turn, one chosen and signed.
- Each page shows one example action card with illustrative figures.
- The opening and the results figures are the shared site components. The one-off wipe and drift effects are removed.

**Trade-offs:** The pages are longer to scroll. The card's figures are made up and need an engineer's check.

- The records figure is now time-aligned strips that slide into place, and the action card chart is redrawn with a scale, the limit zone and named outcomes.

- After review: every canvas drawing has a server-rendered still inside `<noscript>`, and pinned scenes collapse under `@media (scripting: none)`. The card sign-off is plain text again, the chemicals card charts reboiler steam, and steel has its own ladle furnace drawing.

- Card figures were reviewed for plant sense and each card now leads with what the change saves. Owner asked for no illustrative or example-data captions on the site, so they are gone. The auto components hero is a forging press photo (credited in `public/industries/plant/CREDITS.md`).
