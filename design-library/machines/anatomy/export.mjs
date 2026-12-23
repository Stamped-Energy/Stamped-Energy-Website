// Flatten the machine-anatomy SVGs into portable files (no CSS classes, no var(), no <style>) and render PNGs.
// Usage: node export.mjs [names...] [--all] [--no-halo] [--bg] [--white] [--out <dir>] [--tolerance <pct>]
import { chromePort } from "./scripts/chrome-port.mjs";
import { spawn } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { homedir, tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = dirname(fileURLToPath(import.meta.url));
const CARD = { light: "#FFFFFF", dark: "#0F1419" };
const DIFF_THRESHOLD = 8; // per-channel difference (0-255) below which a pixel counts as identical

function usage() {
  console.log(`Flatten machine-anatomy SVGs and render PNGs.

  node export.mjs [name ...] [options]

  name             figure folder names under figures/ (default: every figure with a <name>-light.svg)
  --all            also include folders starting with "_"
  --no-halo        drop the blurred halo shadows entirely (useful for Figma)
  --bg             add a full-viewBox background rect (#FFFFFF light, #0F1419 dark); default transparent
  --white          also write <name>-light-white@2x/4x.png on opaque #FFFFFF
  --check-sections report drawn elements outside any data-section (exit 1 if found); checks only, writes nothing
  --state sec=st   also write <name>-<theme>--<sec>-<st>.svg + 2x PNG with that section set to a state
                   (constraint|proposed|fault|improved|dimmed or a #hex); repeatable
  --state-sheet    write _states-<theme>.png: one cell per section set to "constraint", plus an all-normal cell
  --out <dir>      output folder (default: export/)
  --tolerance <n>  max % of differing pixels before failing (default 0.5)

Writes export/<name>/<name>-light.svg, <name>-dark.svg, PNGs at 2x and 4x, and export/index.html.`);
}

function parse(argv) {
  const options = { names: [], tolerance: 0.5, out: join(ROOT, "export") };
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === "--all") options.all = true;
    else if (arg === "--no-halo") options.noHalo = true;
    else if (arg === "--bg") options.bg = true;
    else if (arg === "--white") options.white = true;
    else if (arg === "--diff") options.diff = true;
    else if (arg === "--check-sections") options.checkSections = true;
    else if (arg === "--state-sheet") options.stateSheet = true;
    else if (arg === "--state") { const [sec, ...st] = String(argv[++i]).split("="); (options.stateArgs ||= []).push([sec, st.join("=")]); }
    else if (arg === "--out") options.out = resolve(argv[++i]);
    else if (arg === "--tolerance") options.tolerance = Number(argv[++i]);
    else if (arg === "--help" || arg === "-h") options.help = true;
    else options.names.push(arg);
  }
  return options;
}

// Same discovery order as scripts/capture.mjs.
function chromePath() {
  const candidates = [
    process.env.CHROME_PATH,
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    "/Applications/Chromium.app/Contents/MacOS/Chromium",
    "/usr/bin/google-chrome",
    "/usr/bin/google-chrome-stable",
    "/usr/bin/chromium",
    "/usr/bin/chromium-browser",
    "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
    "C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe",
    ...(process.env.LOCALAPPDATA ? [join(process.env.LOCALAPPDATA, "Google\\Chrome\\Application\\chrome.exe")] : []),
    "C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe",
    "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
  ].filter(Boolean);
  for (const base of [join(homedir(), "Library/Caches/ms-playwright"), join(homedir(), ".cache/ms-playwright"), join(homedir(), "AppData/Local/ms-playwright")]) {
    if (!existsSync(base)) continue;
    for (const dir of readdirSync(base).sort().reverse())
      for (const sub of ["chrome-mac-arm64/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing", "chrome-mac/Chromium.app/Contents/MacOS/Chromium", "chrome-linux64/chrome", "chrome-linux/chrome", "chrome-win/chrome.exe", "chromium-win64/chrome.exe"])
        candidates.push(join(base, dir, sub));
  }
  return candidates.find((path) => existsSync(path));
}

// ---- runs inside the page: flattens the standalone SVG document and returns the serialised result ----
function flattenInPage(opts) {
  const NS = "http://www.w3.org/2000/svg";
  const svg = document.documentElement;
  const off = document.createElementNS(NS, "style");
  off.textContent = "*{animation:none!important;transition:none!important}";
  svg.appendChild(off); // freezes the flow / pulse animations at their base state
  for (const [sec, state] of Object.entries(opts.states || {})) {
    for (const g of svg.querySelectorAll(`[data-section="${sec}"]`)) {
      if (state.startsWith("#")) { g.setAttribute("data-tint", ""); g.style.setProperty("--tint", state); }
      else g.setAttribute("data-state", state);
    }
  }
  const DRAWN = new Set(["path", "circle", "ellipse", "polygon", "polyline", "line", "rect", "text"]);
  const unsectioned = [];
  const sectionNames = [...new Set([...svg.querySelectorAll("[data-section]")].map((g) => g.getAttribute("data-section")))];

  const SHAPES = new Set(["path", "circle", "rect", "line", "polyline", "polygon", "ellipse"]);
  const TEXTS = new Set(["text", "tspan", "textPath"]);
  const DEFS = new Set(["defs", "clipPath", "mask", "symbol", "pattern", "marker", "linearGradient", "radialGradient", "filter"]);
  const num = (s) => String(parseFloat(parseFloat(s).toFixed(4)));
  const hex = (n) => Math.round(n).toString(16).padStart(2, "0");
  const color = (value) => {
    // rgb()/rgba()/color(srgb ...) -> { hex, a } ; anything else (none, url(), currentcolor) passes through
    const m = value.match(/^rgba?\(([^)]+)\)$/);
    if (m) {
      const p = m[1].split(/[ ,/]+/).filter(Boolean).map(Number);
      return { value: "#" + hex(p[0]) + hex(p[1]) + hex(p[2]), a: p.length > 3 ? p[3] : 1 };
    }
    const c = value.match(/^color\(srgb ([^)]+)\)$/);
    if (c) {
      const p = c[1].split(/[ /]+/).map(Number);
      return { value: "#" + hex(p[0] * 255) + hex(p[1] * 255) + hex(p[2] * 255), a: p.length > 3 ? p[3] : 1 };
    }
    return { value, a: 1 };
  };

  // Pass 1: read every computed style before touching anything (removing classes changes the cascade).
  const records = [];
  for (const el of [...svg.querySelectorAll("*")]) {
    const tag = el.localName;
    if (tag === "style") { records.push({ el, remove: true }); continue; }
    const inDefs = !!el.parentElement?.closest([...DEFS].join(","));
    const cs = getComputedStyle(el);
    const rec = { el, tag, attrs: {} };
    if (!inDefs && !DEFS.has(tag) && tag !== "title" && tag !== "desc" && tag !== "metadata" && (cs.display === "none" || cs.visibility === "hidden" || cs.visibility === "collapse")) {
      rec.remove = true; records.push(rec); continue;
    }
    const a = rec.attrs;
    const blur = /blur\(([\d.]+)px\)/.exec(cs.filter);
    if (blur) rec.blur = parseFloat(blur[1]);
    if (!inDefs && DRAWN.has(tag) && !blur && !el.closest("[data-section]")) unsectioned.push(tag + " " + (el.getAttribute("d") || el.textContent || "").slice(0, 40));
    if (SHAPES.has(tag) || TEXTS.has(tag)) {
      const fill = color(cs.fill);
      a.fill = fill.value;
      const fo = fill.a * parseFloat(cs.fillOpacity);
      if (fo < 1 && a.fill !== "none") a["fill-opacity"] = num(fo);
      if (cs.fillRule === "evenodd") a["fill-rule"] = "evenodd";
      const stroke = color(cs.stroke);
      if (stroke.value !== "none") {
        a.stroke = stroke.value;
        const so = stroke.a * parseFloat(cs.strokeOpacity);
        if (so < 1) a["stroke-opacity"] = num(so);
        a["stroke-width"] = num(cs.strokeWidth);
        if (cs.strokeLinecap !== "butt") a["stroke-linecap"] = cs.strokeLinecap;
        if (cs.strokeLinejoin !== "miter") a["stroke-linejoin"] = cs.strokeLinejoin;
        if (cs.strokeDasharray !== "none") a["stroke-dasharray"] = cs.strokeDasharray.split(/[ ,]+/).map(num).join(" ");
        if (parseFloat(cs.strokeDashoffset)) a["stroke-dashoffset"] = num(cs.strokeDashoffset);
        if (cs.strokeMiterlimit !== "4") a["stroke-miterlimit"] = cs.strokeMiterlimit;
      }
    }
    if (TEXTS.has(tag)) {
      a["font-family"] = cs.fontFamily;
      a["font-size"] = num(cs.fontSize);
      if (cs.fontWeight !== "400") a["font-weight"] = cs.fontWeight;
      if (cs.fontStyle !== "normal") a["font-style"] = cs.fontStyle;
      if (cs.letterSpacing !== "normal" && parseFloat(cs.letterSpacing)) a["letter-spacing"] = num(cs.letterSpacing);
      if (cs.textAnchor !== "start") a["text-anchor"] = cs.textAnchor;
      if (cs.dominantBaseline !== "auto") a["dominant-baseline"] = cs.dominantBaseline;
      if (cs.textTransform !== "none") rec.upper = cs.textTransform === "uppercase";
    }
    if (tag === "stop") {
      const stop = color(cs.stopColor);
      a["stop-color"] = stop.value;
      const o = stop.a * parseFloat(cs.stopOpacity);
      if (o < 1) a["stop-opacity"] = num(o);
    }
    if (parseFloat(cs.opacity) < 1) a.opacity = num(cs.opacity);
    if (cs.clipPath !== "none") a["clip-path"] = cs.clipPath.replace(/"/g, "");
    if (cs.mask !== "none" && cs.mask !== "") a.mask = cs.mask.replace(/"/g, "");
    if (cs.transform !== "none" && (rec.blur || !el.hasAttribute("transform"))) {
      const m = cs.transform.match(/^matrix\(([^)]+)\)$/);
      if (m) {
        const p = m[1].split(",").map(Number);
        a.transform = p[0] === 1 && p[1] === 0 && p[2] === 0 && p[3] === 1 ? `translate(${num(p[4])} ${num(p[5])})` : `matrix(${p.map(num).join(" ")})`;
      }
    }
    records.push(rec);
  }

  // Pass 2: write attributes, drop CSS-only ones.
  const vb = svg.viewBox.baseVal;
  const blurs = new Map();
  for (const rec of records) {
    const { el } = rec;
    if (rec.remove || (rec.blur && opts.noHalo)) { el.remove(); continue; }
    if (rec.blur) {
      if (!blurs.has(rec.blur)) blurs.set(rec.blur, "halo-blur-" + String(rec.blur).replace(".", "_"));
      rec.attrs.filter = `url(#${blurs.get(rec.blur)})`;
    }
    for (const [k, v] of Object.entries(rec.attrs)) el.setAttribute(k, v);
    for (const name of [...el.getAttributeNames()]) {
      if (name === "class" || name === "style" || name === "vector-effect" || name === "tabindex" || name === "focusable" || (name.startsWith("data-") && name !== "data-section")) el.removeAttribute(name);
    }
  }
  off.remove();
  for (const name of [...svg.getAttributeNames()]) {
    if (name === "class" || name === "style" || name.startsWith("data-")) svg.removeAttribute(name);
  }
  // Sections -> <g id>: merge adjacent runs of the same section (paint order is untouched), unique ids.
  const seen = {}, ids = {};
  for (const g of [...svg.querySelectorAll("g[data-section]")]) {
    if (!g.isConnected || !g.hasAttribute("data-section")) continue;
    const name = g.getAttribute("data-section");
    for (let next = g.nextElementSibling; next && next.localName === "g" && next.getAttribute("data-section") === name; next = g.nextElementSibling) {
      while (next.firstChild) g.appendChild(next.firstChild);
      next.remove();
    }
    seen[name] = (seen[name] || 0) + 1;
    const id = seen[name] === 1 ? name : name + "-" + seen[name];
    g.setAttribute("id", id);
    (ids[name] ||= []).push(id);
    g.removeAttribute("data-section");
  }
  svg.setAttribute("width", num(vb.width));
  svg.setAttribute("height", num(vb.height));

  if (blurs.size) {
    let defs = svg.querySelector("defs");
    if (!defs) {
      defs = document.createElementNS(NS, "defs");
      const before = [...svg.children].find((c) => c.localName !== "title" && c.localName !== "desc");
      svg.insertBefore(defs, before ?? null);
    }
    const pad = 80; // generous region; the blur never needs more than 3 sigma
    for (const [sigma, id] of blurs) {
      const filter = document.createElementNS(NS, "filter");
      for (const [k, v] of Object.entries({ id, filterUnits: "userSpaceOnUse", x: vb.x - pad, y: vb.y - pad, width: vb.width + 2 * pad, height: vb.height + 2 * pad, "color-interpolation-filters": "sRGB" })) filter.setAttribute(k, v);
      const fe = document.createElementNS(NS, "feGaussianBlur");
      fe.setAttribute("stdDeviation", sigma);
      filter.appendChild(fe);
      defs.appendChild(filter);
    }
  }
  if (opts.bg) {
    const rect = document.createElementNS(NS, "rect");
    for (const [k, v] of Object.entries({ x: vb.x, y: vb.y, width: vb.width, height: vb.height, fill: opts.bgColor })) rect.setAttribute(k, v);
    const first = [...svg.children].find((c) => !["title", "desc", "defs"].includes(c.localName));
    svg.insertBefore(rect, first ?? null);
  }
  return { svg: new XMLSerializer().serializeToString(svg), width: vb.width, height: vb.height, halos: blurs.size, unsectioned, sections: sectionNames.map((name) => ({ name, ids: ids[name] || [] })) };
}

// ---- runs inside a blank page: compares two PNGs (base64) ----
async function diffInPage(a, b, threshold, wantImage) {
  const load = (s) => new Promise((done, fail) => { const i = new Image(); i.onload = () => done(i); i.onerror = fail; i.src = "data:image/png;base64," + s; });
  const [ia, ib] = await Promise.all([load(a), load(b)]);
  if (ia.width !== ib.width || ia.height !== ib.height) return { error: `size mismatch ${ia.width}x${ia.height} vs ${ib.width}x${ib.height}` };
  const read = (img) => { const c = document.createElement("canvas"); c.width = img.width; c.height = img.height; const x = c.getContext("2d"); x.fillStyle = "#fff"; x.fillRect(0, 0, c.width, c.height); x.drawImage(img, 0, 0); /* composite: near-zero-alpha fringe pixels carry meaningless RGB */ return x.getImageData(0, 0, c.width, c.height).data; };
  const da = read(ia), db = read(ib);
  let differing = 0, max = 0;
  const out = wantImage ? new ImageData(ia.width, ia.height) : null;
  for (let i = 0; i < da.length; i += 4) {
    const d = Math.max(Math.abs(da[i] - db[i]), Math.abs(da[i + 1] - db[i + 1]), Math.abs(da[i + 2] - db[i + 2]), Math.abs(da[i + 3] - db[i + 3]));
    if (d > max) max = d;
    if (d > threshold) differing++;
    if (out) { const g = Math.round(da[i + 3] ? 235 : 255); out.data.set(d > threshold ? [255, 0, 255, 255] : d > 0 ? [255, 200, 0, 255] : [g, g, g, 255], i); }
  }
  let image;
  if (out) { const c = document.createElement("canvas"); c.width = ia.width; c.height = ia.height; c.getContext("2d").putImageData(out, 0, 0); image = c.toDataURL("image/png").split(",")[1]; }
  return { pixels: da.length / 4, differing, max, image };
}

// Contact grid of state renders (PNG base64 in, PNG base64 out).
async function sheetInPage(cells, w, h, bg, ink) {
  const cols = Math.min(3, cells.length), rows = Math.ceil(cells.length / cols), pad = 12, label = 22;
  const c = document.createElement("canvas");
  c.width = cols * (w + pad) + pad; c.height = rows * (h + label + pad) + pad;
  const x = c.getContext("2d");
  x.fillStyle = bg; x.fillRect(0, 0, c.width, c.height);
  x.font = "13px ui-monospace, Menlo, Consolas, monospace"; x.fillStyle = ink;
  for (const [i, cell] of cells.entries()) {
    const img = await new Promise((done) => { const m = new Image(); m.onload = () => done(m); m.src = "data:image/png;base64," + cell.png; });
    const ox = pad + (i % cols) * (w + pad), oy = pad + Math.floor(i / cols) * (h + label + pad);
    x.fillText(cell.label, ox, oy + 14);
    x.drawImage(img, ox, oy + label, w, h);
    x.strokeStyle = ink + "33"; x.strokeRect(ox + .5, oy + label + .5, w - 1, h - 1);
  }
  return c.toDataURL("image/png").split(",")[1];
}

async function main() {
  const options = parse(process.argv.slice(2));
  if (options.help) return usage(), process.exit(0);
  const figuresDir = join(ROOT, "figures");
  const wanted = options.names.length ? options.names : readdirSync(figuresDir).sort();
  const figures = wanted.filter((name) => (options.names.length || options.all || !name.startsWith("_")) && existsSync(join(figuresDir, name, `${name}-light.svg`)));
  if (!figures.length) { console.error("export: no figures with a <name>-light.svg found"); process.exit(1); }
  const binary = chromePath();
  if (!binary) { console.error("No Chrome found. Set CHROME_PATH to a Chrome or Chromium binary."); process.exit(1); }

  const profile = mkdtempSync(join(tmpdir(), "iso-export-"));
  const chrome = spawn(binary, [
    "--headless=new", ...(process.platform === "linux" ? ["--no-sandbox"] : []), ...(process.platform === "win32" ? ["--do-not-de-elevate"] : []),
    "--remote-debugging-port=0", `--user-data-dir=${profile}`, "--no-first-run", "--no-default-browser-check", "--hide-scrollbars",
    "--allow-file-access-from-files", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist", "about:blank",
  ]);
  const port = await chromePort(chrome, profile);
  const finish = (code) => { chrome.kill("SIGKILL"); try { rmSync(profile, { recursive: true, force: true }); } catch {} process.exit(code); };

  try {
    const target = await (await fetch(`http://127.0.0.1:${port}/json/new?about:blank`, { method: "PUT" })).json();
    const socket = new WebSocket(target.webSocketDebuggerUrl);
    let id = 0, loaded = () => {};
    const pending = new Map();
    socket.onmessage = (message) => {
      const data = JSON.parse(message.data);
      if (data.method === "Page.loadEventFired") loaded();
      if (data.id && pending.has(data.id)) { pending.get(data.id)(data); pending.delete(data.id); }
    };
    await new Promise((done) => (socket.onopen = done));
    const send = (method, params = {}) => new Promise((done, fail) => {
      const call = ++id;
      const timer = setTimeout(() => { pending.delete(call); fail(new Error(`Chrome did not answer ${method} within 60 s`)); }, 60000);
      pending.set(call, (data) => { clearTimeout(timer); data.error ? fail(new Error(`${method}: ${data.error.message}`)) : done(data.result); });
      socket.send(JSON.stringify({ id: call, method, params }));
    });
    const evaluate = async (expression) => {
      const r = await send("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true });
      if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description ?? r.exceptionDetails.text);
      return r.result.value;
    };
    const goto = async (url) => {
      const load = new Promise((done) => { loaded = done; setTimeout(done, 10000); });
      const nav = await send("Page.navigate", { url });
      if (nav.errorText) throw new Error(`Navigation failed: ${nav.errorText}`);
      await load;
    };
    await send("Page.enable");
    await send("Runtime.enable");

    // Render a file at width x height CSS px and device scale; bg null = transparent. freeze stops animations.
    const render = async (file, w, h, scale, bg, freeze = false) => {
      await send("Emulation.setDeviceMetricsOverride", { width: w, height: h, deviceScaleFactor: scale, mobile: false });
      const rgb = bg && { r: parseInt(bg.slice(1, 3), 16), g: parseInt(bg.slice(3, 5), 16), b: parseInt(bg.slice(5, 7), 16), a: 1 };
      await send("Emulation.setDefaultBackgroundColorOverride", { color: rgb ?? { r: 0, g: 0, b: 0, a: 0 } });
      await goto(pathToFileURL(file).href);
      if (freeze) await evaluate(`(()=>{const s=document.createElementNS("http://www.w3.org/2000/svg","style");s.textContent="*{animation:none!important;transition:none!important}";document.documentElement.appendChild(s)})()`);
      return (await send("Page.captureScreenshot", { format: "png" })).data;
    };

    let failures = 0, unsectionedFound = 0;
    const summary = [];
    for (const name of figures) {
      for (const theme of ["light", "dark"]) {
        const source = join(figuresDir, name, theme === "light" ? `${name}-light.svg` : `${name}.svg`);
        if (!existsSync(source)) { console.log(`${name} ${theme}: skipped (no ${source})`); continue; }
        const outDir = join(options.out, name);
        mkdirSync(outDir, { recursive: true });
        const base = join(outDir, `${name}-${theme}`);

        const flatten = async (states) => {
          await send("Emulation.setDeviceMetricsOverride", { width: 1000, height: 800, deviceScaleFactor: 1, mobile: false });
          await goto(pathToFileURL(source).href);
          return evaluate(`(${flattenInPage.toString()})(${JSON.stringify({ noHalo: !!options.noHalo, bg: !!options.bg, bgColor: CARD[theme], states })})`);
        };
        const flat = await flatten({});
        const loose = flat.unsectioned;
        if (loose.length) {
          console.log(`${name} ${theme}: ${options.checkSections ? "SECTION CHECK FAIL" : "warning"} · ${loose.length} drawn element(s) outside any data-section (e.g. ${loose.slice(0, 3).join(" | ")})`);
          if (options.checkSections) unsectionedFound++;
        } else if (options.checkSections) console.log(`${name} ${theme}: sections ok (${flat.sections.map((s) => s.name).join(", ")})`);
        if (options.checkSections) continue;
        if (theme === "light") writeFileSync(join(outDir, `${name}.sections.json`), JSON.stringify({ figure: name, sections: flat.sections }, null, 2) + "\n");
        writeFileSync(`${base}.svg`, `<?xml version="1.0" encoding="UTF-8"?>\n${flat.svg}\n`);

        const bad = ["var(", "class=", "<style", "data-", "vector-effect"].filter((needle) => flat.svg.includes(needle));
        const w = Math.ceil(flat.width), h = Math.ceil(flat.height);
        const [original, flatPng] = [await render(source, w, h, 2, CARD[theme], true), await render(`${base}.svg`, w, h, 2, CARD[theme])];
        await goto("about:blank");
        const diff = await evaluate(`(${diffInPage.toString()})(${JSON.stringify(original)},${JSON.stringify(flatPng)},${DIFF_THRESHOLD},${!!options.diff})`);
        if (diff.image) writeFileSync(join(outDir, `_diff-${theme}.png`), Buffer.from(diff.image, "base64"));
        const pct = diff.error ? NaN : (diff.differing / diff.pixels) * 100;
        const informational = options.noHalo || options.bg;
        const ok = bad.length === 0 && !diff.error && (informational || pct <= options.tolerance);
        if (!ok) failures++;
        console.log(`${name} ${theme}: ${ok ? "ok" : "FAIL"} · ${diff.error ?? `${pct.toFixed(3)}% pixels differ (>${DIFF_THRESHOLD}/255, max delta ${diff.max}, ${diff.pixels} px at 2x)`}${informational ? " [informational: halo/bg changed]" : ""} · halos ${flat.halos ? "kept" : "none"}${bad.length ? ` · LEFTOVER: ${bad.join(", ")}` : ""}`);

        for (const scale of [2, 4]) {
          writeFileSync(`${base}@${scale}x.png`, Buffer.from(await render(`${base}.svg`, w, h, scale, options.bg ? CARD[theme] : null), "base64"));
          if (options.white && theme === "light") writeFileSync(`${base}-white@${scale}x.png`, Buffer.from(await render(`${base}.svg`, w, h, scale, "#FFFFFF"), "base64"));
        }
        summary.push({ name, theme, pct });

        // State variants: apply the state in the source page, flatten, write svg + 2x PNG.
        const variant = async (states, file, png) => {
          const f = await flatten(states);
          writeFileSync(file, `<?xml version="1.0" encoding="UTF-8"?>\n${f.svg}\n`);
          return png ? await render(file, w, h, png, options.bg ? CARD[theme] : null) : null;
        };
        const known = new Set(flat.sections.map((s) => s.name));
        for (const [sec, st] of options.stateArgs ?? []) {
          if (!known.has(sec)) { console.log(`${name} ${theme}: no section "${sec}" (have: ${[...known].join(", ") || "none"})`); continue; }
          const file = `${base}--${sec}-${st.replace("#", "")}.svg`;
          writeFileSync(file.replace(/\.svg$/, "@2x.png"), Buffer.from(await variant({ [sec]: st }, file, 2), "base64"));
          console.log(`  wrote ${file}`);
        }
        if (options.stateSheet && known.size) {
          const cells = [{ label: "normal", png: await render(`${base}.svg`, w, h, 1, CARD[theme]) }];
          const tmp = join(profile, "state.svg");
          for (const sec of known) cells.push({ label: `${sec} = constraint`, png: await variant({ [sec]: "constraint" }, tmp, 1).then(() => render(tmp, w, h, 1, CARD[theme])) });
          await goto("about:blank");
          const sheet = await evaluate(`(${sheetInPage.toString()})(${JSON.stringify(cells)},${w},${h},${JSON.stringify(CARD[theme])},${JSON.stringify(theme === "light" ? "#18181a" : "#cfd6dd")})`);
          writeFileSync(join(outDir, `_states-${theme}.png`), Buffer.from(sheet, "base64"));
        }
      }
    }
    if (options.checkSections) {
      console.log(unsectionedFound ? `${unsectionedFound} figure/theme(s) have unsectioned drawn elements` : "all drawn elements are inside a section");
      socket.close();
      return finish(unsectionedFound ? 1 : 0);
    }
    writeIndex(options.out);
    console.log(`wrote ${options.out}${failures ? ` · ${failures} FAILED` : " · all passed"}`);
    socket.close();
    finish(failures ? 1 : 0);
  } catch (error) {
    console.error(error);
    finish(1);
  }
}

function sectionLine(out, name) {
  const file = join(out, name, `${name}.sections.json`);
  if (!existsSync(file)) return "";
  const names = JSON.parse(readFileSync(file, "utf8")).sections.map((s) => s.name);
  return `<p class="sections">sections: ${names.length ? names.join(" · ") : "none"}</p>`;
}

// Contact sheet: every exported figure, light and dark side by side, with file links.
function writeIndex(out) {
  const names = readdirSync(out, { withFileTypes: true }).filter((d) => d.isDirectory() && existsSync(join(out, d.name, `${d.name}-light.svg`))).map((d) => d.name).sort();
  const cell = (name, theme) => {
    const files = readdirSync(join(out, name)).filter((f) => f.startsWith(`${name}-${theme}`)).sort();
    if (!files.length) return `<div class="cell"></div>`;
    const links = files.map((f) => `<a href="${name}/${f}">${f.slice(name.length + 1)}</a>`).join(" · ");
    return `<div class="cell ${theme}"><img src="${name}/${name}-${theme}.svg" alt="${name} ${theme}"><p>${links}</p></div>`;
  };
  const html = `<!doctype html><meta charset="utf-8"><title>Machine anatomy exports</title>
<style>body{margin:0;padding:32px;background:#e9e9e6;font:13px/1.5 ui-sans-serif,system-ui,sans-serif;color:#18181a}h1{font-size:18px}h2{font:600 13px ui-monospace,Menlo,Consolas,monospace;margin:28px 0 8px}
.row{display:grid;grid-template-columns:1fr 1fr;gap:16px}.cell{padding:16px;border:1px solid #0002}.cell.light{background:#fff}.cell.dark{background:#0F1419;color:#cfd6dd}.cell.dark a{color:#8ab4ff}
img{display:block;width:100%;height:auto}p{margin:10px 0 0;font:11px ui-monospace,Menlo,Consolas,monospace;word-break:break-all}a{color:#3e63dd}</style>
<h1>Machine anatomy exports</h1>
${names.map((n) => `<h2>${n}</h2>${sectionLine(out, n)}<div class="row">${cell(n, "light")}${cell(n, "dark")}</div>`).join("\n")}
`;
  writeFileSync(join(out, "index.html"), html);
}

if (typeof WebSocket === "undefined" && !process.execArgv.includes("--experimental-websocket")) {
  const child = spawn(process.execPath, ["--experimental-websocket", ...process.argv.slice(1)], { stdio: "inherit" });
  child.on("exit", (code) => process.exit(code ?? 1));
} else {
  await main();
}
