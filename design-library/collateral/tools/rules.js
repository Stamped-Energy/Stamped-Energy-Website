// Runs inside the page. Returns [{page, level, rule, detail}]. "error" blocks the build, "look" asks for a human eye.
(() => {
  const out = [], kind = document.querySelector(".slide,.page,.canvas,.scene,.site").classList[0], doc = kind === "page", site = kind === "site", deck = kind === "slide", pages = [...document.querySelectorAll(".slide,.page,.canvas,.scene,.site")];
  const gallery = document.body.hasAttribute("data-gallery");
  const SIZES = doc ? [8, 9, 10, 12, 14, 18, 24, 32, 44, 64].map(p => p * 4 / 3) : site ? [12, 14, 16, 18, 20, 24, 28, 32, 40, 48, 56, 64, 80, 96, 128, 160] : [20, 24, 28, 32, 40, 48, 64, 80, 96, 128, 160, 200, 240, 320];
  const PALETTE = "FFFFFF F6F6F7 EEEFF1 0B0E11 3F4246 5C6168 9BA0A6 D6D8DC E6E8EB F75440 C2361F FFF2F0 FBB4AB".split(" ");
  const web = document.body.dataset.surface === "website"; if (web) PALETTE.push("475569", "334155", "E5E7EB", "D1D5DB");   // a still of stamped.work keeps the live site's own values
  const FONTS = ["Hanken Grotesk", "DM Sans", "Azeret Mono"];
  const rgb = s => { const m = s?.match(/rgba?\(([^)]+)\)/); if (!m) return null; const [r, g, b, a = 1] = m[1].split(/[ ,/]+/).map(Number); return { r, g, b, a }; };
  const hex = c => [c.r, c.g, c.b].map(v => Math.round(v).toString(16).padStart(2, "0")).join("").toUpperCase();
  const lum = c => { const f = v => (v /= 255) <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; return .2126 * f(c.r) + .7152 * f(c.g) + .0722 * f(c.b); };
  const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + .05) / (y + .05); };
  const ground = el => { for (let e = el; e; e = e.parentElement) { const c = rgb(getComputedStyle(e).backgroundColor); if (c && c.a > .5) return c; } return { r: 255, g: 255, b: 255, a: 1 }; };
  const short = s => s.trim().replace(/\s+/g, " ").slice(0, 60);
  for (const f of FONTS) if (![...document.fonts].some(x => x.family.replace(/["']/g, "") === f && x.status === "loaded") && document.body.innerHTML.length) { if (f !== "Azeret Mono" || document.querySelector(".mono,.src")) out.push({ page: 0, level: "error", rule: "font", detail: `${f} did not load` }); }
  pages.forEach((pg, i) => {
    const page = i + 1, seen = new Set(), add = (level, rule, detail) => { const k = rule + detail; if (!seen.has(k)) { seen.add(k); out.push({ page, level, rule, detail }); } };
    const box = pg.getBoundingClientRect(), foot = pg.querySelector(":scope > .foot")?.getBoundingClientRect(), texts = [];
    let svgDrawn = false; const colour = (c, what) => { if (c && c.a > .05 && !PALETTE.includes(hex(c)) && !(svgDrawn)) add("error", "palette", `${what} uses #${hex(c)}, which is not a Stamped colour`); };
    // A shape drawn on the page is an invented object. Real ones come from stamped: drawings, charts or an image file. Plain leader lines are fine.
    for (const s of pg.querySelectorAll("svg")) if (!s.closest("st-chart,[data-drawing]") && (s.querySelector("rect,circle,ellipse,polygon") || s.querySelectorAll("path,line,polyline").length > 8 || [...s.querySelectorAll("path")].some(q => /z/i.test(q.getAttribute("d") || "")))) add("error", "drawn by hand", "a picture made of basic shapes looks generic: use a stamped: drawing, a chart, or the client's own drawing as an image");
    for (const el of pg.querySelectorAll("*")) {
      if (el.closest(".notes")) continue; svgDrawn = !!el.closest?.("[data-drawing]"); const cs = getComputedStyle(el); if (cs.display === "none") continue;
      if (el.tagName === "ST-CHART") { if (el.hasAttribute("error")) add("error", "chart", el.getAttribute("error")); if (!el.hasAttribute("alt")) add("error", "alt", "a chart has no alt text"); }
      if (el.tagName === "IMG" && !el.complete | el.naturalWidth === 0) add("error", "image", "an image did not load");
      if (el.tagName === "IMG" && !el.hasAttribute("alt")) add("error", "alt", "an image has no alt attribute");
      const svg = el instanceof SVGElement;
      if (!svg) {
        const bg = rgb(cs.backgroundColor); colour(bg, el.className || el.tagName.toLowerCase());
        if (/gradient/.test(cs.backgroundImage)) add("error", "gradient", "gradients are not used");
        if (cs.boxShadow !== "none") add("error", "shadow", "shadows are not used");
        const L = parseFloat(cs.borderLeftWidth), R = parseFloat(cs.borderRightWidth); if ((L > 1.5 && !R) || (R > 1.5 && !L)) add("error", "stripe", `one-edge stripe on ${el.className || el.tagName.toLowerCase()}`);
        for (const s of ["Top", "Left"]) if (parseFloat(cs[`border${s}Width`])) colour(rgb(cs[`border${s}Color`]), "a border");
        const pushed = el.querySelector(":scope > [data-push]"); if (!pushed && el.scrollWidth > el.clientWidth + 2 && el.clientWidth && cs.display !== "inline") add("error", "cut off", `"${short(el.textContent)}" is wider than its box`);
        if (!pushed && el.scrollHeight > el.clientHeight + Math.max(4, .3 * Math.max(parseFloat(cs.fontSize), ...[...el.querySelectorAll("h1,h2,h3,.big,.name,.f5,.f4,.f3")].map(q => parseFloat(getComputedStyle(q).fontSize) || 0))) && !el.matches("h1,h2,h3,.head,.big") && el.clientHeight && cs.display !== "inline" && el.children.length) add("error", "cut off", `content is ${el.scrollHeight - el.clientHeight}px taller than its box: "${short(el.textContent)}"`);
      } else if (el.tagName !== "svg" && !el.closest("img")) { for (const k of el.tagName === "line" ? ["stroke"] : ["fill", "stroke"]) if (cs[k] !== "none") colour(rgb(cs[k]), "a chart mark"); }
      for (const n of el.childNodes) {
        if (n.nodeType !== 3 || !n.data.trim()) continue;
        const drawn = svg && el.closest("[data-drawing]"), size = drawn ? parseFloat(cs.fontSize) * drawn.getScreenCTM().a : parseFloat(cs.fontSize), c = rgb(svg ? cs.fill : cs.color), bg = ground(svg ? el.closest("st-chart") || el : el), s = short(n.data);
        if (drawn) { if (size < (doc ? 8 : 13)) add("error", "type size", `"${s}" inside the drawing comes out at ${size.toFixed(0)}px; make the drawing bigger`); } else if (web ? size < 13 : !SIZES.some(x => Math.abs(x - size) < .3)) add("error", "type size", `"${s}" is ${!doc ? size + "px" : (size * .75).toFixed(1) + "pt"}, off the scale`);
        if (!FONTS.includes(cs.fontFamily.split(",")[0].replace(/["']/g, "").trim())) add("error", "font", `"${s}" is set in ${cs.fontFamily.split(",")[0]}`);
        if (cs.textTransform === "uppercase" || (/^[A-Z][A-Z .·&-]{9,}$/.test(n.data.trim()))) add("error", "capitals", `"${s}" is in capitals; use sentence case`);
        if (!svg) colour(c, `"${s}"`);
        const least = window.FORMATS?.[pg.dataset.format]?.min; if (least && size < least - .3) add("error", "type size", `"${s}" is ${size}px; ${pg.dataset.format} needs ${least}px or more`);
        const inBar = svg && el.tagName === "text" && cs.fill === "rgb(255, 255, 255)";
        if (!inBar) {
          const need = size >= 24 || (size >= 18.6 && cs.fontWeight >= 700) ? 3 : 4.5, r = ratio(c, bg), button = el.classList.contains("go");
          if (r < need && !button) add("error", "contrast", `"${s}" is ${r.toFixed(1)}:1 and needs ${need}:1`);
          if (!drawn && hex(bg) === "0B0E11" && ["F75440", "C2361F"].includes(hex(c))) add("error", "orange on black", `"${s}"`);
        }
        const rg = document.createRange(); rg.selectNodeContents(n);
        for (const q of rg.getClientRects()) if (q.width > 1) texts.push({ l: q.left, r: q.right, t: q.top + q.height * .2, b: q.bottom - q.height * .2, s, el, svg });
      }
    }
    const m = deck || kind === "scene" ? 60 : site ? 12 : 40, fm = window.FORMATS?.[pg.dataset.format] || {};
    for (const t of texts) {
      if (t.l < box.left + m || t.r > box.right - m + 1 || t.t < box.top + 24 || t.b > box.bottom - 20) add("error", "margin", `"${t.s}" runs into the page edge`);
      if ((fm.top && t.t < box.top + fm.top) || (fm.bottom && t.b > box.bottom - fm.bottom)) add("error", "covered", `"${t.s}" is where ${pg.dataset.format} gets covered; see its note in formats.json`);
      if (foot && !t.el.closest(".foot") && t.b > foot.top - 4) add("error", "footer", `"${t.s}" runs into the footer`);
    }
    for (const im of pg.querySelectorAll('img[data-src*="icon/"]')) { const q = im.getBoundingClientRect(), big = Math.round(Math.max(q.width, q.height)); if (big > 65) add("error", "small figure", `${im.dataset.src} is ${big}px. It is an icon: 64px or smaller, beside words. For a picture use a large stamped:machine drawing or a chart`); }
    for (const im of pg.querySelectorAll("img[data-simple]")) add("look", "simple figure", `${im.dataset.src} is drawn from only a few shapes. Fine for a client's logo; a machine or part drawn this simply is never used`);
    for (const bx of pg.querySelectorAll(".panel,.plate,.sheet")) { const q = bx.getBoundingClientRect(); for (const e of bx.querySelectorAll("*")) { if (e.closest("st-chart") && e.tagName !== "ST-CHART") continue; const z = e.getBoundingClientRect(); if (z.height && z.width && (z.bottom > q.bottom + 2 || z.right > q.right + 2)) { add("error", "cut off", `"${short(e.textContent || e.tagName)}" hangs out of its ${bx.classList[0]}`); break; } } }
    for (let a = 0; a < texts.length; a++) for (let b = a + 1; b < texts.length; b++) { const p = texts[a], q = texts[b]; if (p.el === q.el) continue; if (Math.min(p.r, q.r) - Math.max(p.l, q.l) > 2 && Math.min(p.b, q.b) - Math.max(p.t, q.t) > 2) if (!p.el.closest("[data-drawing]") && !q.el.closest("[data-drawing]")) add("error", "overlap", `"${p.s}" and "${q.s}"`); }
    const words = pg.innerText, bans = [[/—/, "em dash"], [/Stamped Energy/, "the name is Stamped, without Energy"], [/₹-(scored|ranked)/, "write rupee-scored"], [/\b(seamless|robust|empower|leverag|unlock|revolutioni|game-chang|transformative|cutting-edge|world-class|intelligence layer|operating system)\w*/i, "banned word"], [/Live actions|Simulate mode/, "internal product name"], [/lorem ipsum/i, "filler text"], [/guarantee/i, "do not promise a saving"]];
    for (const [re, why] of bans) { const hit = words.match(re); if (hit) add("error", "words", `"${hit[0]}": ${why}`); }
    const holes = words.match(/\[[^\]\n]{2,300}\]/g); if (holes) add(gallery ? "look" : "error", "placeholder", holes.join(", "));
    const left = !gallery && words.match(/Northline|STP-NLF|made-up|Example (amounts|terms)|lot 2214|21:10 stop/i); if (left) add("error", "example left in", `"${left[0]}" comes from the starter`);
    if (pg.querySelector('st-chart[source="illustrative"]') && !/illustrative|example/i.test(words)) add("error", "honesty", "an illustrative chart must say Illustrative or Example on the same page");
    if (/less scrap|less downtime|lower energy costs|more orders on time/i.test(words) && /up to/i.test(words) && !/Seen across plants using Stamped\./.test(words)) add("error", "honesty", 'the outcome figures need "Seen across plants using Stamped." on the same page');
    if (pg.querySelectorAll('img[data-src*="mascot"]').length > 1) add("error", "mascot", "one mascot at most");
    if (pg.classList.contains("dark") && pg.querySelector('img[data-src*="mark"]')) add("error", "logo", "no logo on a dark page");
    for (const tb of pg.querySelectorAll("table:has(tr.total)")) {   // money must add up
      const val = tr => { const m = tr.querySelector("td.r")?.textContent.match(/₹\s*([\d,]+(?:\.\d+)?)/); return m ? +m[1].replace(/,/g, "") : null; };
      const total = val(tb.querySelector("tr.total")), sum = [...tb.querySelectorAll("tbody tr:not(.total,.subtotal)")].reduce((a, r) => a + (val(r) || 0), 0);
      if (total !== null && Math.abs(total - sum) > .5) add("error", "money", `the rows add up to ₹${sum.toLocaleString("en-IN")} but the total says ₹${total.toLocaleString("en-IN")}; give a subtotal row class="subtotal"`);
    }
    const count = words.trim().split(/\s+/).length; if (deck && count > 190) add("look", "words", `${count} words; most slides work under 120`);
  });
  if (deck) {
    const lay = pages.map(p => p.dataset.layout || "none"); lay.forEach((l, i) => { if (i && l === lay[i - 1]) out.push({ page: i + 1, level: "look", rule: "rhythm", detail: `same layout as the slide before (${l})` }); });
    const machines = document.querySelectorAll('img[data-src*="machine/"]').length; if (machines > 2 && !document.body.hasAttribute("data-gallery")) out.push({ page: 0, level: "look", rule: "machines", detail: `${machines} machine drawings; two is the most a deck should carry` });
  }
  return out;
})()
