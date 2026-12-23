# Design Note: Homepage Scroll Rebuild, Retracting Navbar & Motion Foundation

Date: 23 Dec 2026 (IST)
Status: Built autonomously per Vinayak's 23 Dec 12:52 PM IST feedback on PR #45.

## 1. Problem and user
Fact (23 Dec Vercel preview diagnosis, `/workspace/design/stamped/pr-45-t303-diagnosis/`): on the preview of `804f382`, only `ExplodedMachineStage` is truly pinned (about 48% of a viewport, desktop only). `V2WorldModelScroll` and `AskAiShowcase` rely on click handlers or timers, and subtle `y: 18px` parallax reads as static when scrolling. Under `prefers-reduced-motion: reduce`, every scroll effect stops completely. `MotionProvider` also uses `ScrollTrigger.scrollerProxy(document.documentElement, ...)`, which is unnecessary with modern Lenis and adds risk of scroll mismatch. The hero is a static still photo instead of full-bleed video. The navbar never retracts, carries a distracting progress hairline, and renders "Stamped" in faux-bold Hanken Grotesk 600 (only weights 300/400/500 were loaded).

Must be true when shipped:
- Every homepage storytelling band visibly progresses with real mouse-wheel scroll (down and back up), on desktop (1440x900, 1366x768), mobile (390x844), and under `prefers-reduced-motion: reduce` (simple step changes and short fades, no spinning/parallax/autoplaying video).
- Navbar retracts to a centered frosted capsule with only the rotating vector mark on scroll down, expanding on scroll up, hover, focus, or tap.
- Both industry sections removed from homepage (`V2IndustriesMatrix`) and `IndustriesHubMatrix` removed from `/industries`.
- Zero buttons or auto-timers driving homepage storytelling animations (FAQ accordion stays interactive for SEO).

## 2. Constraints
- Keep PR #45 unmerged. Leave unstaged `D external` untouched.
- Commit as `Vinayak-RZ <vinayakraizada@gmail.com>`.
- Keep all 18 `PAGE_SEO` keys, Speakable selectors, schemas, and canonicals.
- Brand palette: Signal Orange `#F75440` (white text), Obsidian `#0B0E11`, pure white `#FFFFFF` ground, zero beige. Hanken Grotesk display, DM Sans body, Azeret Mono data only.
- Copy rules: no em dashes, no meta UI instructions, no invented stats/customers/savings, British/Indian spelling, mascot at most once per view.
- Do not commit MP4/MOV/WAV. Compressed WebM under 3 MB with poster fallback.

## 3. Alternatives considered
1. **Patch existing sections with stronger GSAP parallax** (safe): Keeps current layout and click tabs, adds larger `y` offsets. Rejected because it does not solve click-driven UX, lacks Forgis-level pinned storytelling, and keeps redundant industry blocks.
2. **Full-page ScrollTrigger pin timeline + WebGL shaders** (bold/heavy): One monolithic canvas with 3D WebGL transitions. Rejected because it risks SSR/SEO breakage, hurts mobile frame rate, breaks native text selection, and complicates accessibility under reduced motion.
3. **Hybrid CSS sticky + ScrollTrigger scrubbed scenes + real Lenis window sync (chosen)**: Each section owns its own CSS sticky track and scrubbed timeline, varied in visual rhythm (video contraction, scatter-to-grid gather, dark step rail, exploded CAD teardown, 4 full-width stacking technical-drawing cards, live envelope verification check, scroll-typed Ask showcase). Works natively with SSR HTML, degrades gracefully under reduced motion using step/fade progression, and keeps every scene independent and fast.

## 4. Chosen option & tradeoffs
Option 3. Tradeoff: taller page (~12,000-14,000px) so each pinned beat gets breathing room and a readable hold. Accepted because Forgis and similar editorial product sites trade height for unhurried scroll legibility. Would change direction if mobile wheel/touch testing shows sluggish or trapped scroll.

## 5. Risks, failure modes & adversarial pass
1. **`overflow-x: hidden` breaking `position: sticky`**: Checked `SiteChrome.tsx`; `<main>` uses `overflow-x-clip`, which preserves sticky. Avoid `overflow-hidden` on sticky ancestors.
2. **Reduced motion leaving content stuck or blank**: Every scene keeps SSR HTML visible and readable at `opacity: 1` for its active/fallback state; reduced motion switches active steps via scroll progress with short opacity crossfades rather than freezing everything at step 0.
3. **Faux-bold wordmark**: Loading weight `600` in `next/font/google` for `Hanken_Grotesk` eliminates browser faux-bolding; verified via side-by-side lockup screenshot.
4. **Navbar covering section headings or failing keyboard access**: Capsule expands on `focus-within`, scroll-up, hover, and tap; anchor targets carry `scroll-mt-28`; `EditorialPageHero` removes upward text push that clipped into top bar.
5. **Hero video failing licence or exceeding 3 MB**: Verified Mixkit item 1673 carries **Mixkit Stock Video Free License**, encoded silent VP9 WebM target ~2 MB, poster JPG fallback.

## 6. Premise check
The brief asks for scroll-driven storytelling without buttons on the homepage; FAQ accordion remains click-based (SEO) and `/platform` keeps its liked 4-machine line animation and optional inspector. All other homepage storytelling (Records, World Model, Anatomy, Agents, Verification, Ask) is strictly scroll-driven.
