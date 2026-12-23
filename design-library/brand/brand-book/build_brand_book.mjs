
import fs from 'fs';
import path from 'path';
import { createRequire } from 'module';

const require = createRequire('/workspace/tools/pw/package.json');
const { chromium } = require('playwright');

const OUT_DIR = '/workspace/design/stamped/brand-book';
const ASSETS = {
  hero: 'file:///workspace/design/stamped/brand-moodboard/art-direction/hero-plant-hall.png',
  steel: 'file:///workspace/design/stamped/brand-moodboard/art-direction/macro-machined-steel.png',
  floor: 'file:///workspace/design/stamped/brand-moodboard/art-direction/floor-warm-stone-light.png',
  uiOverview: 'file:///workspace/design/stamped/current-product-ui/live-vercel.png',
  uiCommit: 'file:///workspace/design/stamped/current-product-ui/pages/19-commit-gate.png',
  uiTwin: 'file:///workspace/design/stamped/current-product-ui/pages/08-twin-map.png',
};

const LOGO_PATH = 'M-45.33 -146.16 L-44.22 -128.04 L-18.12 -105.21 L-0.05 -48.90 L46.61 -129.29 L46.57 -145.02ZM71.30 -135.40 L59.27 -121.80 L61.58 -87.20 L34.54 -34.61 L124.37 -58.46 L135.47 -69.61ZM146.16 -45.33 L128.04 -44.22 L105.21 -18.12 L48.90 -0.05 L129.29 46.61 L145.02 46.57ZM135.40 71.30 L121.80 59.27 L87.20 61.58 L34.61 34.54 L58.46 124.37 L69.61 135.47ZM45.33 146.16 L44.22 128.04 L18.12 105.21 L0.05 48.90 L-46.61 129.29 L-46.57 145.02ZM-71.30 135.40 L-59.27 121.80 L-61.58 87.20 L-34.54 34.61 L-124.37 58.46 L-135.47 69.61ZM-146.16 45.33 L-128.04 44.22 L-105.21 18.12 L-48.90 0.05 L-129.29 -46.61 L-145.02 -46.57ZM-135.40 -71.30 L-121.80 -59.27 L-87.20 -61.58 L-34.61 -34.54 L-58.46 -124.37 L-69.61 -135.47Z';

function logoSvg(size = 24, color = '#F75440') {
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="-160 -160 320 320" width="' + size + '" height="' + size + '" style="display:block;flex-shrink:0;"><path fill="' + color + '" d="' + LOGO_PATH + '"/></svg>';
}

function polarToCartesian(cx, cy, r, deg) {
  const rad = (deg - 90) * Math.PI / 180.0;
  return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
}

function arcPath(cx, cy, r, startDeg, endDeg) {
  const s = polarToCartesian(cx, cy, r, startDeg);
  const e = polarToCartesian(cx, cy, r, endDeg);
  const largeArc = (endDeg - startDeg) <= 180 ? 0 : 1;
  return 'M ' + s.x.toFixed(2) + ' ' + s.y.toFixed(2) + ' A ' + r.toFixed(2) + ' ' + r.toFixed(2) + ' 0 ' + largeArc + ' 1 ' + e.x.toFixed(2) + ' ' + e.y.toFixed(2);
}

function buildBeethovenArcs({ w, h, cx, cy, scale = 1, color = '#FFFFFF', opacity = 1, offsets = [0,0,0,0,0,0], customBands = null }) {
  const bands = customBands || [
    { r: 70,  sw: 5,  segs: [[170, 265]] },
    { r: 94,  sw: 11, segs: [[145, 250], [272, 315]] },
    { r: 128, sw: 20, segs: [[160, 275], [292, 345]] },
    { r: 174, sw: 34, segs: [[135, 240], [258, 322]] },
    { r: 236, sw: 52, segs: [[155, 268], [286, 336]] },
    { r: 316, sw: 74, segs: [[140, 232], [248, 318]] },
  ];
  let paths = '';
  bands.forEach((b, idx) => {
    const r = b.r * scale;
    const sw = b.sw * scale;
    const rot = offsets[idx] || 0;
    for (const [a0, a1] of b.segs) {
      paths += '<path d="' + arcPath(cx, cy, r, a0 + rot, a1 + rot) + '" fill="none" stroke="' + color + '" stroke-width="' + sw.toFixed(2) + '" stroke-linecap="butt" opacity="' + opacity + '" />';
    }
  });
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + w + ' ' + h + '" width="' + w + '" height="' + h + '" style="position:absolute;inset:0;width:100%;height:100%;pointer-events:none;">' + paths + '</svg>';
}

const FONTS_LINK = '<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link href="https://fonts.googleapis.com/css2?family=DM+Sans:ital,opsz,wght@0,9..40,400;0,9..40,500;0,9..40,600;0,9..40,700&family=IBM+Plex+Mono:wght@400;500&family=Inter+Tight:wght@400;500;600;700&family=Outfit:wght@500;600;700&family=Plus+Jakarta+Sans:wght@500;600;700&display=swap" rel="stylesheet">';

const SHARED_CSS = `
* { box-sizing: border-box; margin: 0; padding: 0; }
html, body {
  width: 2400px;
  height: 3600px;
  overflow: hidden;
  background: #FFFFFF;
  color: #0B0E11;
  font-family: 'DM Sans', sans-serif;
  -webkit-font-smoothing: antialiased;
  text-rendering: geometricPrecision;
}
.f-inter { font-family: 'Inter Tight', sans-serif; }
.f-pjs { font-family: 'Plus Jakarta Sans', sans-serif; }
.f-outfit { font-family: 'Outfit', sans-serif; }
.f-dm { font-family: 'DM Sans', sans-serif; }
.f-mono { font-family: 'IBM Plex Mono', monospace; font-variant-numeric: tabular-nums; }
.f-mono { font-family: 'IBM Plex Mono', monospace; font-variant-numeric: tabular-nums; }

.band { width: 2400px; padding: 68px 112px; position: relative; overflow: hidden; }
.band-dark { background: #0B0E11; color: #FFFFFF; }
.band-stone { background: #FFFFFF; color: #0B0E11; }
.band-light { background: #FFFFFF; color: #0B0E11; }

.ch-head {
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  padding-bottom: 24px;
  margin-bottom: 40px;
  border-bottom: 1px solid rgba(11,14,17,0.12);
}
.band-dark .ch-head { border-bottom-color: rgba(255,255,255,0.14); }
.ch-kicker {
  font-family: 'IBM Plex Mono', monospace;
  font-size: 13px;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: #F75440;
  margin-bottom: 10px;
  font-weight: 500;
}
.ch-title {
  font-family: 'Inter Tight', sans-serif;
  font-size: 46px;
  font-weight: 600;
  letter-spacing: -0.03em;
  line-height: 1.04;
}
.ch-sub {
  font-size: 16px;
  line-height: 1.48;
  max-width: 680px;
  text-align: right;
  color: #475569;
}
.band-dark .ch-sub { color: rgba(255,255,255,0.68); }

.vol-foot {
  position: absolute;
  bottom: 28px;
  left: 112px;
  right: 112px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-top: 16px;
  border-top: 1px solid rgba(11,14,17,0.10);
  font-family: 'IBM Plex Mono', monospace;
  font-size: 11.5px;
  letter-spacing: 0.10em;
  text-transform: uppercase;
  color: #64748B;
}
.band-dark .vol-foot {
  border-top-color: rgba(255,255,255,0.12);
  color: rgba(255,255,255,0.48);
}
`;

// ============================================================================
// VOLUME 01: FOUNDATION, COLOUR & TYPOGRAPHY (2400 x 3600)
// ============================================================================
const vol1Body = `
<!-- BAND 1: COVER SPREAD (920px) -->
<section class="band band-dark" style="height:920px; display:flex; flex-direction:column; justify-content:space-between; padding-top:64px; padding-bottom:56px;">
  <div style="display:flex; justify-content:space-between; align-items:center; padding-bottom:24px; border-bottom:1px solid rgba(255,255,255,0.12);">
    <div style="display:flex; align-items:center; gap:14px;">
      ${logoSvg(28, '#F75440')}
      <span class="f-inter" style="font-size:20px; font-weight:600; letter-spacing:-0.02em; color:#FFFFFF;">Stamped</span>
    </div>
    <div class="f-mono" style="font-size:12px; letter-spacing:0.14em; text-transform:uppercase; color:rgba(255,255,255,0.58);">
      OFFICIAL BRAND BOOK  /  VOLUMES 01 TO 04  /  DECEMBER 2026
    </div>
  </div>

  <div style="display:grid; grid-template-columns:1.35fr 0.65fr; gap:80px; align-items:end; padding:40px 0 36px;">
    <div>
      <div class="f-mono" style="font-size:13px; letter-spacing:0.16em; text-transform:uppercase; color:#F75440; margin-bottom:26px;">
        STAMPED.WORK  /  BRAND &amp; VISUAL SYSTEM
      </div>
      <h1 class="f-inter" style="font-size:144px; font-weight:600; letter-spacing:-0.042em; line-height:0.94; color:#FFFFFF;">
        Stamped
      </h1>
      <p class="f-inter" style="font-size:38px; font-weight:500; letter-spacing:-0.02em; color:rgba(255,255,255,0.82); margin-top:26px;">
        AI for plant operations.
      </p>
    </div>
    <div style="border-left:1px solid rgba(255,255,255,0.14); padding-left:40px;">
      <div class="f-mono" style="font-size:11.5px; letter-spacing:0.14em; text-transform:uppercase; color:rgba(255,255,255,0.46); margin-bottom:14px;">
        FOUNDATION DIRECTION
      </div>
      <p class="f-dm" style="font-size:18px; line-height:1.58; color:rgba(255,255,255,0.78);">
        Architectural industrial authority paired with calm operational proof. Built to anchor every Stamped web page, product screen, launch film, investor deck, and print publication.
      </p>
      <div style="margin-top:24px; display:flex; gap:12px;">
        <span style="display:inline-block; width:36px; height:8px; background:#0B0E11; border:1px solid rgba(255,255,255,0.28);"></span>
        <span style="display:inline-block; width:36px; height:8px; background:#FFFFFF;"></span>
        <span style="display:inline-block; width:36px; height:8px; background:#F75440;"></span>
        <span style="display:inline-block; width:36px; height:8px; background:#334155;"></span>
      </div>
    </div>
  </div>

  <div style="display:grid; grid-template-columns:repeat(9, 1fr); gap:16px; padding-top:26px; border-top:1px solid rgba(255,255,255,0.12);">
    ${[
      ['01', 'Point of View'],
      ['02', 'Colour System'],
      ['03', 'Typography'],
      ['04', 'Photography'],
      ['05', 'Motif Restraint'],
      ['06', 'Web & Hero'],
      ['07', 'Product Bridge'],
      ['08', 'Video & Motion'],
      ['09', 'Applications'],
    ].map(([n, l]) => '<div><div class="f-mono" style="font-size:11px; color:#F75440; letter-spacing:0.1em; margin-bottom:5px;">CH. ' + n + '</div><div class="f-dm" style="font-size:13.5px; color:rgba(255,255,255,0.76); font-weight:500;">' + l + '</div></div>').join('')}
  </div>
</section>

<!-- BAND 2: CH. 01 BRAND POINT OF VIEW (740px) -->
<section class="band band-stone" style="height:740px;">
  <div class="ch-head">
    <div>
      <div class="ch-kicker">CHAPTER 01  /  BRAND POINT OF VIEW</div>
      <h2 class="ch-title">Calibrated plant physics. Calm industrial authority.</h2>
    </div>
    <div class="ch-sub">Every design choice must earn trust on a real factory floor: clear hierarchy, real physical material, and zero decorative noise.</div>
  </div>

  <div style="display:grid; grid-template-columns:1.02fr 0.98fr; gap:64px; align-items:start;">
    <div>
      <p class="f-inter" style="font-size:32px; font-weight:500; letter-spacing:-0.025em; line-height:1.24; color:#0B0E11; margin-bottom:28px;">
        Stamped finds what could run better in your plant, recommends improvements and tests them before the line changes.
      </p>

      <div style="background:#FFFFFF; border:1px solid #E5E7EB; border-radius:3px; padding:28px 32px;">
        <div class="f-mono" style="font-size:11.5px; letter-spacing:0.13em; text-transform:uppercase; color:#64748B; margin-bottom:18px;">
          AUTHORITATIVE COPY ANCHORS
        </div>
        <div style="display:grid; grid-template-columns:160px 1fr; row-gap:14px; column-gap:20px; font-size:15.5px; line-height:1.45;">
          <div class="f-mono" style="font-size:12px; color:#64748B; padding-top:2px;">PRIMARY H1</div>
          <div class="f-inter" style="font-weight:600; color:#0B0E11;">Turn plant data into action.</div>
          <div class="f-mono" style="font-size:12px; color:#64748B; padding-top:2px;">CATEGORY</div>
          <div class="f-dm" style="font-weight:500; color:#0B0E11;">AI for plant operations.</div>
          <div class="f-mono" style="font-size:12px; color:#64748B; padding-top:2px;">PROOF LINE</div>
          <div class="f-dm" style="color:#334155;">The AI proposes. Your plant's own physics decides. Your team approves each change.</div>
          <div class="f-mono" style="font-size:12px; color:#D0312D; padding-top:2px;">BANNED</div>
          <div class="f-dm" style="color:#334155;">Never say "ML" alone, "grey box", or "AI models". No client names, no pricing, no invented ROI claims, zero em dashes.</div>
        </div>
      </div>
    </div>

    <div style="border-top:1px solid rgba(11,14,17,0.14);">
      ${[
        ['Architectural Documentary', 'Real clerestory halls, machined steel, warm concrete, natural shadow pockets.', 'Generic SaaS gradients, purple glows, stock hard-hat portraits, glassmorphism.'],
        ['Calibrated Physics', '1px hairlines, tabular-nums mono telemetry, strict 7 Dec operational semantics.', 'Sci-fi neon HUDs, glowing holographic wireframes, arbitrary dashboard rainbow colours.'],
        ['Human-Approved Action', 'Spacious proof cards, explicit trial boundaries, calm mechanical motion.', 'Black-box autonomy hype, cluttered hero walls of text, bouncy spring toys.'],
      ].map(([title, isTxt, notTxt]) => `
        <div style="display:grid; grid-template-columns:240px 1fr 1fr; gap:24px; padding:26px 0; border-bottom:1px solid rgba(11,14,17,0.12);">
          <div class="f-inter" style="font-size:20px; font-weight:600; letter-spacing:-0.02em; color:#0B0E11;">${title}</div>
          <div>
            <div class="f-mono" style="font-size:11px; letter-spacing:0.12em; color:#25774F; margin-bottom:7px; font-weight:500;">STAMPED IS</div>
            <div class="f-dm" style="font-size:15px; line-height:1.48; color:#0B0E11;">${isTxt}</div>
          </div>
          <div>
            <div class="f-mono" style="font-size:11px; letter-spacing:0.12em; color:#D0312D; margin-bottom:7px; font-weight:500;">STAMPED IS NOT</div>
            <div class="f-dm" style="font-size:15px; line-height:1.48; color:#64748B;">${notTxt}</div>
          </div>
        </div>
      `).join('')}
    </div>
  </div>
</section>

<!-- BAND 3: CH. 02 COLOUR, MATERIALITY & SURFACE RATIOS (900px) -->
<section class="band band-light" style="height:900px; border-top:1px solid #E5E7EB; border-bottom:1px solid #E5E7EB;">
  <div class="ch-head" style="margin-bottom:32px;">
    <div>
      <div class="ch-kicker">CHAPTER 02  /  COLOUR, MATERIALITY &amp; RATIOS</div>
      <h2 class="ch-title">Obsidian gravity, pure white proof, signal orange conviction.</h2>
    </div>
    <div class="ch-sub">Obsidian for depth, pure white #FFFFFF as the light ground, 12% Stamped Signal Orange (pure white type only), and 5% strict 7 Dec operational semantics.</div>
  </div>

  <!-- Proportional ratio bar -->
  <div style="display:flex; height:22px; width:100%; border-radius:2px; overflow:hidden; border:1px solid #E5E7EB; margin-bottom:34px;">
    <div style="width:45%; background:#0B0E11;"></div>
    <div style="width:38%; background:#F6F6F7; border-right:1px solid #E5E7EB;"></div>
    <div style="width:12%; background:#F75440;"></div>
    <div style="width:2%; background:#1D4ED8;"></div>
    <div style="width:1.5%; background:#25774F;"></div>
    <div style="width:1.5%; background:#D0312D;"></div>
  </div>

  <div style="display:grid; grid-template-columns:1.05fr 1.05fr 1.15fr 0.95fr; gap:24px; margin-bottom:34px;">
    <!-- Obsidian -->
    <div style="background:#0B0E11; color:#FFFFFF; border-radius:3px; padding:28px; height:245px; display:flex; flex-direction:column; justify-content:space-between;">
      <div style="display:flex; justify-content:space-between; align-items:center;">
        <span class="f-mono" style="font-size:12px; letter-spacing:0.12em; color:rgba(255,255,255,0.6);">45% SURFACE</span>
        <span class="f-mono" style="font-size:13px; color:#FFFFFF;">#0B0E11</span>
      </div>
      <div>
        <div class="f-inter" style="font-size:26px; font-weight:600; letter-spacing:-0.02em;">Obsidian</div>
        <div class="f-dm" style="font-size:14px; color:rgba(255,255,255,0.68); margin-top:6px;">Web hero, architectural world-model bands, film frames, print covers.</div>
      </div>
    </div>

    <!-- Pure White -->
    <div style="background:#FFFFFF; color:#0B0E11; border:1px solid #E5E7EB; border-radius:3px; padding:28px; height:245px; display:flex; flex-direction:column; justify-content:space-between;">
      <div style="display:flex; justify-content:space-between; align-items:center;">
        <span class="f-mono" style="font-size:12px; letter-spacing:0.12em; color:#64748B;">38% SURFACE</span>
        <span class="f-mono" style="font-size:13px; color:#0B0E11;">#FFFFFF</span>
      </div>
      <div>
        <div class="f-inter" style="font-size:26px; font-weight:600; letter-spacing:-0.02em;">Pure White</div>
        <div class="f-dm" style="font-size:14px; color:#475569; margin-top:6px;">Product UI canvas, operational proof sections, executive decks, monographs.</div>
      </div>
    </div>

    <!-- Signal Orange -->
    <div style="background:#F75440; color:#FFFFFF; border-radius:3px; padding:28px; height:245px; display:flex; flex-direction:column; justify-content:space-between;">
      <div style="display:flex; justify-content:space-between; align-items:center;">
        <span class="f-mono" style="font-size:12px; letter-spacing:0.12em; color:#FFFFFF;">12% CONVICTION</span>
        <span class="f-mono" style="font-size:13px; color:#FFFFFF; font-weight:500;">#F75440</span>
      </div>
      <div>
        <div class="f-inter" style="font-size:26px; font-weight:600; letter-spacing:-0.02em; color:#FFFFFF;">Stamped Signal Orange</div>
        <div class="f-dm" style="font-size:14px; color:#FFFFFF; margin-top:6px;">Primary CTAs, Approve button, rare conviction bands. Pure white #FFFFFF only.</div>
      </div>
    </div>

    <!-- Brushed Steel + Hairline -->
    <div style="background:#334155; color:#FFFFFF; border-radius:3px; padding:28px; height:245px; display:flex; flex-direction:column; justify-content:space-between;">
      <div style="display:flex; justify-content:space-between; align-items:center;">
        <span class="f-mono" style="font-size:12px; letter-spacing:0.12em; color:rgba(255,255,255,0.68);">NEUTRAL INK</span>
        <span class="f-mono" style="font-size:13px; color:#FFFFFF;">#334155</span>
      </div>
      <div>
        <div class="f-inter" style="font-size:24px; font-weight:600; letter-spacing:-0.02em;">Brushed Steel</div>
        <div class="f-dm" style="font-size:13.5px; color:rgba(255,255,255,0.75); margin-top:6px;">Secondary ink &amp; modelled neutral. Paired with #E5E7EB 1px hairlines.</div>
      </div>
    </div>
  </div>

  <!-- Bottom Row: White-on-Orange Rule + 7 Dec Semantics -->
  <div style="display:grid; grid-template-columns:1.15fr 1.85fr; gap:28px;">
    <!-- White-on-Orange DO / DON'T -->
    <div style="background:#FFFFFF; border:1px solid #E5E7EB; border-radius:3px; padding:24px 26px;">
      <div class="f-mono" style="font-size:11.5px; letter-spacing:0.13em; text-transform:uppercase; color:#64748B; margin-bottom:14px;">
        NON-NEGOTIABLE ORANGE CONTRAST RULE
      </div>
      <div style="display:grid; grid-template-columns:1fr 1fr; gap:16px;">
        <div style="background:#F75440; border-radius:3px; padding:20px 22px; color:#FFFFFF;">
          <div class="f-mono" style="font-size:11px; letter-spacing:0.12em; color:#FFFFFF; margin-bottom:10px; font-weight:500;">DO  /  PURE WHITE ONLY</div>
          <div class="f-inter" style="font-size:24px; font-weight:600; letter-spacing:-0.025em; line-height:1.12; color:#FFFFFF;">Turn plant data into action.</div>
          <div class="f-mono" style="font-size:11px; color:#FFFFFF; margin-top:12px;">#FFFFFF ON #F75440</div>
        </div>
        <div style="background:#F75440; border-radius:3px; padding:20px 22px; position:relative; overflow:hidden;">
          <div class="f-mono" style="font-size:11px; letter-spacing:0.12em; color:#0B0E11; margin-bottom:10px; font-weight:500;">DON'T  /  BANNED</div>
          <div class="f-inter" style="font-size:24px; font-weight:600; letter-spacing:-0.025em; line-height:1.12; color:#0B0E11; opacity:0.85;">Black ink on orange.</div>
          <div class="f-mono" style="font-size:11px; color:#0B0E11; margin-top:12px;">NEVER USE DARK INK</div>
          <svg viewBox="0 0 200 120" preserveAspectRatio="none" style="position:absolute;inset:0;width:100%;height:100%;pointer-events:none;">
            <line x1="8" y1="8" x2="192" y2="112" stroke="#FFFFFF" stroke-width="3.5" />
            <line x1="192" y1="8" x2="8" y2="112" stroke="#FFFFFF" stroke-width="3.5" />
          </svg>
        </div>
      </div>
    </div>

    <!-- 7 Dec Operational Semantics -->
    <div style="background:#FFFFFF; border:1px solid #E5E7EB; border-radius:3px; padding:24px 28px; display:flex; flex-direction:column; justify-content:space-between;">
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:14px;">
        <div class="f-mono" style="font-size:11.5px; letter-spacing:0.13em; text-transform:uppercase; color:#64748B;">
          7 DEC PRODUCT UI OPERATIONAL SEMANTICS (5% MAX)
        </div>
        <div class="f-mono" style="font-size:11.5px; letter-spacing:0.1em; color:#D0312D; font-weight:500; padding:4px 10px; border:1px solid rgba(208,49,45,0.28); border-radius:2px;">
          ZERO AMBER / YELLOW
        </div>
      </div>
      <div style="display:grid; grid-template-columns:repeat(4, 1fr); gap:16px;">
        ${[
          ['#1D4ED8', 'Cobalt Constraint', 'Active line bottleneck or constraint'],
          ['#25774F', 'Verified Improved', 'Proved outcome after plant check'],
          ['#D0312D', 'Fault / Hard Stop', 'Safety refusal, alarm, or stop'],
          ['#334155', 'Modelled Slate', 'Simulated state (#F1F5F9 tint)'],
        ].map(([hex, name, desc]) => `
          <div style="border:1px solid #E5E7EB; border-radius:3px; padding:16px;">
            <div style="height:32px; background:${hex}; border-radius:2px; margin-bottom:12px;"></div>
            <div class="f-inter" style="font-size:16px; font-weight:600; color:#0B0E11;">${name}</div>
            <div class="f-mono" style="font-size:12px; color:#64748B; margin:3px 0 6px;">${hex}</div>
            <div class="f-dm" style="font-size:13px; line-height:1.38; color:#475569;">${desc}</div>
          </div>
        `).join('')}
      </div>
    </div>
  </div>
</section>

<!-- BAND 4: CH. 03 TYPOGRAPHY & DISPLAY FONT FINALIST SHOWDOWN (1040px) -->
<section class="band band-stone" style="height:1040px; padding-bottom:84px;">
  <div class="ch-head" style="margin-bottom:28px;">
    <div>
      <div class="ch-kicker">CHAPTER 03  /  TYPOGRAPHY &amp; DISPLAY FONT SHOWDOWN</div>
      <h2 class="ch-title">Muscular 500/600 display. Zero thin light-weight heroes.</h2>
    </div>
    <div class="ch-sub">Retired Light 300 on heroes. Compare Vinayak's 3 favorite trios + Product UI baseline below in their real webfonts at Medium 500 &amp; Semibold 600.</div>
  </div>

  <!-- 4-Way Display Font Finalist Showdown -->
  <div style="display:grid; grid-template-columns:1fr 1fr; gap:22px; margin-bottom:26px;">
    ${[
      {
        cls: 'f-inter', name: '01 / Quiet, Apple  /  Inter Tight (Paid: SF Pro)', badge: 'RECOMMENDED LEAD', badgeBg: '#F75440', badgeCol: '#FFFFFF',
        track: '-0.036em', note: 'Paired with IBM Plex Mono. Already proven on "PLANT PHYSICS FIRST." and the ultra-clean Semibold 600 hero. Crisp Swiss tension, zero fragility.'
      },
      {
        cls: 'f-pjs', name: '02 / Quiet, Linear  /  Plus Jakarta Sans (Paid: PP Neue Montreal)', badge: 'EDITORIAL CALM', badgeBg: '#0B0E11', badgeCol: '#FFFFFF',
        track: '-0.032em', note: 'Paired with IBM Plex Mono. Warmer Linear-grade editorial poise with generous counters and confident Medium/Semibold display rhythm.'
      },
      {
        cls: 'f-outfit', name: '03 / Geometric Industrial  /  Outfit (Paid: Aeonik)', badge: 'GEOMETRIC PRECISION', badgeBg: '#334155', badgeCol: '#FFFFFF',
        track: '-0.030em', note: 'Paired with IBM Plex Mono. Sharp geometric industrial precision with clean circular bowls and strong modern hardware authority.'
      },
      {
        cls: 'f-dm', name: '04 / Product Baseline  /  DM Sans (Unified Single-Family)', badge: 'WORKBENCH DNA', badgeBg: '#334155', badgeCol: '#FFFFFF',
        track: '-0.034em', note: 'Shared directly with the 7 Dec Industrial Workbench product UI and IBM Plex Mono. Maximum web-to-product continuity.'
      },
    ].map(f => `
      <div style="background:#FFFFFF; border:1px solid ${f.badgeBg === '#F75440' ? '#F75440' : '#E5E7EB'}; border-radius:3px; padding:24px 28px; display:flex; flex-direction:column; justify-content:space-between;">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:16px;">
          <span class="f-mono" style="font-size:13px; font-weight:500; color:#0B0E11; letter-spacing:0.06em;">${f.name}  (500 / 600)</span>
          <span class="f-mono" style="font-size:10.5px; letter-spacing:0.12em; background:${f.badgeBg}; color:${f.badgeCol}; padding:5px 10px; border-radius:2px; font-weight:500;">${f.badge}</span>
        </div>
        <div class="${f.cls}" style="font-size:46px; font-weight:600; letter-spacing:${f.track}; line-height:1.02; color:#0B0E11; margin-bottom:10px;">
          Turn plant data into action.
        </div>
        <div class="${f.cls}" style="font-size:28px; font-weight:600; letter-spacing:-0.02em; line-height:1.08; color:#334155; margin-bottom:14px;">
          PLANT PHYSICS FIRST.
        </div>
        <div class="f-dm" style="font-size:14px; line-height:1.45; color:#64748B; border-top:1px solid #E5E7EB; padding-top:12px;">
          ${f.note}
        </div>
      </div>
    `).join('')}
  </div>

  <!-- Body & Telemetry Pairing Strip -->
  <div style="display:grid; grid-template-columns:1.15fr 1fr 0.85fr; gap:22px;">
    <div style="background:#FFFFFF; border:1px solid #E5E7EB; border-radius:3px; padding:22px 26px;">
      <div class="f-mono" style="font-size:11px; letter-spacing:0.12em; color:#64748B; margin-bottom:10px;">BODY &amp; PRODUCT UI  /  DM SANS 400 &amp; 500</div>
      <div class="f-dm" style="font-size:18px; line-height:1.5; color:#0B0E11;">
        Stamped finds what could run better in your plant, recommends improvements and tests them before the line changes.
      </div>
    </div>
    <div style="background:#0B0E11; color:#FFFFFF; border-radius:3px; padding:22px 26px;">
      <div class="f-mono" style="font-size:11px; letter-spacing:0.12em; color:#F75440; margin-bottom:10px;">TELEMETRY &amp; INDICES  /  IBM PLEX MONO</div>
      <div class="f-mono" style="font-size:18px; line-height:1.55; color:#FFFFFF;">
        QT-1 OIL TEMP   70.0 C -> 67.0 C<br/>
        CYCLE FP-1      38.3 s  [TABULAR-NUMS]
      </div>
    </div>
    <div style="background:#FFFFFF; border:1px solid #E5E7EB; border-radius:3px; padding:22px 26px;">
      <div class="f-mono" style="font-size:11px; letter-spacing:0.12em; color:#64748B; margin-bottom:10px;">OPTICAL SCALE RULES</div>
      <div class="f-mono" style="font-size:13px; line-height:1.65; color:#334155;">
        HERO 600:   -0.036em / 1.00 LH<br/>
        HEAD 500:   -0.025em / 1.10 LH<br/>
        BODY 400:   -0.010em / 1.50 LH<br/>
        LABEL MONO: +0.120em / UPPER
      </div>
    </div>
  </div>

  <div class="vol-foot">
    <span>STAMPED BRAND BOOK  /  VOLUME 01 OF 04</span>
    <span>FOUNDATION, COLOUR &amp; TYPOGRAPHY</span>
    <span>STAMPED.WORK</span>
  </div>
</section>
`;

// ============================================================================
// VOLUME 02: PHOTOGRAPHY, GRAPHIC MOTIFS & RESTRAINT (2400 x 3600)
// ============================================================================
const vol2Body = `
<!-- BAND 1: CH. 04 PHOTOGRAPHY & PHYSICAL ART DIRECTION (1620px) -->
<section class="band band-dark" style="height:1620px;">
  <div class="ch-head" style="margin-bottom:34px;">
    <div>
      <div class="ch-kicker">CHAPTER 04  /  PHOTOGRAPHY &amp; PHYSICAL ART DIRECTION</div>
      <h2 class="ch-title">Architectural documentary realism. Real steel, natural shadow.</h2>
    </div>
    <div class="ch-sub">Shot like architectural monographs: wide industrial horizons, honest daylight concrete, precision milled metal, and deep shadow pockets built for clean typography.</div>
  </div>

  <!-- Hero Lead Plate -->
  <div style="position:relative; width:100%; height:640px; border:1px solid rgba(255,255,255,0.14); overflow:hidden; margin-bottom:26px;">
    <img src="${ASSETS.hero}" style="width:100%; height:100%; object-fit:cover; object-position:center;" />
    <div style="position:absolute; bottom:24px; left:28px; background:rgba(11,14,17,0.78); border:1px solid rgba(255,255,255,0.16); padding:10px 16px;">
      <span class="f-mono" style="font-size:11.5px; letter-spacing:0.12em; color:#FFFFFF;">PLATE 01  /  DUSK CLERESTORY PLANT HALL  (NATURAL LEFT SHADOW POCKET FOR HERO TYPE)</span>
    </div>
  </div>

  <!-- Two Secondary Plates -->
  <div style="display:grid; grid-template-columns:1fr 1fr; gap:26px; margin-bottom:34px;">
    <div style="position:relative; height:470px; border:1px solid rgba(255,255,255,0.14); overflow:hidden;">
      <img src="${ASSETS.steel}" style="width:100%; height:100%; object-fit:cover;" />
      <div style="position:absolute; bottom:20px; left:22px; background:rgba(11,14,17,0.82); border:1px solid rgba(255,255,255,0.16); padding:8px 14px;">
        <span class="f-mono" style="font-size:11px; letter-spacing:0.12em; color:#FFFFFF;">PLATE 02  /  PRECISION MACHINED STEEL MACRO</span>
      </div>
    </div>
    <div style="position:relative; height:470px; border:1px solid rgba(255,255,255,0.14); overflow:hidden;">
      <img src="${ASSETS.floor}" style="width:100%; height:100%; object-fit:cover;" />
      <div style="position:absolute; bottom:20px; left:22px; background:rgba(11,14,17,0.82); border:1px solid rgba(255,255,255,0.16); padding:8px 14px;">
        <span class="f-mono" style="font-size:11px; letter-spacing:0.12em; color:#FFFFFF;">PLATE 03  /  DAYLIGHT CONCRETE &amp; PRESS FLOOR</span>
      </div>
    </div>
  </div>

  <!-- 4 Art Direction Rules -->
  <div style="display:grid; grid-template-columns:repeat(4, 1fr); gap:24px; padding-top:24px; border-top:1px solid rgba(255,255,255,0.14);">
    ${[
      ['01 / SHADOW POCKETS', 'Compose wide architectural shots with calm negative space so headlines breathe without heavy overlay boxes.'],
      ['02 / COOL-NEUTRAL GRADE', 'Steel grey, warm stone concrete, and crisp natural light. Never warm Instagram filters or cyan/orange movie grading.'],
      ['03 / ZERO STOCK HARD HATS', 'Never show smiling actors pointing at tablets or generic robot arms. Show real industrial scale and tooling.'],
      ['04 / ZERO NEON OVERLAYS', 'Never draw glowing blue circuit lines, holographic grids, or sci-fi HUD reticles over photography.'],
    ].map(([k, v]) => `
      <div>
        <div class="f-mono" style="font-size:11.5px; letter-spacing:0.12em; color:#F75440; margin-bottom:8px;">${k}</div>
        <div class="f-dm" style="font-size:14.5px; line-height:1.48; color:rgba(255,255,255,0.78);">${v}</div>
      </div>
    `).join('')}
  </div>
</section>

<!-- BAND 2: CH. 05 GRAPHIC MOTIFS & STRICT RESTRAINT (1980px) -->
<section class="band band-stone" style="height:1980px; padding-bottom:84px;">
  <div class="ch-head" style="margin-bottom:32px;">
    <div>
      <div class="ch-kicker">CHAPTER 05  /  GRAPHIC MOTIFS &amp; STRICT RESTRAINT</div>
      <h2 class="ch-title">Restraint is what makes a motif iconic.</h2>
    </div>
    <div class="ch-sub">Never paste concentric arcs or the isometric digital twin onto every screen. Each motif has a narrow, deliberate job and explicit forbidden zones.</div>
  </div>

  <!-- PART A: SWISS CADENCE ARCS -->
  <div style="margin-bottom:44px;">
    <div style="display:flex; justify-content:space-between; align-items:baseline; margin-bottom:18px;">
      <div class="f-inter" style="font-size:28px; font-weight:600; letter-spacing:-0.02em; color:#0B0E11;">
        Part A. Swiss Cadence Arcs (Muller-Brockmann 1955 Beethoven Lineage)
      </div>
      <div class="f-mono" style="font-size:12px; letter-spacing:0.1em; color:#64748B;">
        USE SPARINGLY: POSTERS, KEYNOTE COVERS, FILM IDENTS ONLY
      </div>
    </div>

    <div style="display:grid; grid-template-columns:1fr 1fr; gap:32px;">
      <!-- DO: Deliberate Exhibition Poster -->
      <div style="background:#FFFFFF; border:1px solid #E5E7EB; border-radius:3px; padding:26px;">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:18px;">
          <span class="f-mono" style="font-size:12px; letter-spacing:0.12em; color:#25774F; font-weight:500;">DO  /  DELIBERATE SINGLE-FOCUS EDITION</span>
          <span class="f-mono" style="font-size:11px; color:#64748B;">POSTER / FILM BUMPER</span>
        </div>
        <div style="display:grid; grid-template-columns:360px 1fr; gap:26px; align-items:center;">
          <!-- Mini Orange Exhibition Poster with zero overlap -->
          <div style="width:360px; height:440px; background:#F75440; position:relative; overflow:hidden; padding:26px; display:flex; flex-direction:column; justify-content:space-between;">
            ${buildBeethovenArcs({ w: 360, h: 470, cx: 340, cy: 85, scale: 0.68, color: '#FFFFFF', opacity: 0.96 })}
            <div style="position:relative; z-index:2; display:flex; align-items:center; gap:8px;">
              ${logoSvg(18, '#FFFFFF')}
              <span class="f-mono" style="font-size:10px; letter-spacing:0.14em; color:#FFFFFF;">STAMPED</span>
            </div>
            <div style="position:relative; z-index:2; max-width:250px;">
              <div class="f-inter" style="font-size:36px; font-weight:600; letter-spacing:-0.03em; line-height:1.0; color:#FFFFFF;">
                PLANT<br/>PHYSICS<br/>FIRST.
              </div>
              <div class="f-mono" style="font-size:10px; letter-spacing:0.12em; color:#FFFFFF; margin-top:14px;">
                AI FOR PLANT OPERATIONS
              </div>
            </div>
          </div>

          <div style="display:flex; flex-direction:column; gap:18px;">
            <div>
              <div class="f-mono" style="font-size:11px; letter-spacing:0.12em; color:#25774F; margin-bottom:6px;">WHERE IT BELONGS</div>
              <ul class="f-dm" style="font-size:15.5px; line-height:1.6; color:#0B0E11; padding-left:18px;">
                <li>One dedicated exhibition or summit poster</li>
                <li>A rare keynote opening cover slide</li>
                <li>The 1.3s 24fps film ident / chapter bumper (see Ch. 08)</li>
              </ul>
            </div>
            <div style="border-top:1px solid #E5E7EB; padding-top:16px;">
              <div class="f-mono" style="font-size:11px; letter-spacing:0.12em; color:#64748B; margin-bottom:6px;">COMPOSITION DISCIPLINE</div>
              <p class="f-dm" style="font-size:14.5px; line-height:1.52; color:#475569;">
                Pure white #FFFFFF arcs on #F75440 orange, anchored cleanly in the upper-right bleed so typography in the bottom-left sits in uninterrupted space with zero collision.
              </p>
            </div>
          </div>
        </div>
      </div>

      <!-- DON'T: Arcs pasted behind web hero / UI -->
      <div style="background:#FFFFFF; border:1px solid rgba(208,49,45,0.35); border-radius:3px; padding:26px;">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:18px;">
          <span class="f-mono" style="font-size:12px; letter-spacing:0.12em; color:#D0312D; font-weight:500;">DON'T  /  OVERUSED AS DEFAULT DECORATION</span>
          <span class="f-mono" style="font-size:11px; color:#D0312D;">FORBIDDEN</span>
        </div>
        <div style="display:grid; grid-template-columns:360px 1fr; gap:26px; align-items:center;">
          <!-- Bad Example: Cluttered Hero + UI card with arcs pasted behind -->
          <div style="width:360px; height:440px; background:#0B0E11; position:relative; overflow:hidden; padding:24px; display:flex; flex-direction:column; justify-content:space-between;">
            ${buildBeethovenArcs({ w: 360, h: 470, cx: 180, cy: 235, scale: 0.72, color: '#F75440', opacity: 0.42 })}
            <div style="position:relative; z-index:2; background:rgba(255,255,255,0.08); border:1px solid rgba(255,255,255,0.2); padding:16px;">
              <div class="f-inter" style="font-size:24px; font-weight:600; color:#FFFFFF; line-height:1.1;">Turn plant data into action.</div>
              <div class="f-dm" style="font-size:12px; color:rgba(255,255,255,0.75); margin-top:8px;">Cluttered text sitting directly over loud decorative arcs.</div>
            </div>
            <div style="position:relative; z-index:2; background:#FFFFFF; border:1px solid #E5E7EB; padding:14px; opacity:0.94;">
              <div class="f-mono" style="font-size:10px; color:#D0312D;">UI CARD + ARCS = VISUAL NOISE</div>
              <div class="f-dm" style="font-size:12px; color:#334155; margin-top:4px;">Never paste brand motifs behind operational proof or product screens.</div>
            </div>
            <!-- Red diagonal ban line -->
            <svg viewBox="0 0 360 470" style="position:absolute;inset:0;width:100%;height:100%;z-index:5;pointer-events:none;">
              <line x1="0" y1="0" x2="360" y2="470" stroke="#D0312D" stroke-width="5" opacity="0.85" />
            </svg>
          </div>

          <div style="display:flex; flex-direction:column; gap:18px;">
            <div>
              <div class="f-mono" style="font-size:11px; letter-spacing:0.12em; color:#D0312D; margin-bottom:6px;">WHERE IT IS FORBIDDEN</div>
              <ul class="f-dm" style="font-size:15.5px; line-height:1.6; color:#0B0E11; padding-left:18px;">
                <li>Never on the stamped.work website hero</li>
                <li>Never behind Product UI cards or proof panels</li>
                <li>Never repeated across deck slides, brochures, or social cards</li>
              </ul>
            </div>
            <div style="border-top:1px solid #E5E7EB; padding-top:16px;">
              <div class="f-mono" style="font-size:11px; letter-spacing:0.12em; color:#64748B; margin-bottom:6px;">WHY THIS MATTERS</div>
              <p class="f-dm" style="font-size:14.5px; line-height:1.52; color:#475569;">
                Pasting a liked graphic onto every layout turns a studio-grade brand into a cheap template. Let photography, negative space, and typography carry 90% of the work.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>

  <!-- PART B: REWORKED VISUAL DECISION + ISOMETRIC DIGITAL TWIN RULES -->
  <div>
    <div style="display:flex; justify-content:space-between; align-items:baseline; margin-bottom:22px;">
      <div class="f-inter" style="font-size:28px; font-weight:600; letter-spacing:-0.02em; color:#0B0E11;">Part B. Choose the visual by what the page has to explain</div>
      <div class="f-mono" style="font-size:12px; letter-spacing:0.1em; color:#64748B;">PHOTOGRAPHY, MACRO CROP, ISOMETRIC TWIN, CADENCE ARCS</div>
    </div>
    <div style="display:grid; grid-template-columns:repeat(4, 1fr); gap:28px; margin-bottom:34px;">
      <div style="display:flex; flex-direction:column;">
      <div style="height:220px; position:relative; overflow:hidden; border:1px solid #E5E7EB;"><div style="position:absolute; inset:0; background:#14181D;"></div>
      <div style="position:absolute; left:14px; top:14px; width:14px; height:14px; border-left:1px solid #7C8694; border-top:1px solid #7C8694;"></div>
      <div style="position:absolute; right:14px; top:14px; width:14px; height:14px; border-right:1px solid #7C8694; border-top:1px solid #7C8694;"></div>
      <div style="position:absolute; left:14px; bottom:14px; width:14px; height:14px; border-left:1px solid #7C8694; border-bottom:1px solid #7C8694;"></div>
      <div style="position:absolute; right:14px; bottom:14px; width:14px; height:14px; border-right:1px solid #7C8694; border-bottom:1px solid #7C8694;"></div>
      <img src="../brand-moodboard/art-direction/hero-plant-hall.png" style="position:absolute; inset:0; width:100%; height:100%; object-fit:cover; display:block;" alt=""></div>
      <div class="f-mono" style="font-size:13px; letter-spacing:0.14em; color:#F75440; margin-top:16px;">01  /  VISUAL</div>
      <div class="f-inter" style="font-size:28px; font-weight:600; letter-spacing:-0.02em; margin-top:8px;">Full-bleed photography</div>
      <div style="border-top:1px solid #E5E7EB; margin-top:14px; padding-top:14px;">
        <div class="f-mono" style="font-size:12px; letter-spacing:0.12em; color:#25774F;">USE WHEN</div>
        <div class="f-dm" style="font-size:16px; line-height:1.5; color:#334155; margin-top:6px;">The page needs real place and scale: website hero, film frame, poster.</div>
      </div>
      <div style="margin-top:12px;">
        <div class="f-mono" style="font-size:12px; letter-spacing:0.12em; color:#D0312D;">AVOID</div>
        <div class="f-dm" style="font-size:16px; line-height:1.5; color:#334155; margin-top:6px;">Stock hard hats, staged actors, neon overlays, heavy dark text boxes.</div>
      </div>
    </div><div style="display:flex; flex-direction:column;">
      <div style="height:220px; position:relative; overflow:hidden; border:1px solid #E5E7EB;"><div style="position:absolute; inset:0; background:#14181D;"></div>
      <div style="position:absolute; left:14px; top:14px; width:14px; height:14px; border-left:1px solid #7C8694; border-top:1px solid #7C8694;"></div>
      <div style="position:absolute; right:14px; top:14px; width:14px; height:14px; border-right:1px solid #7C8694; border-top:1px solid #7C8694;"></div>
      <div style="position:absolute; left:14px; bottom:14px; width:14px; height:14px; border-left:1px solid #7C8694; border-bottom:1px solid #7C8694;"></div>
      <div style="position:absolute; right:14px; bottom:14px; width:14px; height:14px; border-right:1px solid #7C8694; border-bottom:1px solid #7C8694;"></div>
      <img src="../brand-moodboard/art-direction/macro-machined-steel.png" style="position:absolute; inset:0; width:100%; height:100%; object-fit:cover; display:block;" alt=""></div>
      <div class="f-mono" style="font-size:13px; letter-spacing:0.14em; color:#F75440; margin-top:16px;">02  /  VISUAL</div>
      <div class="f-inter" style="font-size:28px; font-weight:600; letter-spacing:-0.02em; margin-top:8px;">Hardware macro crop</div>
      <div style="border-top:1px solid #E5E7EB; margin-top:14px; padding-top:14px;">
        <div class="f-mono" style="font-size:12px; letter-spacing:0.12em; color:#25774F;">USE WHEN</div>
        <div class="f-dm" style="font-size:16px; line-height:1.5; color:#334155; margin-top:6px;">One physical object carries the point: monograph cover, detail spread, social card.</div>
      </div>
      <div style="margin-top:12px;">
        <div class="f-mono" style="font-size:12px; letter-spacing:0.12em; color:#D0312D;">AVOID</div>
        <div class="f-dm" style="font-size:16px; line-height:1.5; color:#334155; margin-top:6px;">Busy backgrounds. Keep the crop isolated on white or obsidian.</div>
      </div>
    </div><div style="display:flex; flex-direction:column;">
      <div style="height:220px; position:relative; overflow:hidden; border:1px solid #E5E7EB;"><div style="position:absolute; inset:0; background:#FFFFFF;"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 520 250" width="100%" height="100%"><g id="Isometric-Line-Diagram">
<path id="Floor-Slab" d="M 274.9 57.8 L 595.15 242.7 L 520.67 285.7 L 200.42 100.8 Z" fill="#FBFBFB" stroke="#D1D5DB" stroke-width="1"/>
<g id="Dashed-Process-Zones">
<path id="Zone-1" d="M 273.41 67.26 L 370.23 123.16 L 313.62 155.84 L 216.8 99.94 Z" fill="none" stroke="#C4C8CC" stroke-width="1" stroke-dasharray="4 4"/>
<path id="Zone-2" d="M 385.12 131.76 L 481.94 187.66 L 425.34 220.34 L 328.52 164.44 Z" fill="none" stroke="#C4C8CC" stroke-width="1" stroke-dasharray="4 4"/>
<path id="Zone-3" d="M 496.84 196.26 L 578.77 243.56 L 522.16 276.24 L 440.24 228.94 Z" fill="none" stroke="#C4C8CC" stroke-width="1" stroke-dasharray="4 4"/>
</g>
<g id="Machine-1">
<path id="Face-Front" d="M 239.15 42.32 L 271.92 61.24 L 271.92 112.84 L 239.15 93.92 Z" fill="#D5D7D8" stroke="#B9BCBE" stroke-width="0.8"/>
<path id="Face-Side" d="M 298.73 45.76 L 271.92 61.24 L 271.92 112.84 L 298.73 97.36 Z" fill="#C3C5C6" stroke="#B9BCBE" stroke-width="0.8"/>
<path id="Face-Top" d="M 265.96 26.84 L 298.73 45.76 L 271.92 61.24 L 239.15 42.32 Z" fill="#ECEDEE" stroke="#B9BCBE" stroke-width="0.8"/>
</g>
<g id="Machine-2">
<path id="Face-Front" d="M 285.32 86.18 L 312.13 101.66 L 312.13 136.06 L 285.32 120.58 Z" fill="#D5D7D8" stroke="#B9BCBE" stroke-width="0.8"/>
<path id="Face-Side" d="M 338.95 86.18 L 312.13 101.66 L 312.13 136.06 L 338.95 120.58 Z" fill="#C3C5C6" stroke="#B9BCBE" stroke-width="0.8"/>
<path id="Face-Top" d="M 312.13 70.7 L 338.95 86.18 L 312.13 101.66 L 285.32 86.18 Z" fill="#ECEDEE" stroke="#B9BCBE" stroke-width="0.8"/>
</g>
<g id="Machine-3">
<path id="Face-Front" d="M 325.54 78.44 L 355.33 95.64 L 355.33 161 L 325.54 143.8 Z" fill="#D5D7D8" stroke="#B9BCBE" stroke-width="0.8"/>
<path id="Face-Side" d="M 382.14 80.16 L 355.33 95.64 L 355.33 161 L 382.14 145.52 Z" fill="#C3C5C6" stroke="#B9BCBE" stroke-width="0.8"/>
<path id="Face-Top" d="M 352.35 62.96 L 382.14 80.16 L 355.33 95.64 L 325.54 78.44 Z" fill="#ECEDEE" stroke="#B9BCBE" stroke-width="0.8"/>
</g>
<g id="Machine-4">
<path id="Face-Front" d="M 370.23 126.6 L 403 145.52 L 403 188.52 L 370.23 169.6 Z" fill="#D5D7D8" stroke="#B9BCBE" stroke-width="0.8"/>
<path id="Face-Side" d="M 429.81 130.04 L 403 145.52 L 403 188.52 L 429.81 173.04 Z" fill="#C3C5C6" stroke="#B9BCBE" stroke-width="0.8"/>
<path id="Face-Top" d="M 397.04 111.12 L 429.81 130.04 L 403 145.52 L 370.23 126.6 Z" fill="#ECEDEE" stroke="#B9BCBE" stroke-width="0.8"/>
</g>
<g id="Machine-5">
<path id="Face-Front" d="M 416.4 141.22 L 443.22 156.7 L 443.22 211.74 L 416.4 196.26 Z" fill="#D5D7D8" stroke="#B9BCBE" stroke-width="0.8"/>
<path id="Face-Side" d="M 470.03 141.22 L 443.22 156.7 L 443.22 211.74 L 470.03 196.26 Z" fill="#C3C5C6" stroke="#B9BCBE" stroke-width="0.8"/>
<path id="Face-Top" d="M 443.22 125.74 L 470.03 141.22 L 443.22 156.7 L 416.4 141.22 Z" fill="#ECEDEE" stroke="#B9BCBE" stroke-width="0.8"/>
</g>
<g id="Machine-6">
<path id="Face-Front" d="M 459.6 181.64 L 490.88 199.7 L 490.88 239.26 L 459.6 221.2 Z" fill="#D5D7D8" stroke="#B9BCBE" stroke-width="0.8"/>
<path id="Face-Side" d="M 517.69 184.22 L 490.88 199.7 L 490.88 239.26 L 517.69 223.78 Z" fill="#C3C5C6" stroke="#B9BCBE" stroke-width="0.8"/>
<path id="Face-Top" d="M 486.41 166.16 L 517.69 184.22 L 490.88 199.7 L 459.6 181.64 Z" fill="#ECEDEE" stroke="#B9BCBE" stroke-width="0.8"/>
</g>
<g id="Machine-7">
<path id="Face-Front" d="M 502.8 197.98 L 532.59 215.18 L 532.59 263.34 L 502.8 246.14 Z" fill="#D5D7D8" stroke="#B9BCBE" stroke-width="0.8"/>
<path id="Face-Side" d="M 559.4 199.7 L 532.59 215.18 L 532.59 263.34 L 559.4 247.86 Z" fill="#C3C5C6" stroke="#B9BCBE" stroke-width="0.8"/>
<path id="Face-Top" d="M 529.61 182.5 L 559.4 199.7 L 532.59 215.18 L 502.8 197.98 Z" fill="#ECEDEE" stroke="#B9BCBE" stroke-width="0.8"/>
</g>
<g id="Flow-Arrows">
<line id="Flow-1" x1="262.98" y1="121.44" x2="270.43" y2="125.74" stroke="#25774F" stroke-width="1.4"/>
<path id="Flow-Head-1" d="M 270.43 125.74 L 264.43 123.74 L 266.43 129.74 Z" fill="#25774F"/>
<line id="Flow-2" x1="303.2" y1="144.66" x2="310.65" y2="148.96" stroke="#25774F" stroke-width="1.4"/>
<path id="Flow-Head-2" d="M 310.65 148.96 L 304.65 146.96 L 306.65 152.96 Z" fill="#25774F"/>
<line id="Flow-3" x1="346.39" y1="169.6" x2="355.33" y2="174.76" stroke="#25774F" stroke-width="1.4"/>
<path id="Flow-Head-3" d="M 355.33 174.76 L 349.33 172.76 L 351.33 178.76 Z" fill="#25774F"/>
<line id="Flow-4" x1="394.06" y1="197.12" x2="401.51" y2="201.42" stroke="#25774F" stroke-width="1.4"/>
<path id="Flow-Head-4" d="M 401.51 201.42 L 395.51 199.42 L 397.51 205.42 Z" fill="#25774F"/>
<line id="Flow-5" x1="434.28" y1="220.34" x2="444.71" y2="226.36" stroke="#25774F" stroke-width="1.4"/>
<path id="Flow-Head-5" d="M 444.71 226.36 L 438.71 224.36 L 440.71 230.36 Z" fill="#25774F"/>
<line id="Flow-6" x1="481.94" y1="247.86" x2="487.9" y2="251.3" stroke="#25774F" stroke-width="1.4"/>
<path id="Flow-Head-6" d="M 487.9 251.3 L 481.9 249.3 L 483.9 255.3 Z" fill="#25774F"/>
</g>
<g id="Constraint-Marker">
<circle id="Constraint-Dot" cx="353.84" cy="57.3" r="5" fill="#1D4ED8"/>
<line id="Constraint-Leader" x1="353.84" y1="62.3" x2="353.84" y2="77.3" stroke="#1D4ED8" stroke-width="1"/>
</g>
</g></svg></div></div>
      <div class="f-mono" style="font-size:13px; letter-spacing:0.14em; color:#F75440; margin-top:16px;">03  /  VISUAL</div>
      <div class="f-inter" style="font-size:28px; font-weight:600; letter-spacing:-0.02em; margin-top:8px;">Isometric digital twin</div>
      <div style="border-top:1px solid #E5E7EB; margin-top:14px; padding-top:14px;">
        <div class="f-mono" style="font-size:12px; letter-spacing:0.12em; color:#25774F;">USE WHEN</div>
        <div class="f-dm" style="font-size:16px; line-height:1.5; color:#334155; margin-top:6px;">The whole plant line is the point: Plant Twin workspace, technical walkthroughs.</div>
      </div>
      <div style="margin-top:12px;">
        <div class="f-mono" style="font-size:12px; letter-spacing:0.12em; color:#D0312D;">AVOID</div>
        <div class="f-dm" style="font-size:16px; line-height:1.5; color:#334155; margin-top:6px;">Hero wallpaper, posters, social filler, decoration behind copy.</div>
      </div>
    </div><div style="display:flex; flex-direction:column;">
      <div style="height:220px; position:relative; overflow:hidden; border:1px solid #E5E7EB;"><div style="position:absolute; inset:0; background:#F75440;"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 520 250" width="100%" height="100%"><g id="Swiss-Cadence-Arcs">
<g id="Arc-Ring-1">
<path id="Segment-1" d="M 391.6 105 A 27.6 27.6 0 0 1 373.44 130.94" fill="none" stroke="#FFFFFF" stroke-width="2.76"/>
<path id="Segment-2" d="M 361.59 132.49 A 27.6 27.6 0 0 1 340.1 118.8" fill="none" stroke="#FFFFFF" stroke-width="2.76"/>
<path id="Segment-3" d="M 336.82 109.79 A 27.6 27.6 0 0 1 354.56 79.06" fill="none" stroke="#FFFFFF" stroke-width="2.76"/>
<path id="Segment-4" d="M 366.41 77.51 A 27.6 27.6 0 0 1 389.94 95.56" fill="none" stroke="#FFFFFF" stroke-width="2.76"/>
</g>
<g id="Arc-Ring-2">
<path id="Segment-1" d="M 402.05 111.71 A 38.64 38.64 0 0 1 344.68 138.46" fill="none" stroke="#FFFFFF" stroke-width="5.06"/>
<path id="Segment-2" d="M 330.54 124.32 A 38.64 38.64 0 0 1 330.54 85.68" fill="none" stroke="#FFFFFF" stroke-width="5.06"/>
<path id="Segment-3" d="M 344.68 71.54 A 38.64 38.64 0 0 1 397.46 85.68" fill="none" stroke="#FFFFFF" stroke-width="5.06"/>
</g>
<g id="Arc-Ring-3">
<path id="Segment-1" d="M 415.52 105 A 51.52 51.52 0 0 1 403.47 138.12" fill="none" stroke="#FFFFFF" stroke-width="3.68"/>
<path id="Segment-2" d="M 389.76 149.62 A 51.52 51.52 0 0 1 313.26 113.95" fill="none" stroke="#FFFFFF" stroke-width="3.68"/>
<path id="Segment-3" d="M 315.59 87.38 A 51.52 51.52 0 0 1 355.05 54.26" fill="none" stroke="#FFFFFF" stroke-width="3.68"/>
<path id="Segment-4" d="M 377.33 55.24 A 51.52 51.52 0 0 1 414.74 96.05" fill="none" stroke="#FFFFFF" stroke-width="3.68"/>
</g>
<g id="Arc-Ring-4">
<path id="Segment-1" d="M 424.52 127.03 A 64.4 64.4 0 0 1 308.23 137.2" fill="none" stroke="#FFFFFF" stroke-width="7.36"/>
<path id="Segment-2" d="M 299.85 110.61 A 64.4 64.4 0 0 1 331.8 49.23" fill="none" stroke="#FFFFFF" stroke-width="7.36"/>
<path id="Segment-3" d="M 358.39 40.85 A 64.4 64.4 0 0 1 428.15 99.39" fill="none" stroke="#FFFFFF" stroke-width="7.36"/>
</g>
<g id="Arc-Ring-5">
<path id="Segment-1" d="M 443.12 105 A 79.12 79.12 0 0 1 364 184.12" fill="none" stroke="#FFFFFF" stroke-width="4.6"/>
<path id="Segment-2" d="M 336.94 179.35 A 79.12 79.12 0 0 1 289.65 77.94" fill="none" stroke="#FFFFFF" stroke-width="4.6"/>
<path id="Segment-3" d="M 308.05 49.05 A 79.12 79.12 0 0 1 403.56 36.48" fill="none" stroke="#FFFFFF" stroke-width="4.6"/>
</g>
<g id="Arc-Ring-6">
<path id="Segment-1" d="M 452.87 128.81 A 92 92 0 0 1 304.86 175.48" fill="none" stroke="#FFFFFF" stroke-width="8.74"/>
<path id="Segment-2" d="M 277.55 136.47 A 92 92 0 0 1 332.53 18.55" fill="none" stroke="#FFFFFF" stroke-width="8.74"/>
<path id="Segment-3" d="M 372.02 13.35 A 92 92 0 0 1 452.87 81.19" fill="none" stroke="#FFFFFF" stroke-width="8.74"/>
</g>
</g></svg></div></div>
      <div class="f-mono" style="font-size:13px; letter-spacing:0.14em; color:#F75440; margin-top:16px;">04  /  VISUAL</div>
      <div class="f-inter" style="font-size:28px; font-weight:600; letter-spacing:-0.02em; margin-top:8px;">Swiss cadence arcs</div>
      <div style="border-top:1px solid #E5E7EB; margin-top:14px; padding-top:14px;">
        <div class="f-mono" style="font-size:12px; letter-spacing:0.12em; color:#25774F;">USE WHEN</div>
        <div class="f-dm" style="font-size:16px; line-height:1.5; color:#334155; margin-top:6px;">A rare brand moment: one exhibition poster, keynote cover, film ident.</div>
      </div>
      <div style="margin-top:12px;">
        <div class="f-mono" style="font-size:12px; letter-spacing:0.12em; color:#D0312D;">AVOID</div>
        <div class="f-dm" style="font-size:16px; line-height:1.5; color:#334155; margin-top:6px;">Website hero, product UI, proof cards, repeated deck slides.</div>
      </div>
    </div>
    </div>

    <div style="border-top:1px solid #0B0E11; padding-top:22px; display:flex; justify-content:space-between; align-items:baseline; margin-bottom:18px;">
      <div class="f-inter" style="font-size:28px; font-weight:600; letter-spacing:-0.02em; color:#0B0E11;">Where the isometric digital twin belongs</div>
      <div class="f-mono" style="font-size:12px; letter-spacing:0.1em; color:#64748B;">ONLY WHEN WHOLE-LINE TOPOLOGY IS THE POINT</div>
    </div>
    <div style="display:grid; grid-template-columns:repeat(3, 1fr); gap:28px;">
      <div style="background:#FFFFFF; border:1px solid #E5E7EB; border-radius:3px; overflow:hidden; display:flex; flex-direction:column;">
      <div style="display:flex; justify-content:space-between; align-items:center; padding:16px 24px; background:#F6F6F7; border-bottom:1px solid #E5E7EB;">
        <div style="display:flex; align-items:center; gap:10px;"><span style="display:inline-block; width:10px; height:10px; border-radius:50%; background:#25774F; box-shadow:0 0 0 3px #FFFFFF, 0 0 0 4px #E5E7EB;"></span><span class="f-mono" style="font-size:13px; letter-spacing:0.12em; color:#0B0E11; font-weight:500;">USE  /  PLANT TWIN WORKSPACE</span></div>
        <span class="f-mono" style="font-size:12px; letter-spacing:0.1em; color:#64748B;">PRODUCT UI</span>
      </div>
      <div style="padding:24px; display:flex; flex-direction:column; flex:1;"><div style="height:250px; border:1px solid #E5E7EB; display:flex; overflow:hidden; background:#FFFFFF;">
        <div style="width:120px; background:#F8F9FA; border-right:1px solid #E5E7EB; padding:16px 12px; display:flex; flex-direction:column; gap:12px;">
          <div class="f-dm" style="font-size:13px; color:#64748B;">Overview</div>
          <div class="f-dm" style="font-size:13px; color:#64748B;">Live Actions</div>
          <div class="f-dm" style="font-size:13px; font-weight:600; color:#0B0E11;">Plant Twin</div>
          <div class="f-dm" style="font-size:13px; color:#64748B;">Changes</div>
        </div>
        <div style="flex:1; display:flex; flex-direction:column;">
          <div class="f-dm" style="font-size:13px; font-weight:500; padding:10px 14px; border-bottom:1px solid #E5E7EB;">Plant Twin  /  Line A</div>
          <div style="flex:1;"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 560 250" width="100%" height="250"><g id="Isometric-Line-Diagram">
<path id="Floor-Slab" d="M 295.93 56.6 L 638.53 254.4 L 558.86 300.4 L 216.26 102.6 Z" fill="#FBFBFB" stroke="#D1D5DB" stroke-width="1"/>
<g id="Dashed-Process-Zones">
<path id="Zone-1" d="M 294.34 66.72 L 397.92 126.52 L 337.37 161.48 L 233.79 101.68 Z" fill="none" stroke="#C4C8CC" stroke-width="1" stroke-dasharray="4 4"/>
<path id="Zone-2" d="M 413.85 135.72 L 517.43 195.52 L 456.88 230.48 L 353.3 170.68 Z" fill="none" stroke="#C4C8CC" stroke-width="1" stroke-dasharray="4 4"/>
<path id="Zone-3" d="M 533.36 204.72 L 621.01 255.32 L 560.45 290.28 L 472.81 239.68 Z" fill="none" stroke="#C4C8CC" stroke-width="1" stroke-dasharray="4 4"/>
</g>
<g id="Machine-1">
<path id="Face-Front" d="M 257.69 40.04 L 292.75 60.28 L 292.75 115.48 L 257.69 95.24 Z" fill="#D5D7D8" stroke="#B9BCBE" stroke-width="0.8"/>
<path id="Face-Side" d="M 321.43 43.72 L 292.75 60.28 L 292.75 115.48 L 321.43 98.92 Z" fill="#C3C5C6" stroke="#B9BCBE" stroke-width="0.8"/>
<path id="Face-Top" d="M 286.37 23.48 L 321.43 43.72 L 292.75 60.28 L 257.69 40.04 Z" fill="#ECEDEE" stroke="#B9BCBE" stroke-width="0.8"/>
</g>
<g id="Machine-2">
<path id="Face-Front" d="M 307.09 86.96 L 335.77 103.52 L 335.77 140.32 L 307.09 123.76 Z" fill="#D5D7D8" stroke="#B9BCBE" stroke-width="0.8"/>
<path id="Face-Side" d="M 364.45 86.96 L 335.77 103.52 L 335.77 140.32 L 364.45 123.76 Z" fill="#C3C5C6" stroke="#B9BCBE" stroke-width="0.8"/>
<path id="Face-Top" d="M 335.77 70.4 L 364.45 86.96 L 335.77 103.52 L 307.09 86.96 Z" fill="#ECEDEE" stroke="#B9BCBE" stroke-width="0.8"/>
</g>
<g id="Machine-3">
<path id="Face-Front" d="M 350.11 78.68 L 381.98 97.08 L 381.98 167 L 350.11 148.6 Z" fill="#D5D7D8" stroke="#B9BCBE" stroke-width="0.8"/>
<path id="Face-Side" d="M 410.67 80.52 L 381.98 97.08 L 381.98 167 L 410.67 150.44 Z" fill="#C3C5C6" stroke="#B9BCBE" stroke-width="0.8"/>
<path id="Face-Top" d="M 378.8 62.12 L 410.67 80.52 L 381.98 97.08 L 350.11 78.68 Z" fill="#ECEDEE" stroke="#B9BCBE" stroke-width="0.8"/>
</g>
<g id="Machine-4">
<path id="Face-Front" d="M 397.92 130.2 L 432.97 150.44 L 432.97 196.44 L 397.92 176.2 Z" fill="#D5D7D8" stroke="#B9BCBE" stroke-width="0.8"/>
<path id="Face-Side" d="M 461.66 133.88 L 432.97 150.44 L 432.97 196.44 L 461.66 179.88 Z" fill="#C3C5C6" stroke="#B9BCBE" stroke-width="0.8"/>
<path id="Face-Top" d="M 426.6 113.64 L 461.66 133.88 L 432.97 150.44 L 397.92 130.2 Z" fill="#ECEDEE" stroke="#B9BCBE" stroke-width="0.8"/>
</g>
<g id="Machine-5">
<path id="Face-Front" d="M 447.32 145.84 L 476 162.4 L 476 221.28 L 447.32 204.72 Z" fill="#D5D7D8" stroke="#B9BCBE" stroke-width="0.8"/>
<path id="Face-Side" d="M 504.68 145.84 L 476 162.4 L 476 221.28 L 504.68 204.72 Z" fill="#C3C5C6" stroke="#B9BCBE" stroke-width="0.8"/>
<path id="Face-Top" d="M 476 129.28 L 504.68 145.84 L 476 162.4 L 447.32 145.84 Z" fill="#ECEDEE" stroke="#B9BCBE" stroke-width="0.8"/>
</g>
<g id="Machine-6">
<path id="Face-Front" d="M 493.53 189.08 L 526.99 208.4 L 526.99 250.72 L 493.53 231.4 Z" fill="#D5D7D8" stroke="#B9BCBE" stroke-width="0.8"/>
<path id="Face-Side" d="M 555.67 191.84 L 526.99 208.4 L 526.99 250.72 L 555.67 234.16 Z" fill="#C3C5C6" stroke="#B9BCBE" stroke-width="0.8"/>
<path id="Face-Top" d="M 522.21 172.52 L 555.67 191.84 L 526.99 208.4 L 493.53 189.08 Z" fill="#ECEDEE" stroke="#B9BCBE" stroke-width="0.8"/>
</g>
<g id="Machine-7">
<path id="Face-Front" d="M 539.74 206.56 L 571.61 224.96 L 571.61 276.48 L 539.74 258.08 Z" fill="#D5D7D8" stroke="#B9BCBE" stroke-width="0.8"/>
<path id="Face-Side" d="M 600.29 208.4 L 571.61 224.96 L 571.61 276.48 L 600.29 259.92 Z" fill="#C3C5C6" stroke="#B9BCBE" stroke-width="0.8"/>
<path id="Face-Top" d="M 568.42 190 L 600.29 208.4 L 571.61 224.96 L 539.74 206.56 Z" fill="#ECEDEE" stroke="#B9BCBE" stroke-width="0.8"/>
</g>
<g id="Flow-Arrows">
<line id="Flow-1" x1="283.19" y1="124.68" x2="291.15" y2="129.28" stroke="#25774F" stroke-width="1.4"/>
<path id="Flow-Head-1" d="M 291.15 129.28 L 285.15 127.28 L 287.15 133.28 Z" fill="#25774F"/>
<line id="Flow-2" x1="326.21" y1="149.52" x2="334.18" y2="154.12" stroke="#25774F" stroke-width="1.4"/>
<path id="Flow-Head-2" d="M 334.18 154.12 L 328.18 152.12 L 330.18 158.12 Z" fill="#25774F"/>
<line id="Flow-3" x1="372.42" y1="176.2" x2="381.98" y2="181.72" stroke="#25774F" stroke-width="1.4"/>
<path id="Flow-Head-3" d="M 381.98 181.72 L 375.98 179.72 L 377.98 185.72 Z" fill="#25774F"/>
<line id="Flow-4" x1="423.41" y1="205.64" x2="431.38" y2="210.24" stroke="#25774F" stroke-width="1.4"/>
<path id="Flow-Head-4" d="M 431.38 210.24 L 425.38 208.24 L 427.38 214.24 Z" fill="#25774F"/>
<line id="Flow-5" x1="466.44" y1="230.48" x2="477.59" y2="236.92" stroke="#25774F" stroke-width="1.4"/>
<path id="Flow-Head-5" d="M 477.59 236.92 L 471.59 234.92 L 473.59 240.92 Z" fill="#25774F"/>
<line id="Flow-6" x1="517.43" y1="259.92" x2="523.8" y2="263.6" stroke="#25774F" stroke-width="1.4"/>
<path id="Flow-Head-6" d="M 523.8 263.6 L 517.8 261.6 L 519.8 267.6 Z" fill="#25774F"/>
</g>
<g id="Constraint-Marker">
<circle id="Constraint-Dot" cx="380.39" cy="57.6" r="5" fill="#1D4ED8"/>
<line id="Constraint-Leader" x1="380.39" y1="62.6" x2="380.39" y2="77.6" stroke="#1D4ED8" stroke-width="1"/>
</g>
</g></svg></div>
        </div>
      </div><p class="f-dm" style="font-size:16px; line-height:1.52; color:#334155; margin-top:18px;">Show the twin when a reader needs to see how one section affects the next, such as a constraint on the forge press slowing downstream stations.</p></div>
    </div>
      <div style="background:#FFFFFF; border:1px solid #E5E7EB; border-radius:3px; overflow:hidden; display:flex; flex-direction:column;">
      <div style="display:flex; justify-content:space-between; align-items:center; padding:16px 24px; background:#F6F6F7; border-bottom:1px solid #E5E7EB;">
        <div style="display:flex; align-items:center; gap:10px;"><span style="display:inline-block; width:10px; height:10px; border-radius:50%; background:#334155; box-shadow:0 0 0 3px #FFFFFF, 0 0 0 4px #E5E7EB;"></span><span class="f-mono" style="font-size:13px; letter-spacing:0.12em; color:#0B0E11; font-weight:500;">INSTEAD  /  BRAND AND MARKETING PAGES</span></div>
        <span class="f-mono" style="font-size:12px; letter-spacing:0.1em; color:#64748B;">WEBSITE, POSTERS</span>
      </div>
      <div style="padding:24px; display:flex; flex-direction:column; flex:1;"><div style="height:250px; position:relative; overflow:hidden; background:#14181D;">
        <div style="position:absolute; left:22px; top:20px;"><span class="f-inter" style="font-size:16px; font-weight:600; color:#FFFFFF;">Stamped</span></div>
        <div style="position:absolute; right:18px; bottom:14px;"><span class="f-mono" style="font-size:11px; letter-spacing:0.1em; color:#7C8694;">PHOTO  /  HERO-PLANT-HALL.PNG</span></div>
        <div style="position:absolute; left:22px; bottom:26px;">
          <div class="f-inter" style="font-size:34px; font-weight:600; letter-spacing:-0.03em; line-height:1.02; color:#FFFFFF;">Turn plant data<br/>into action.</div>
        </div>
      </div><p class="f-dm" style="font-size:16px; line-height:1.52; color:#334155; margin-top:18px;">On brand pages the story is place, material and one clear line. Photography and typography carry it without a diagram competing for attention.</p></div>
    </div>
      <div style="background:#FFFFFF; border:1px solid #E5E7EB; border-radius:3px; overflow:hidden; display:flex; flex-direction:column;">
      <div style="display:flex; justify-content:space-between; align-items:center; padding:16px 24px; background:#F6F6F7; border-bottom:1px solid #E5E7EB;">
        <div style="display:flex; align-items:center; gap:10px;"><span style="display:inline-block; width:10px; height:10px; border-radius:50%; background:#0B0E11; box-shadow:0 0 0 3px #FFFFFF, 0 0 0 4px #E5E7EB;"></span><span class="f-mono" style="font-size:13px; letter-spacing:0.12em; color:#0B0E11; font-weight:500;">HOW  /  TWIN DRAWING RULES</span></div>
        <span class="f-mono" style="font-size:12px; letter-spacing:0.1em; color:#64748B;">30 DEGREE ISO</span>
      </div>
      <div style="padding:24px; display:flex; flex-direction:column; flex:1;"><div><div style="display:flex; gap:18px; padding:13px 0; border-bottom:1px solid #E5E7EB;"><span class="f-mono" style="font-size:14px; color:#F75440; padding-top:2px;">01</span><span class="f-dm" style="font-size:18px; line-height:1.45; color:#0B0E11;">Clay-grey machines in true 30 degree isometric.</span></div><div style="display:flex; gap:18px; padding:13px 0; border-bottom:1px solid #E5E7EB;"><span class="f-mono" style="font-size:14px; color:#F75440; padding-top:2px;">02</span><span class="f-dm" style="font-size:18px; line-height:1.45; color:#0B0E11;">Pure white floor. No tinted or beige ground.</span></div><div style="display:flex; gap:18px; padding:13px 0; border-bottom:1px solid #E5E7EB;"><span class="f-mono" style="font-size:14px; color:#F75440; padding-top:2px;">03</span><span class="f-dm" style="font-size:18px; line-height:1.45; color:#0B0E11;">Dashed process zones and thin flow arrows only.</span></div><div style="display:flex; gap:18px; padding:13px 0; border-bottom:1px solid #E5E7EB;"><span class="f-mono" style="font-size:14px; color:#F75440; padding-top:2px;">04</span><span class="f-dm" style="font-size:18px; line-height:1.45; color:#0B0E11;">Colour only for state: cobalt marks the constraint.</span></div><div style="display:flex; gap:18px; padding:13px 0; border-bottom:none;"><span class="f-mono" style="font-size:14px; color:#F75440; padding-top:2px;">05</span><span class="f-dm" style="font-size:18px; line-height:1.45; color:#0B0E11;">Label machines with IBM Plex Mono. No decoration.</span></div></div></div>
    </div>
    </div>
  </div>

  <div class="vol-foot">
    <span>STAMPED BRAND BOOK  /  VOLUME 02 OF 04</span>
    <span>PHOTOGRAPHY, GRAPHIC MOTIFS &amp; RESTRAINT</span>
    <span>STAMPED.WORK</span>
  </div>
</section>
`;

// ============================================================================
// VOLUME 03: WEBSITE ARCHITECTURE, ULTRA-CLEAN HERO & PRODUCT BRIDGE (2400 x 3600)
// ============================================================================
const vol3Body = `
<!-- BAND 1: CH. 06 WEBSITE ARCHITECTURE & ULTRA-CLEAN HERO (1520px) -->
<section class="band band-stone" style="height:1520px;">
  <div class="ch-head" style="margin-bottom:30px;">
    <div>
      <div class="ch-kicker">CHAPTER 06  /  WEBSITE ARCHITECTURE &amp; ULTRA-CLEAN HERO</div>
      <h2 class="ch-title">One solid point. Massive negative space. Zero clutter.</h2>
    </div>
    <div class="ch-sub">Museum-grade hero discipline for stamped.work: full-bleed architectural photography, muscular Semibold 600 display type, and a single crisp white-on-orange CTA.</div>
  </div>

  <!-- ULTRA-CLEAN HERO MOCKUP (2176 x 1060) -->
  <div style="width:100%; height:1060px; position:relative; overflow:hidden; background:#0B0E11; border:1px solid rgba(11,14,17,0.16); box-shadow:0 24px 64px rgba(11,14,17,0.12);">
    <img src="${ASSETS.hero}" style="position:absolute; inset:0; width:100%; height:100%; object-fit:cover; object-position:center;" />
    <!-- Subtle architectural left-bottom gradient strictly for optical contrast, preserving full light shaft -->
    <div style="position:absolute; inset:0; background:linear-gradient(180deg, rgba(11,14,17,0.62) 0%, rgba(11,14,17,0.0) 18%), linear-gradient(90deg, rgba(11,14,17,0.74) 0%, rgba(11,14,17,0.22) 48%, rgba(11,14,17,0.06) 100%);"></div>

    <!-- Whisper-quiet minimal top navigation -->
    <div style="position:relative; z-index:2; display:flex; justify-content:space-between; align-items:center; padding:44px 72px 0;">
      <div style="display:flex; align-items:center; gap:12px;">
        ${logoSvg(24, '#F75440')}
        <span class="f-inter" style="font-size:21px; font-weight:600; letter-spacing:-0.02em; color:#FFFFFF;">Stamped</span>
      </div>
      <div class="f-dm" style="display:flex; gap:44px; font-size:16px; font-weight:400; color:rgba(255,255,255,0.82);">
        <span>Product</span>
        <span>How it works</span>
        <span>Company</span>
      </div>
    </div>

    <!-- Bottom-left anchored: ONE headline + ONE white-on-orange CTA. ZERO clutter. -->
    <div style="position:absolute; z-index:2; left:72px; bottom:92px; max-width:920px;">
      <h1 class="f-inter" style="font-size:96px; font-weight:600; letter-spacing:-0.038em; line-height:0.99; color:#FFFFFF; margin-bottom:40px;">
        Turn plant data<br/>into action.
      </h1>
      <div style="display:inline-flex; align-items:center; gap:12px; background:#F75440; color:#FFFFFF; padding:18px 30px; border-radius:3px;">
        <span class="f-dm" style="font-size:16.5px; font-weight:600; letter-spacing:-0.01em; color:#FFFFFF;">Request walkthrough</span>
        <span class="f-mono" style="font-size:16px; color:#FFFFFF;">-></span>
      </div>
    </div>
  </div>

  <!-- 4 Subtraction / Discipline Callouts -->
  <div style="display:grid; grid-template-columns:repeat(4, 1fr); gap:24px; margin-top:32px;">
    ${[
      ['SEMIBOLD 600 DISPLAY', 'Retired thin Light 300. Inter Tight 600 at -0.038em gives industrial weight and instant conviction.'],
      ['ZERO PARAGRAPH CLUTTER', 'No eyebrow kicker, no 3-line subhead paragraph, no second button competing for attention.'],
      ['ZERO DECORATIVE ARCS', 'Let the real clerestory architecture and natural shadow pocket hold the frame cleanly.'],
      ['ONE WHITE-ON-ORANGE CTA', 'Pure #FFFFFF text on #F75440 Signal Orange draws the eye to one clear next step.'],
    ].map(([k, v]) => `
      <div style="border-top:2px solid #0B0E11; padding-top:14px;">
        <div class="f-mono" style="font-size:11.5px; letter-spacing:0.12em; color:#F75440; margin-bottom:6px; font-weight:500;">${k}</div>
        <div class="f-dm" style="font-size:14.5px; line-height:1.45; color:#334155;">${v}</div>
      </div>
    `).join('')}
  </div>
</section>

<!-- BAND 2: FULL-PAGE MULTI-SECTION CADENCE (960px) -->
<section class="band band-light" style="height:960px; border-top:1px solid #E5E7EB; border-bottom:1px solid #E5E7EB;">
  <div class="ch-head" style="margin-bottom:34px;">
    <div>
      <div class="ch-kicker">SECTION 06.2  /  FULL-PAGE MULTI-SECTION CADENCE</div>
      <h2 class="ch-title">How stamped.work breathes below the hero.</h2>
    </div>
    <div class="ch-sub">Alternating pure white proof, obsidian architecture, daylight photography, and a single full-bleed white-on-orange conviction band.</div>
  </div>

  <div style="display:grid; grid-template-columns:repeat(4, 1fr); gap:26px;">
    <!-- Band 01: Warm Stone Thesis + Single Commit Proof -->
    <div style="display:flex; flex-direction:column;">
      <div style="height:560px; background:#FFFFFF; border:1px solid #E5E7EB; padding:32px 28px; display:flex; flex-direction:column; justify-content:space-between;">
        <div>
          <div class="f-mono" style="font-size:10.5px; letter-spacing:0.12em; color:#64748B; margin-bottom:14px;">01 / OPERATIONAL PROOF</div>
          <div class="f-inter" style="font-size:30px; font-weight:600; letter-spacing:-0.03em; line-height:1.08; color:#0B0E11;">
            Tested before the line moves.
          </div>
          <p class="f-dm" style="font-size:13.5px; line-height:1.5; color:#475569; margin-top:12px;">
            Stamped finds what could run better in your plant, recommends improvements and tests them before the line changes.
          </p>
        </div>
        <div style="background:#FFFFFF; border:1px solid #E5E7EB; border-radius:3px; padding:20px;">
          <div style="display:flex; justify-content:space-between; margin-bottom:10px;">
            <span class="f-mono" style="font-size:10px; color:#64748B;">CHANGE CP-22  /  QT-1</span>
            <span class="f-mono" style="font-size:10px; color:#25774F;">SAFETY PASSED</span>
          </div>
          <div class="f-inter" style="font-size:19px; font-weight:600; color:#0B0E11; margin-bottom:6px;">Cool quench oil to 67 C</div>
          <div class="f-mono" style="font-size:12px; color:#334155; margin-bottom:16px;">70.0 C -> 67.0 C  /  1-shift trial</div>
          <div style="display:inline-block; background:#F75440; color:#FFFFFF; font-size:12px; font-weight:600; padding:9px 14px; border-radius:3px;">Approve trial</div>
        </div>
      </div>
      <div class="f-mono" style="font-size:11.5px; color:#0B0E11; margin-top:14px; font-weight:500;">BAND 02  /  PURE WHITE #FFFFFF</div>
      <div class="f-dm" style="font-size:13.5px; color:#64748B; margin-top:4px;">Spacious editorial thesis paired with one calm, legible Commit card.</div>
    </div>

    <!-- Band 02: Obsidian World Model -->
    <div style="display:flex; flex-direction:column;">
      <div style="height:560px; background:#0B0E11; border:1px solid #0B0E11; padding:32px 28px; display:flex; flex-direction:column; justify-content:space-between; color:#FFFFFF;">
        <div>
          <div class="f-mono" style="font-size:10.5px; letter-spacing:0.12em; color:#F75440; margin-bottom:14px;">02 / PLANT PHYSICS</div>
          <div class="f-inter" style="font-size:30px; font-weight:600; letter-spacing:-0.03em; line-height:1.08; color:#FFFFFF;">
            Your plant's own physics decides.
          </div>
        </div>
        <div style="display:flex; flex-direction:column; gap:0;">
          ${[
            ['01', 'Read live telemetry', 'PLC, historian, and lab logs'],
            ['02', 'Simulate line impact', 'Constraint and thermal checks'],
            ['03', 'Human commit gate', 'Signed limits, reversible trial'],
          ].map(([n, t, s]) => `
            <div style="border-top:1px solid rgba(255,255,255,0.14); padding:18px 0;">
              <div style="display:flex; align-items:baseline; gap:12px;">
                <span class="f-mono" style="font-size:11px; color:#F75440;">${n}</span>
                <span class="f-inter" style="font-size:18px; font-weight:500; color:#FFFFFF;">${t}</span>
              </div>
              <div class="f-dm" style="font-size:13px; color:rgba(255,255,255,0.6); margin-top:4px; padding-left:26px;">${s}</div>
            </div>
          `).join('')}
        </div>
      </div>
      <div class="f-mono" style="font-size:11.5px; color:#0B0E11; margin-top:14px; font-weight:500;">BAND 03  /  OBSIDIAN #0B0E11</div>
      <div class="f-dm" style="font-size:13.5px; color:#64748B; margin-top:4px;">Clean 1px hairline architecture explaining how Stamped tests changes.</div>
    </div>

    <!-- Band 03: Daylight Plant Floor Spread -->
    <div style="display:flex; flex-direction:column;">
      <div style="height:560px; background:#FFFFFF; border:1px solid #E5E7EB; display:flex; flex-direction:column; overflow:hidden;">
        <div style="height:310px; overflow:hidden;">
          <img src="${ASSETS.floor}" style="width:100%; height:100%; object-fit:cover;" />
        </div>
        <div style="padding:28px; flex:1; display:flex; flex-direction:column; justify-content:space-between;">
          <div class="f-inter" style="font-size:27px; font-weight:600; letter-spacing:-0.025em; line-height:1.12; color:#0B0E11;">
            The AI proposes. Your plant's own physics decides.
          </div>
          <div class="f-dm" style="font-size:13.5px; color:#475569;">
            Your team approves each change.
          </div>
        </div>
      </div>
      <div class="f-mono" style="font-size:11.5px; color:#0B0E11; margin-top:14px; font-weight:500;">BAND 04  /  DAYLIGHT PROOF SPREAD</div>
      <div class="f-dm" style="font-size:13.5px; color:#64748B; margin-top:4px;">Full-bleed daylight concrete floor grounding the promise in real hardware.</div>
    </div>

    <!-- Band 04: White-on-Orange Conviction CTA + Obsidian Footer -->
    <div style="display:flex; flex-direction:column;">
      <div style="height:560px; display:flex; flex-direction:column; border:1px solid #E5E7EB; overflow:hidden;">
        <div style="flex:1; background:#F75440; padding:34px 28px; display:flex; flex-direction:column; justify-content:space-between;">
          <div class="f-mono" style="font-size:10.5px; letter-spacing:0.12em; color:#FFFFFF;">04 / START A WALKTHROUGH</div>
          <div>
            <div class="f-inter" style="font-size:34px; font-weight:600; letter-spacing:-0.03em; line-height:1.05; color:#FFFFFF; margin-bottom:22px;">
              Turn plant data into action.
            </div>
            <div style="display:inline-block; background:#FFFFFF; color:#0B0E11; font-size:13px; font-weight:600; padding:11px 18px; border-radius:3px;">
              Request walkthrough
            </div>
          </div>
        </div>
        <div style="height:135px; background:#0B0E11; padding:24px 28px; display:flex; flex-direction:column; justify-content:space-between;">
          <div style="display:flex; align-items:center; gap:8px;">
            ${logoSvg(16, '#F75440')}
            <span class="f-inter" style="font-size:15px; font-weight:600; color:#FFFFFF;">Stamped</span>
          </div>
          <div class="f-mono" style="font-size:10px; color:rgba(255,255,255,0.48); letter-spacing:0.1em;">
            AI FOR PLANT OPERATIONS  /  STAMPED.WORK
          </div>
        </div>
      </div>
      <div class="f-mono" style="font-size:11.5px; color:#0B0E11; margin-top:14px; font-weight:500;">BAND 05  /  ORANGE CTA -> FOOTER</div>
      <div class="f-dm" style="font-size:13.5px; color:#64748B; margin-top:4px;">Pure #FFFFFF type on #F75440 (at most once per page) dropping into Obsidian.</div>
    </div>
  </div>
</section>

<!-- BAND 3: CH. 07 PRODUCT UI BRIDGE (1120px) -->
<section class="band band-stone" style="height:1120px; padding-bottom:84px;">
  <div class="ch-head" style="margin-bottom:32px;">
    <div>
      <div class="ch-kicker">CHAPTER 07  /  PRODUCT UI BRIDGE</div>
      <h2 class="ch-title">One authored world from stamped.work to the workbench.</h2>
    </div>
    <div class="ch-sub">The live Stamped product UI shares exact surface tokens, DM Sans + mono typography, 1px hairlines, 3px corners, and 7 Dec operational semantics.</div>
  </div>

  <!-- Real Live Product Screenshots -->
  <div style="display:grid; grid-template-columns:1fr 1fr; gap:30px; margin-bottom:30px;">
    <div style="background:#FFFFFF; border:1px solid #E5E7EB; border-radius:3px; padding:16px;">
      <div style="height:590px; overflow:hidden; border:1px solid #E5E7EB;">
        <img src="${ASSETS.uiOverview}" style="width:100%; height:100%; object-fit:cover; object-position:top left;" />
      </div>
      <div style="display:flex; justify-content:space-between; align-items:center; margin-top:14px;">
        <span class="f-mono" style="font-size:11.5px; color:#0B0E11; font-weight:500;">LIVE PRODUCT UI  /  PLANT OVERVIEW</span>
        <span class="f-mono" style="font-size:11px; color:#64748B;">#FFFFFF GROUND + COBALT / GREEN / ORANGE</span>
      </div>
    </div>

    <div style="background:#FFFFFF; border:1px solid #E5E7EB; border-radius:3px; padding:16px;">
      <div style="height:590px; overflow:hidden; border:1px solid #E5E7EB;">
        <img src="${ASSETS.uiCommit}" style="width:100%; height:100%; object-fit:cover; object-position:top left;" />
      </div>
      <div style="display:flex; justify-content:space-between; align-items:center; margin-top:14px;">
        <span class="f-mono" style="font-size:11.5px; color:#0B0E11; font-weight:500;">LIVE PRODUCT UI  /  COMMIT APPROVAL GATE</span>
        <span class="f-mono" style="font-size:11px; color:#64748B;">WHITE-ON-ORANGE APPROVE CTA + 1PX HAIRLINES</span>
      </div>
    </div>
  </div>

  <!-- 5-Column Shared DNA Strip -->
  <div style="display:grid; grid-template-columns:repeat(5, 1fr); gap:18px;">
    ${[
      ['GROUND', '#FFFFFF ground + #FFFFFF cards with 1px #E5E7EB hairlines. Product UI stays light, never dark-mode slabs.'],
      ['ELEVATION', '1px solid #E5E7EB hairlines and crisp 3px corner radius. Zero soft SaaS drop shadows.'],
      ['TYPOGRAPHY', 'DM Sans UI copy paired with tabular-nums mono for every measurement and timestamp.'],
      ['PRIMARY ACTION', '#F75440 Signal Orange with pure #FFFFFF label reserved for Approve and primary CTAs.'],
      ['SEMANTICS', 'Cobalt constraint, Green improved, Red fault, Slate modelled. Zero amber anywhere.'],
    ].map(([k, v]) => `
      <div style="background:#FFFFFF; border:1px solid #E5E7EB; border-radius:3px; padding:18px 20px;">
        <div class="f-mono" style="font-size:11px; letter-spacing:0.12em; color:#F75440; margin-bottom:7px; font-weight:500;">${k}</div>
        <div class="f-dm" style="font-size:13.5px; line-height:1.45; color:#334155;">${v}</div>
      </div>
    `).join('')}
  </div>

  <div class="vol-foot">
    <span>STAMPED BRAND BOOK  /  VOLUME 03 OF 04</span>
    <span>WEBSITE ARCHITECTURE, ULTRA-CLEAN HERO &amp; PRODUCT BRIDGE</span>
    <span>STAMPED.WORK</span>
  </div>
</section>
`;

// ============================================================================
// VOLUME 04: VIDEO GRAMMAR, SIGNATURE ARC MOTION & VARIED APPLICATIONS (2400 x 3600)
// ============================================================================
const vol4Body = `
<!-- BAND 1: CH. 08 VIDEO, MOTION & FILM GRAMMAR (1540px) -->
<section class="band band-dark" style="height:1540px;">
  <div class="ch-head" style="margin-bottom:30px;">
    <div>
      <div class="ch-kicker">CHAPTER 08  /  VIDEO, MOTION &amp; FILM GRAMMAR</div>
      <h2 class="ch-title">Mechanical 24fps pacing. Signature phase-lock ident.</h2>
    </div>
    <div class="ch-sub">Built to direct every Stamped launch film, demo, and chapter bumper: calm live-action cinematography, legible UI overlays, and crisp deceleration with zero bounce.</div>
  </div>

  <!-- Row 1: 3 Clean 16:9 Live-Action & UI Film Frames -->
  <div style="display:grid; grid-template-columns:repeat(3, 1fr); gap:26px; margin-bottom:36px;">
    <!-- Frame 01: Cinematography + Lower Third -->
    <div>
      <div style="width:100%; height:395px; position:relative; overflow:hidden; border:1px solid rgba(255,255,255,0.16); background:#0B0E11;">
        <img src="${ASSETS.steel}" style="width:100%; height:100%; object-fit:cover;" />
        <div style="position:absolute; inset:0; background:linear-gradient(180deg, rgba(11,14,17,0.05) 50%, rgba(11,14,17,0.82) 100%);"></div>
        <div style="position:absolute; left:26px; right:26px; bottom:24px; border-top:1px solid rgba(255,255,255,0.38); padding-top:12px; display:flex; justify-content:space-between; align-items:baseline;">
          <div>
            <div class="f-mono" style="font-size:10.5px; letter-spacing:0.14em; color:#F75440;">01 / PLANT PHYSICS</div>
            <div class="f-dm" style="font-size:18px; font-weight:500; color:#FFFFFF; margin-top:3px;">Calibrated to your actual line.</div>
          </div>
          <div class="f-mono" style="font-size:11px; color:rgba(255,255,255,0.6);">00:08:14</div>
        </div>
      </div>
      <div class="f-mono" style="font-size:11.5px; color:rgba(255,255,255,0.82); margin-top:12px;">FRAME 01  /  CINEMATOGRAPHY + 1PX LOWER THIRD</div>
    </div>

    <!-- Frame 02: UI Proof in Motion -->
    <div>
      <div style="width:100%; height:395px; position:relative; overflow:hidden; border:1px solid rgba(255,255,255,0.16); background:#0B0E11;">
        <img src="${ASSETS.hero}" style="width:100%; height:100%; object-fit:cover; filter:brightness(0.42);" />
        <div style="position:absolute; inset:0; display:flex; align-items:center; justify-content:center; padding:34px;">
          <div style="width:100%; background:#FFFFFF; border:1px solid #E5E7EB; border-radius:3px; padding:24px 26px; color:#0B0E11; box-shadow:0 24px 48px rgba(0,0,0,0.45);">
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:12px;">
              <span class="f-mono" style="font-size:10.5px; color:#64748B;">COMMIT GATE  /  QT-1 QUENCH TANK</span>
              <span class="f-mono" style="font-size:10px; color:#25774F; background:rgba(37,119,79,0.10); padding:3px 8px; border-radius:2px;">SIMULATED OK</span>
            </div>
            <div class="f-inter" style="font-size:24px; font-weight:600; letter-spacing:-0.025em; color:#0B0E11;">Cool quench oil 70.0 C -> 67.0 C</div>
            <div class="f-dm" style="font-size:13.5px; color:#475569; margin:8px 0 18px;">One-shift reversible trial inside signed safety limits.</div>
            <div style="display:flex; justify-content:space-between; align-items:center;">
              <span class="f-mono" style="font-size:11px; color:#64748B;">YOUR TEAM APPROVES EACH CHANGE</span>
              <span style="background:#F75440; color:#FFFFFF; font-size:12.5px; font-weight:600; padding:9px 16px; border-radius:3px;">Approve trial</span>
            </div>
          </div>
        </div>
      </div>
      <div class="f-mono" style="font-size:11.5px; color:rgba(255,255,255,0.82); margin-top:12px;">FRAME 02  /  CALM #FFFFFF UI PROOF OVER FOOTAGE</div>
    </div>

    <!-- Frame 03: End Slate -->
    <div>
      <div style="width:100%; height:395px; position:relative; overflow:hidden; border:1px solid rgba(255,255,255,0.16); background:#0B0E11; display:flex; flex-direction:column; align-items:center; justify-content:center;">
        <div style="display:flex; align-items:center; gap:18px; margin-bottom:16px;">
          ${logoSvg(44, '#F75440')}
          <span class="f-inter" style="font-size:56px; font-weight:600; letter-spacing:-0.038em; color:#FFFFFF;">Stamped</span>
        </div>
        <div class="f-dm" style="font-size:20px; color:rgba(255,255,255,0.72);">AI for plant operations.</div>
        <div class="f-mono" style="position:absolute; bottom:24px; font-size:11.5px; letter-spacing:0.14em; color:#F75440;">STAMPED.WORK</div>
      </div>
      <div class="f-mono" style="font-size:11.5px; color:rgba(255,255,255,0.82); margin-top:12px;">FRAME 03  /  CLEAN OBSIDIAN END SLATE</div>
    </div>
  </div>

  <!-- Row 2: Signature Motion Storyboard - Cadence Arc Spin-Up & Phase-Lock (4 Keyframes) -->
  <div style="border-top:1px solid rgba(255,255,255,0.14); padding-top:28px; margin-bottom:30px;">
    <div style="display:flex; justify-content:space-between; align-items:baseline; margin-bottom:18px;">
      <div>
        <div class="f-mono" style="font-size:11.5px; letter-spacing:0.14em; color:#F75440; margin-bottom:4px;">SIGNATURE MOTION IDENT  /  CADENCE ARC SPIN-UP &amp; PHASE-LOCK</div>
        <div class="f-inter" style="font-size:26px; font-weight:600; letter-spacing:-0.02em; color:#FFFFFF;">Staggered angular spin-up settling into calibrated Swiss phase-lock.</div>
      </div>
      <div class="f-mono" style="font-size:11px; color:rgba(255,255,255,0.62); border:1px solid rgba(255,255,255,0.18); padding:6px 12px; border-radius:2px;">
        IDENT / CHAPTER BUMPERS ONLY  (NEVER BEHIND WEB OR UI)
      </div>
    </div>

    <div style="display:grid; grid-template-columns:repeat(4, 1fr); gap:22px;">
      ${[
        {
          t: '0.0s', label: 'DISPERSED', bg: '#0B0E11', arcCol: '#FFFFFF', op: 0.72,
          offsets: [-115, 78, -84, 128, -62, 95],
          desc: '6 harmonic bands start offset at uncalibrated angular phases.',
          showTitle: false
        },
        {
          t: '0.4s', label: 'STAGGERED SPIN-UP', bg: '#0B0E11', arcCol: '#F75440', op: 0.92,
          offsets: [-48, 42, -38, 62, -30, 44],
          desc: 'Inner rings spin fast (+180 deg/s); heavy outer rings lag (+72 deg/s).',
          showTitle: false
        },
        {
          t: '0.9s', label: 'MECHANICAL BRAKE', bg: '#F75440', arcCol: '#FFFFFF', op: 0.92,
          offsets: [-12, 10, -8, 14, -7, 9],
          desc: 'Deceleration along cubic-bezier(0.16, 1, 0.3, 1) with zero spring bounce.',
          showTitle: false
        },
        {
          t: '1.3s', label: 'CALIBRATED PHASE-LOCK', bg: '#F75440', arcCol: '#FFFFFF', op: 1.0,
          offsets: [0, 0, 0, 0, 0, 0],
          desc: 'All 6 bands lock into exact Swiss grid alignment as title snaps in.',
          showTitle: true
        },
      ].map(kf => `
        <div>
          <div style="width:100%; height:290px; background:${kf.bg}; border:1px solid rgba(255,255,255,0.16); position:relative; overflow:hidden;">
            ${buildBeethovenArcs({
              w: 520, h: 290, cx: 430, cy: 145, scale: 0.56,
              color: kf.arcCol, opacity: kf.op, offsets: kf.offsets
            })}
            <div style="position:absolute; top:16px; left:18px; z-index:2;">
              <span class="f-mono" style="font-size:11px; letter-spacing:0.12em; color:#FFFFFF; background:rgba(11,14,17,0.55); padding:4px 8px;">${kf.t}  /  ${kf.label}</span>
            </div>
            ${kf.showTitle ? `
              <div style="position:absolute; left:22px; bottom:24px; z-index:2;">
                <div class="f-inter" style="font-size:32px; font-weight:600; letter-spacing:-0.03em; line-height:1.0; color:#FFFFFF;">Stamped</div>
                <div class="f-mono" style="font-size:10px; letter-spacing:0.12em; color:#FFFFFF; margin-top:6px;">PHASE-LOCKED</div>
              </div>
            ` : ''}
          </div>
          <div class="f-dm" style="font-size:13.5px; line-height:1.42; color:rgba(255,255,255,0.72); margin-top:10px;">${kf.desc}</div>
        </div>
      `).join('')}
    </div>
  </div>

  <!-- Row 3: 4 Concrete Motion Physics Specs -->
  <div style="display:grid; grid-template-columns:repeat(4, 1fr); gap:24px; border-top:1px solid rgba(255,255,255,0.14); padding-top:22px;">
    ${[
      ['SCROLL INERTIA', 'Lenis smooth scroll (lerp: 0.08). Weighted architectural glide, never twitchy.'],
      ['MASK REVEALS', 'Baseline clip-path reveals at 480ms using cubic-bezier(0.16, 1, 0.3, 1).'],
      ['24FPS HARD CUTS', 'Audio-locked mechanical cuts synced to subtle plant floor acoustics.'],
      ['BANNED MOTION', 'Zero bouncy springs, zero elastic overshoots, zero glowing sci-fi HUDs.'],
    ].map(([k, v]) => `
      <div>
        <div class="f-mono" style="font-size:11px; letter-spacing:0.12em; color:#F75440; margin-bottom:6px;">${k}</div>
        <div class="f-dm" style="font-size:14px; line-height:1.45; color:rgba(255,255,255,0.76);">${v}</div>
      </div>
    `).join('')}
  </div>
</section>

<!-- BAND 2: CH. 09 VARIED REAL-WORLD BRAND APPLICATIONS (2060px) -->
<section class="band band-stone" style="height:2060px; padding-bottom:84px;">
  <div class="ch-head" style="margin-bottom:34px;">
    <div>
      <div class="ch-kicker">CHAPTER 09  /  VARIED REAL-WORLD APPLICATIONS</div>
      <h2 class="ch-title">Five distinct expressions. Zero template repetition.</h2>
    </div>
    <div class="ch-sub">Proof that Stamped's brand travels across posters, decks, technical monographs, exhibition editions, and social without pasting one motif everywhere.</div>
  </div>

  <!-- TOP ROW: App 01 (Photo Poster) + App 02 (Executive Deck Slide) + App 03 (Print Monograph Cover) -->
  <div style="display:grid; grid-template-columns:560px 1fr 560px; gap:32px; margin-bottom:36px;">
    <!-- APP 01: Pure Photography + Typography Poster (ZERO arcs, ZERO orange flood) -->
    <div>
      <div style="height:760px; position:relative; overflow:hidden; border:1px solid #E5E7EB; background:#FFFFFF;">
        <img src="${ASSETS.floor}" style="width:100%; height:100%; object-fit:cover; object-position:center;" />
        <div style="position:absolute; inset:0; background:linear-gradient(180deg, rgba(255,255,255,0.78) 0%, rgba(255,255,255,0.08) 38%, rgba(11,14,17,0.68) 100%);"></div>
        <div style="position:absolute; top:34px; left:34px; right:34px; display:flex; justify-content:space-between; align-items:center;">
          <div style="display:flex; align-items:center; gap:10px;">
            ${logoSvg(20, '#F75440')}
            <span class="f-inter" style="font-size:18px; font-weight:600; color:#0B0E11;">Stamped</span>
          </div>
          <span class="f-mono" style="font-size:11px; letter-spacing:0.12em; color:#334155;">POSTER SERIES 01</span>
        </div>
        <div style="position:absolute; left:34px; right:34px; bottom:36px;">
          <div class="f-inter" style="font-size:52px; font-weight:600; letter-spacing:-0.036em; line-height:1.0; color:#FFFFFF;">
            Turn plant data<br/>into action.
          </div>
          <div class="f-mono" style="font-size:11.5px; letter-spacing:0.12em; color:rgba(255,255,255,0.85); margin-top:16px;">
            AI FOR PLANT OPERATIONS  /  STAMPED.WORK
          </div>
        </div>
      </div>
      <div class="f-mono" style="font-size:11.5px; color:#0B0E11; margin-top:12px; font-weight:500;">APP 01  /  PURE PHOTOGRAPHY + TYPOGRAPHY POSTER</div>
      <div class="f-dm" style="font-size:13.5px; color:#64748B; margin-top:3px;">Daylight press floor + Swiss type. Zero arcs, zero orange flood.</div>
    </div>

    <!-- APP 02: Executive Investor / Client Deck Slide (Pure White, ZERO arcs) -->
    <div style="display:flex; flex-direction:column; justify-content:space-between;">
      <div style="height:560px; background:#FFFFFF; border:1px solid #E5E7EB; padding:44px 48px; display:flex; flex-direction:column; justify-content:space-between; box-shadow:0 16px 40px rgba(11,14,17,0.06);">
        <div style="display:flex; justify-content:space-between; align-items:center; padding-bottom:18px; border-bottom:1px solid #E5E7EB;">
          <div style="display:flex; align-items:center; gap:10px;">
            ${logoSvg(18, '#F75440')}
            <span class="f-mono" style="font-size:11px; letter-spacing:0.12em; color:#64748B;">STAMPED  /  HOW IT WORKS</span>
          </div>
          <span class="f-mono" style="font-size:11px; color:#64748B;">SLIDE 04 / 12</span>
        </div>

        <div style="padding:18px 0;">
          <div class="f-inter" style="font-size:48px; font-weight:600; letter-spacing:-0.034em; line-height:1.05; color:#0B0E11; max-width:760px;">
            The AI proposes. Your plant's own physics decides.
          </div>
          <p class="f-dm" style="font-size:17px; line-height:1.5; color:#475569; margin-top:16px; max-width:680px;">
            Every proposed change is tested against calibrated thermal and line constraints before an operator sees it.
          </p>
        </div>

        <div style="display:grid; grid-template-columns:repeat(3, 1fr); gap:20px; border-top:1px solid #E5E7EB; padding-top:24px;">
          ${[
            ['01', 'Detect', 'Identify line bottlenecks and thermal drift from live plant signals.', '#1D4ED8'],
            ['02', 'Simulate', 'Test candidate adjustments against signed safety and quality bounds.', '#334155'],
            ['03', 'Approve', 'Plant head approves a reversible trial; Stamped verifies the outcome.', '#25774F'],
          ].map(([n, t, d, col]) => `
            <div>
              <div class="f-mono" style="font-size:11.5px; color:${col}; font-weight:500; margin-bottom:6px;">STEP ${n}</div>
              <div class="f-inter" style="font-size:21px; font-weight:600; color:#0B0E11; margin-bottom:6px;">${t}</div>
              <div class="f-dm" style="font-size:13.5px; line-height:1.45; color:#64748B;">${d}</div>
            </div>
          `).join('')}
        </div>
      </div>

      <div style="background:#FFFFFF; border:1px solid #E5E7EB; border-radius:3px; padding:22px 26px;">
        <div class="f-mono" style="font-size:11.5px; color:#0B0E11; font-weight:500; margin-bottom:6px;">APP 02  /  EXECUTIVE &amp; INVESTOR DECK SYSTEM</div>
        <div class="f-dm" style="font-size:14.5px; line-height:1.5; color:#475569;">
          Decks stay calm on pure white #FFFFFF with crisp 1px hairlines, Semibold Inter Tight headlines, and tabular-nums mono indices. Zero background graphics, zero decorative arcs, human-made clarity.
        </div>
      </div>
    </div>

    <!-- APP 03: Technical Print Monograph / Brochure Cover (Obsidian, ZERO arcs) -->
    <div>
      <div style="height:760px; background:#0B0E11; padding:40px 38px; display:flex; flex-direction:column; justify-content:space-between; color:#FFFFFF; border:1px solid #0B0E11;">
        <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid rgba(255,255,255,0.14); padding-bottom:18px;">
          <span class="f-mono" style="font-size:11px; letter-spacing:0.14em; color:rgba(255,255,255,0.62);">TECHNICAL MONOGRAPH  /  NO. 01</span>
          ${logoSvg(20, '#F75440')}
        </div>

        <div style="height:340px; border:1px solid rgba(255,255,255,0.16); overflow:hidden;">
          <img src="${ASSETS.steel}" style="width:100%; height:100%; object-fit:cover;" />
        </div>

        <div>
          <div class="f-inter" style="font-size:44px; font-weight:600; letter-spacing:-0.034em; line-height:1.04; color:#FFFFFF; margin-bottom:16px;">
            Plant Operations<br/>Architecture
          </div>
          <div class="f-dm" style="font-size:15px; line-height:1.48; color:rgba(255,255,255,0.68); margin-bottom:24px;">
            How calibrated plant physics tests operational changes before the line moves.
          </div>
          <div style="display:flex; justify-content:space-between; border-top:1px solid rgba(255,255,255,0.14); padding-top:14px;">
            <span class="f-mono" style="font-size:11px; letter-spacing:0.12em; color:#F75440;">STAMPED</span>
            <span class="f-mono" style="font-size:11px; letter-spacing:0.12em; color:rgba(255,255,255,0.5);">AI FOR PLANT OPERATIONS</span>
          </div>
        </div>
      </div>
      <div class="f-mono" style="font-size:11.5px; color:#0B0E11; margin-top:12px; font-weight:500;">APP 03  /  TECHNICAL PRINT MONOGRAPH COVER</div>
      <div class="f-dm" style="font-size:13.5px; color:#64748B; margin-top:3px;">Matte Obsidian + framed steel plate + tight type. Zero arcs.</div>
    </div>
  </div>

  <!-- BOTTOM ROW: App 04 (THE ONE Deliberate Exhibition Poster with White Arcs on Orange) + App 05 (Clean LinkedIn / Social Card) -->
  <div style="display:grid; grid-template-columns:1.05fr 0.95fr; gap:36px;">
    <!-- APP 04: Deliberate Exhibition / Summit Poster (THE ONE SHOWCASE WITH ARCS) -->
    <div>
      <div style="height:820px; background:#F75440; position:relative; overflow:hidden; padding:44px 48px; display:flex; flex-direction:column; justify-content:space-between;">
        ${buildBeethovenArcs({ w: 1120, h: 820, cx: 990, cy: 190, scale: 1.55, color: '#FFFFFF', opacity: 0.98 })}
        <div style="position:relative; z-index:2; display:flex; flex-direction:column; align-items:flex-start; gap:10px;">
          <div style="display:flex; align-items:center; gap:12px;">
            ${logoSvg(24, '#FFFFFF')}
            <span class="f-inter" style="font-size:21px; font-weight:600; color:#FFFFFF;">Stamped</span>
          </div>
          <span class="f-mono" style="font-size:11px; letter-spacing:0.14em; color:rgba(255,255,255,0.9);">EXHIBITION EDITION  /  2026</span>
        </div>

        <!-- Bottom-left pure white typography with guaranteed wide separation from arcs -->
        <div style="position:relative; z-index:2; max-width:560px;">
          <div class="f-mono" style="font-size:12px; letter-spacing:0.14em; color:#FFFFFF; margin-bottom:14px;">
            STAMPED INDUSTRIAL SYMPOSIUM
          </div>
          <div class="f-inter" style="font-size:84px; font-weight:600; letter-spacing:-0.04em; line-height:0.95; color:#FFFFFF;">
            PLANT<br/>PHYSICS<br/>FIRST.
          </div>
          <div class="f-dm" style="font-size:19px; line-height:1.45; color:#FFFFFF; margin-top:22px;">
            AI for plant operations. Turn plant data into action.
          </div>
        </div>
      </div>
      <div class="f-mono" style="font-size:11.5px; color:#0B0E11; margin-top:12px; font-weight:500;">APP 04  /  DELIBERATE EXHIBITION POSTER (THE ONE ARC SHOWCASE)</div>
      <div class="f-dm" style="font-size:13.5px; color:#64748B; margin-top:3px;">Pure #FFFFFF concentric cadence arcs on #F75440 with zero text overlap. Powerful precisely because it is rare.</div>
    </div>

    <!-- APP 05: Clean LinkedIn / Social Editorial Card (ZERO arcs) -->
    <div style="display:flex; flex-direction:column; justify-content:space-between;">
      <div style="height:640px; background:#FFFFFF; border:1px solid #E5E7EB; padding:38px; display:flex; flex-direction:column; justify-content:space-between; box-shadow:0 16px 40px rgba(11,14,17,0.06);">
        <div style="display:flex; justify-content:space-between; align-items:center;">
          <div style="display:flex; align-items:center; gap:10px;">
            ${logoSvg(20, '#F75440')}
            <span class="f-inter" style="font-size:18px; font-weight:600; color:#0B0E11;">Stamped</span>
          </div>
          <span style="background:#F75440; color:#FFFFFF; font-family:'IBM Plex Mono', monospace; font-size:11px; letter-spacing:0.12em; padding:6px 12px; border-radius:2px; font-weight:500;">STAMPED.WORK</span>
        </div>

        <div style="height:310px; overflow:hidden; border:1px solid #E5E7EB;">
          <img src="${ASSETS.hero}" style="width:100%; height:100%; object-fit:cover; object-position:center;" />
        </div>

        <div>
          <div class="f-inter" style="font-size:44px; font-weight:600; letter-spacing:-0.034em; line-height:1.06; color:#0B0E11;">
            Your team approves each change.
          </div>
          <div class="f-dm" style="font-size:17px; line-height:1.48; color:#475569; margin-top:12px;">
            Stamped finds what could run better in your plant, recommends improvements and tests them before the line changes.
          </div>
        </div>
      </div>

      <div style="background:#FFFFFF; border:1px solid #E5E7EB; border-radius:3px; padding:24px 28px;">
        <div class="f-mono" style="font-size:11.5px; color:#0B0E11; font-weight:500; margin-bottom:6px;">APP 05  /  LINKEDIN &amp; SOCIAL EDITORIAL CARD (1200 x 630)</div>
        <div class="f-dm" style="font-size:14.5px; line-height:1.5; color:#475569;">
          Calm pure white #FFFFFF card pairing one crisp architectural photograph with one clear sentence and a single small white-on-orange pill. Zero arcs, zero hype badges.
        </div>
      </div>
    </div>
  </div>

  <div class="vol-foot">
    <span>STAMPED BRAND BOOK  /  VOLUME 04 OF 04</span>
    <span>VIDEO GRAMMAR, SIGNATURE MOTION &amp; REAL-WORLD APPLICATIONS</span>
    <span>STAMPED.WORK</span>
  </div>
</section>
`;

function wrapPage(title, bodyHtml) {
  return '<!doctype html><html lang="en"><head><meta charset="utf-8"><title>' + title + '</title>' + FONTS_LINK + '<style>' + SHARED_CSS + '</style></head><body>' + bodyHtml + '</body></html>';
}

const volumes = [
  { name: 'volume-01-foundation-colour-type', title: 'Stamped Brand Book - Vol 01: Foundation, Colour & Typography', body: vol1Body },
  { name: 'volume-02-photography-motifs-restraint', title: 'Stamped Brand Book - Vol 02: Photography, Motifs & Restraint', body: vol2Body },
  { name: 'volume-03-web-hero-and-product-bridge', title: 'Stamped Brand Book - Vol 03: Website Architecture, Hero & Product Bridge', body: vol3Body },
  { name: 'volume-04-video-print-decks-social', title: 'Stamped Brand Book - Vol 04: Video Grammar & Real-World Applications', body: vol4Body },
];

// Write individual HTML files + check zero em dashes
for (const v of volumes) {
  const html = wrapPage(v.title, v.body);
  if (html.includes('\u2014')) {
    throw new Error('EM DASH FOUND IN ' + v.name);
  }
  fs.writeFileSync(path.join(OUT_DIR, v.name + '.html'), html, 'utf8');
}

// Write combined scrollable index.html
const combinedCss = SHARED_CSS.replace('height: 3600px;', 'min-height: 100vh;').replace('overflow: hidden;', 'overflow-x: hidden; overflow-y: auto;') + `
body { width: 100%; background: #1A1D21; display: flex; flex-direction: column; align-items: center; gap: 48px; padding: 48px 0; }
.vol-wrap { width: 2400px; height: 3600px; overflow: hidden; box-shadow: 0 32px 80px rgba(0,0,0,0.45); background: #FFFFFF; }
`;
const combinedHtml = '<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Stamped Brand Book (Complete Volumes 01-04)</title>' + FONTS_LINK + '<style>' + combinedCss + '</style></head><body>' +
  volumes.map(v => '<div class="vol-wrap">' + v.body + '</div>').join('\n') +
  '</body></html>';
if (combinedHtml.includes('\u2014')) throw new Error('EM DASH FOUND IN index.html');
fs.writeFileSync(path.join(OUT_DIR, 'index.html'), combinedHtml, 'utf8');

// Render all 4 volumes via Playwright
const browser = await chromium.launch({ headless: true, executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--disable-setuid-sandbox'] });
const page = await browser.newPage({ viewport: { width: 2400, height: 3600 }, deviceScaleFactor: 1 });

for (const v of volumes) {
  if (process.env.ONLY_VOL1 && !v.name.includes('volume-01')) continue;
  const htmlPath = 'file://' + path.join(OUT_DIR, v.name + '.html');
  await page.goto(htmlPath, { waitUntil: 'networkidle' });
  await page.evaluate(async () => { await document.fonts.ready; });
  await page.waitForTimeout(450);

  if (v.name.includes('volume-01')) {
    const loadedFonts = await page.evaluate(() => {
      const fams = new Set();
      for (const f of document.fonts) {
        if (f.status === 'loaded') fams.add(f.family.replace(/['"]/g, ''));
      }
      return Array.from(fams);
    });
    console.log('Loaded webfonts:', loadedFonts);
  }

  const outPng = path.join(OUT_DIR, v.name + '.png');
  await page.screenshot({ path: outPng, clip: { x: 0, y: 0, width: 2400, height: 3600 } });
  console.log('Rendered:', outPng);
}

await browser.close();
