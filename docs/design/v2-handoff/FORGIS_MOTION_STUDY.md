# Forgis Website & Motion Study (22 Dec 2026)

Live capture and DOM/CSS inspection of `https://www.forgis.com` performed via headless Chrome + Playwright at 1440x900 desktop viewport. Screenshots saved in `./forgis-ref/` (`01-hero.png` through `08-scroll-96.png`) and raw DOM/CSS/bundle telemetry saved in `./forgis-ref/forgis-inspect.json`.

## 1. Layout & Visual Rhythm
- **Total homepage height:** 9,944 px (disciplined long-scroll pacing, full-viewport chapter beats).
- **Top bar:** Fixed 40 px dark news marquee (`rgb(18, 33, 40)`) above a floating 60 px translucent dark nav bar with split links (Product, Technology, Deployments | centred logo | Masterplan, News, Career) and one high-contrast solid rectangular button on the far right (`GET STARTED`).
- **Hero:** Full-bleed dark-graded looping HTML5 `<video>` (`hero-desktop.mp4`) edge-to-edge. Minimal overlaid display H1 spanning the lower canvas, short 2-line descriptor bottom-left, subtle `SCROLL TO DISCOVER` cue bottom-right. Zero pill badges, zero glowing orbs, zero split cards.
- **Section cadence (contrast alternation):**
  1. Full-bleed dark video hero (900 px)
  2. Scroll-locked thesis / transition band (dark -> crisp off-white with floating alert cards)
  3. High-intensity saturated band for the core model (`HYPERION`, 118 px display at `-0.03em`)
  4. White technical pillar stack (`Multi-modality`, `Transferability`, `Explainability`) using 2-column Swiss splits: technical line-art SVG on left, vertical hairline rule, 80 px light title + quiet mono index (`P01`, `P02`, `P03`) + concise paragraph + action panel on right
  5. Cool slate control band (`WHERE INSIGHTS BECOME CONTROL`)
  6. Editorial news carousel (real photos, date mono above, crisp title below, `03 / 19` counter)
  7. Dual video CTA cards (`cta-product-desktop.mp4`, `cta-technology-desktop.mp4`)
  8. Pale grey architectural footer with oversized subtle brand mark and bottom telemetry strip

## 2. Exact Typography & Contrast Observed
- **Display H1:** `Helvetica Now Display`, `144px`, weight `350` (light-regular), line-height `0.90` (`129.6px`), tight optical presence, pure `#FFFFFF` on graded industrial video.
- **Section display H2:** `At Hauss`, `118px` (`-0.03em`) and `80.64px`, weight `350`.
- **Body copy:** `Helvetica Now Display` / `At Hauss`, `16px`, weight `350-500`, crisp `#000000` on `#FFFFFF`.
- **Micro-labels / indices:** `PP Fraktion Mono`, `12px`, weight `700`, uppercase (used sparingly for chapter tags, indices `P01-P03`, timestamps, and footer metadata).
- **Key insight:** Forgis achieves its unmistakable agency feel NOT through heavy bold fonts, but through **massive scale + light/regular neo-grotesk weight (350-400) + tight leading (0.90-0.98) + extreme contrast against dark industrial footage**.

## 3. Exact Animation & Motion Mechanics (from Live DOM + CSS + JS)
- **Libraries detected:** Custom scroll orchestration built on **GSAP ScrollTrigger** (7 hits in bundles), `IntersectionObserver` (3 hits), `requestAnimationFrame` (4 hits), **1 WebGL/Three.js canvas**, and **3 HTML5 looping `<video>` elements** (blob-streamed, muted, `loop`, `playsInline`).
- **Exact CSS easing tokens extracted from `forgis.com`:**
  - `--ease-snappy: cubic-bezier(.19, 1, .22, 1)` (expo-out deceleration: fast launch, calm precision settle)
  - `--ease-expo-out: cubic-bezier(.19, 1, .22, 1)`
  - `--ease-quart-inout: cubic-bezier(.77, 0, .175, 1)` (weighted mechanical sweep for wipes and full-band transitions)
  - `--ease: cubic-bezier(.25, .1, .25, 1)`
  - `--transition-duration: .4s`
- **Specific choreographed effects observed:**
  1. **Hero video scroll parallax:** `.js-hero-video` scrubbed via `transform: translate3d(0px, 450px, 0px)` (approx. 0.5x vertical scroll offset inside an overflow-clipped hero frame).
  2. **Masked word/line hero reveal:** `.js-title-word` animates from masked offset to `translate(0px, 0px)` with expo-out settle.
  3. **Inline architectural vector expansion:** `.js-title-arrow` grows horizontally from `transform-origin: 100% 50%` (`max-width: 339px`, `1s var(--ease-snappy)`).
  4. **Scroll-scrubbed `clip-path` reveal:** `.js-scroll-discover-table` reveals via `clip-path: inset(0px 0px ...)` synchronized to scroll position.
  5. **Scroll-linked rotation:** Floating brand emblem tracks scroll via `transform: rotate(N deg)`. (We should NOT copy the floating widget verbatim, but the **scroll-linked angular settle** belongs brilliantly on our one rare Beethoven harmonic moment.)
  6. **Keyframes:** `marquee`, `rotation`, `c-side-index-blink`, `skeleton-shimmer`, `pulse`.

## 4. What Stamped Should Adapt vs Reject
### Adapt (high leverage for Stamped)
- Full-bleed dark-graded looping plant video hero with minimal overlaid light-regular monumental neo-grotesk headline and split translucent dark nav bar.
- `--ease-expo-out: cubic-bezier(.19, 1, .22, 1)` and `--ease-quart-inout: cubic-bezier(.77, 0, .175, 1)` motion vocabulary (zero bounce, zero elastic springs, feels like precision machine control).
- Scroll-linked hero video parallax (`0.35x-0.5x`), masked line-by-line text entry, architectural SVG stroke-draw (Vernier scales, signal-path routing, anatomy callouts), and one scroll-scrubbed angular settle on the rare Beethoven composition.
- Stark alternating chapter rhythm: Dark Video Hero -> Pure `#FFFFFF` World Model -> Pure `#FFFFFF` Equipment Monograph Plates -> `#0B0E11` Obsidian Verification & Proof -> `#F75440` Closing CTA -> `#0B0E11` Footer.
- 2-column technical pillar splits with vertical hairline dividers and quiet mono indices.

### Reject (keep Stamped unmistakably Stamped)
- Yellow-to-orange glowing gradient band (keep Stamped pure `#FFFFFF`, `#0B0E11`, flat `#F75440`, zero glows).
- Floating spinning asterisk badge blocking headlines while scrolling.
- Fake live telemetry ticker in the footer (`FORGE TEMPERATURE: 1508°C`, `STATUS: ACTIVE`) and pulsing live dots.
- Rounded grey pill cards with diagonal arrow marks on every button.
- Cream/washed grey `#BDC3C7` mid-band surfaces (Stamped uses pure `#FFFFFF` or crisp `#0B0E11`).
