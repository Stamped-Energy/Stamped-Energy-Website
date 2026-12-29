#!/usr/bin/env node
// Everything Stamped makes that is not the website or the product: find an idea, start a file, check it, export it.
//   node stamped.mjs ideas [words]                 list ways to show something, e.g. ideas "late defect"
//   node stamped.mjs chart [type]                  list the charts, or show the options and an example of one
//   node stamped.mjs show <pattern>                print a pattern to paste into your file
//   node stamped.mjs new <starter> <folder>/<name>.html [format...]   e.g. new print work/stall.html standee badge
//   node stamped.mjs build <file.html> [--draft]   check and export: HTML, PDF, pictures, report
//   node stamped.mjs film <file.html>              build, then make the video
//   node stamped.mjs art                           names of every machine, icon, drawing and mascot pose
//   node stamped.mjs formats                       sizes for posts, cards, posters and stalls
//   node stamped.mjs gallery                       rebuild every preview after changing the kit
// build writes <folder>/dist/<name>/ and exits with 1 when a rule is broken. --draft writes the files anyway and exits 0.
import fs from "node:fs"; import path from "node:path"; import { fileURLToPath, pathToFileURL } from "node:url"; import { open } from "./tools/browser.mjs"; import { machine, icon, drawing, mascot, names, MACHINES } from "./tools/art.mjs"; import { encode } from "./tools/film.mjs";
const KIT = path.dirname(fileURLToPath(import.meta.url)), [cmd, ...rest] = process.argv.slice(2), draft = rest.includes("--draft"), args = rest.filter(a => !a.startsWith("--"));
const MIME = { ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".webp": "image/webp", ".woff": "font/woff", ".woff2": "font/woff2" };
const fail = m => { console.error(m); process.exit(1); };

const FORMATS = JSON.parse(fs.readFileSync(path.join(KIT, "formats.json"), "utf8"));
async function load(ref, dir) {
  const art = ref.match(/^stamped:(machine|icon|mascot)\/([\w-]+)(?:\/(\w+))?$/);
  if (art) return { data: Buffer.from(art[1] === "machine" ? machine(art[2], art[3] || "light") : art[1] === "icon" ? icon(art[2], art[3]) : await mascot(art[2])), ext: ".svg" };
  const p = ref.startsWith("stamped:") ? path.join(KIT, ref.slice(8)) : path.resolve(dir, decodeURI(ref)); if (!fs.existsSync(p)) throw new Error(`Cannot find ${ref}`);
  return { data: fs.readFileSync(p), ext: path.extname(p).toLowerCase() };
}
const swap = async (s, re, fn) => { const out = []; let at = 0; for (const m of s.matchAll(re)) { out.push(s.slice(at, m.index), await fn(...m)); at = m.index + m[0].length; } return out.join("") + s.slice(at); };
const uri = async (ref, dir) => { const { data, ext } = await load(ref, dir); return `data:${MIME[ext] || "application/octet-stream"};base64,${data.toString("base64")}`; };
const local = r => !/^(data:|https?:|#)/.test(r);
async function pack(file) {
  const dir = path.dirname(file), css = (s, d) => swap(s, /url\(["']?([^"')]+)["']?\)/g, async (m, r) => local(r) ? `url("${await uri(r, d)}")` : m);
  let h = fs.readFileSync(file, "utf8"); if (/(?:src|href)="https?:[^"]+\.(?:css|js|png|jpe?g|svg|woff2?)/.test(h)) throw new Error("Links to files on the internet are not allowed; save them beside the page");
  h = await swap(h, /<link rel="stylesheet" href="([^"]+)">/g, async (_, r) => `<style>${await css((await load(r, dir)).data.toString(), dir)}</style>`);
  h = await swap(h, /<script src="([^"]+)"><\/script>/g, async (_, r) => `<script>${(await load(r, dir)).data}</script>`);
  h = await swap(h, /<img([^>]*?) src="stamped:drawing\/([\w-]+)"([^>]*)>/g, async (_, a, n, z) => drawing(n).replace("<svg ", `<svg role="img" aria-label="${((a + z).match(/alt="([^"]*)"/) || [])[1] || n}" `));
  h = await swap(h, /<img([^>]*?) src="([^"]+)"/g, async (m, a, r) => local(r) ? `<img${a} data-src="${r}" src="${await uri(r, dir)}"` : m);
  if (!/class="(canvas|scene)[ "]/.test(h)) return h;
  return h.replace("</head>", `<style>${Object.entries(FORMATS).map(([k, f]) => `[data-format=${k}]{width:${f.w}px;height:${f.h}px}`).join("")}</style></head>`);
}

const ALL = ".slide,.page,.canvas,.scene,.site";
async function build(b, file, film) {
  const name = path.basename(file, ".html"), out = path.join(path.dirname(path.resolve(file)), "dist", name), px = fs.readFileSync(path.join(KIT, "tools/pixels.js"), "utf8").replace(/^\/\/.*\n/, ""), rules = fs.readFileSync(path.join(KIT, "tools/rules.js"), "utf8");
  fs.mkdirSync(out, { recursive: true }); for (const f of fs.readdirSync(out)) if (/\.(png|pdf|jpg|webm|mp4)$/.test(f)) fs.rmSync(path.join(out, f));
  const html = path.join(out, name + ".html"); fs.writeFileSync(html, await pack(path.resolve(file)));
  await b.size(1920, 1080, 1); await b.go(pathToFileURL(html).href + "?all"); await b.run("window.FORMATS=" + JSON.stringify(FORMATS)); await b.run("window.stampedReady");
  await b.run("Promise.all([...document.images].map(i=>i.decode().catch(()=>{})))"); const settle = "new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))";
  const info = await b.run(`[...document.querySelectorAll("${ALL}")].map(e=>({kind:e.classList[0],format:e.dataset.format,layout:e.dataset.layout||"",orange:e.classList.contains("orange"),plan:!!e.querySelector("st-chart[type=plan]"),width:+e.dataset.width||0,secs:+e.dataset.seconds||4}))`), n = info.length; if (!n) throw new Error("No slide, page, canvas, scene or site section in " + file);
  for (const i of info) if (i.kind === "canvas" && !FORMATS[i.format]) throw new Error(`Unknown format "${i.format}". Choose from: ${Object.keys(FORMATS).join(", ")}`);
  const kind = info[0].kind, found = [], shots = []; await b.run("document.body.classList.add('capture')");
  const only = i => b.run(`document.querySelectorAll("${ALL}").forEach((e,j)=>e.style.display=j===${i}?'':'none');scrollTo(0,0);${settle}`), snap = async (f, w, h, scale = 1) => { const png = await b.shot({ x: 0, y: 0, width: w, height: h }); fs.writeFileSync(path.join(out, f), png); shots.push([f, w, h]); return png; };
  if (kind === "site") {
    for (const [tag, w] of info[0].width ? [["email", info[0].width], ["phone", 390]] : [["desktop", 1440], ["phone", 390]]) {
      await b.size(w, 900, 1); await b.run("window.stampedDraw?.();" + settle); found.push(...(await b.run(rules)).map(x => ({ ...x, page: tag }))); const h = Math.ceil(await b.run("document.documentElement.scrollHeight")); await b.size(w, h, 1); await b.run(settle); await snap(tag + ".png", w, h);
    }
  } else {
    if (kind === "scene") { await b.run("window.filmSettle?.()"); } found.push(...await b.run(rules));
    const groups = []; info.forEach((x, i) => { const k = x.kind === "canvas" ? x.format : x.kind; if (groups.at(-1)?.k !== k) groups.push({ k, x, ids: [] }); groups.at(-1).ids.push(i); });
    if (kind === "slide" || kind === "page") fs.writeFileSync(path.join(out, name + ".pdf"), await b.pdf(kind === "slide" ? { paperWidth: 20, paperHeight: 11.25 } : {}));
    for (const g of groups.filter(g => g.x.kind === "canvas")) {   // print formats come out at full size with bleed
      const f = FORMATS[g.k], mm = f.mm || [f.w * 25.4 / 96, f.h * 25.4 / 96], bl = f.bleed || 0, zoom = mm[0] / 25.4 * 96 / f.w, line = bl / 25.4 * 96 / zoom;
      await b.run(`{document.querySelectorAll("${ALL}").forEach((e,j)=>{const on=${JSON.stringify(g.ids)}.includes(j);e.style.display=on?'':'none';if(on){e.style.boxSizing='content-box';const c=getComputedStyle(e),p=['Left','Right','Top','Bottom'].map(k=>parseFloat(c['padding'+k]));e.style.width=${f.w}-p[0]-p[1]+'px';e.style.height=${f.h}-p[2]-p[3]-2+'px';e.style.border='${line}px solid '+c.backgroundColor}e.style.breakAfter='page'});const l=[...document.querySelectorAll("${ALL}")].filter(e=>e.style.display!=='none').at(-1);l.style.breakAfter='auto';document.body.style.zoom=${zoom}}${settle}`);
      await b.run(`{let s=document.getElementById('pg')||document.head.appendChild(Object.assign(document.createElement('style'),{id:'pg'}));s.textContent='@page{size:${mm[0] + 2 * bl}mm ${mm[1] + 2 * bl}mm;margin:0}'}`); const pdf = await b.pdf({ marginTop: 0, marginBottom: 0, marginLeft: 0, marginRight: 0 }), box = (pdf.toString('latin1').match(/\/MediaBox\s*\[\s*0 0 ([\d.]+) ([\d.]+)/) || []).slice(1).map(v => v / 72 * 25.4); if (Math.abs(box[0] - mm[0] - 2 * bl) > 1.5 || Math.abs(box[1] - mm[1] - 2 * bl) > 1.5) found.push({ page: g.ids[0] + 1, level: "error", rule: "pdf", detail: `${g.k} came out ${box.map(Math.round).join(" x ")} mm` }); fs.writeFileSync(path.join(out, `${groups.length > 1 ? name + "-" + g.k : name}.pdf`), pdf);
      const got = (pdf.toString("latin1").match(/\/Type\s*\/Page\b/g) || []).length; if (got !== g.ids.length) found.push({ page: g.ids[0] + 1, level: "error", rule: "pdf", detail: `${g.k} has ${g.ids.length} sections but its PDF has ${got} pages` });
      await b.run(`document.body.style.zoom='';document.querySelectorAll("${ALL}").forEach(e=>{for(const k of['width','height','border','boxSizing','breakAfter'])e.style[k]=''})`);
    }
    for (let i = 0; i < n; i++) {
      const x = info[i], f = FORMATS[x.format], [w, h] = x.kind === "page" ? [794, 1123] : f ? [f.w, f.h] : [1920, 1080], page = i + 1; await b.size(w, h, x.kind === "page" ? 2 : 1); await only(i); if (x.kind === "scene") await b.run(`filmSettle(${i})`);
      const png = await snap(`page-${String(page).padStart(2, "0")}${x.format && groups.length > 1 ? "-" + x.format : ""}.png`, w, h), r = await b.run(`(${px})("data:image/png;base64,${png.toString("base64")}")`), wide = x.kind !== "page";
      if (r.cool > .0004) found.push({ page, level: "error", rule: "palette", detail: "there is blue or green in a picture on this page" });
      if (["slide", "page"].includes(x.kind) && !x.orange && !/cover|statement|close|open/.test(x.layout)) {
        if (r.empty > (wide ? x.plan ? .2 : .13 : .17)) found.push({ page, level: r.empty > (wide ? .24 : .3) ? "error" : "look", rule: "empty area", detail: `${Math.round(r.empty * 100)}% of the page is one blank block, starting ${Math.round(r.at.x * 100)}% across and ${Math.round(r.at.y * 100)}% down` });
        if (r.hot > .1) found.push({ page, level: "look", rule: "orange", detail: `${Math.round(r.hot * 100)}% of the page is orange; it should mean "look here"` });
      }
    }
  }
  if (film && kind === "scene") { console.log("video: " + await encode(b, info, out, name, FORMATS[info[0].format] || { w: 1920, h: 1080 })); }
  // contact sheet: rows of equal height, so a card and a banner sit side by side without holes
  const G = 12, sheet = path.join(out, "sheet.html"), size = ([, w, h]) => kind === "site" ? [w > 900 ? 1000 : 260, h * (w > 900 ? 1000 : 260) / w] : kind === "canvas" ? (k => [w * k, h * k])(Math.min(420 / h, 900 / w)) : (k => [k, h * k / w])(kind === "page" ? 400 : 640), wide = kind === "canvas" ? 1900 : kind === "page" ? 1700 : 2000;
  let x = G, y = G, row = 0, sw = 0; const tiles = shots.map(s => { const [w, h] = size(s).map(Math.round); if (x > G && x + w + G > wide) { x = G; y += row + G; row = 0; } const t = `<img src="${s[0]}" style="position:absolute;left:${x}px;top:${y}px;width:${w}px;height:${h}px">`; x += w + G; row = Math.max(row, h); sw = Math.max(sw, x); return t; }), sh = y + row + G;
  fs.writeFileSync(sheet, `<body style="margin:0;background:#9BA0A6">${tiles.join("")}`); await b.size(sw, sh); await b.go(pathToFileURL(sheet).href); fs.writeFileSync(path.join(out, "sheet.jpg"), await b.shot({ x: 0, y: 0, width: sw, height: sh }, "jpeg")); fs.rmSync(sheet);
  for (const e of b.errors.splice(0)) found.push({ page: 0, level: "error", rule: "script", detail: e.split("\n")[0] });
  found.sort((x, y) => (x.page > y.page) - (x.page < y.page) || x.level.localeCompare(y.level)); const bad = found.filter(x => x.level === "error").length;
  const text = found.map(x => `${x.level === "error" ? "ERROR" : "look "}  ${x.page ? "page " + x.page : "whole file"}  ${x.rule}: ${x.detail}`).join("\n");
  const report = `${name}: ${n} ${kind === "site" ? "page" : kind === "canvas" ? "pictures" : kind + "s"}, ${bad} errors, ${found.length - bad} to look at\n${text}`; fs.writeFileSync(path.join(out, "report.txt"), report + "\n"); console.log(report + `\n-> ${out}\n`); return bad;
}

// Patterns: one <article> each, grouped by what you are trying to say.
const patterns = () => fs.readdirSync(path.join(KIT, "patterns")).filter(f => /^\d.*\.html$/.test(f)).flatMap(f => { const h = fs.readFileSync(path.join(KIT, "patterns", f), "utf8"), group = h.match(/<!-- (.+?) -->/)[1]; return [...h.matchAll(/<article ([^>]+)>\n([\s\S]*?)\n<\/article>/g)].map(m => ({ group, file: f, html: m[2], ...Object.fromEntries([...m[1].matchAll(/(\w+)="([^"]*)"/g)].map(a => [a[1], a[2]])) })); });
async function gallery(b) {
  const all = patterns(), dir = path.join(KIT, "patterns/dist"), prev = path.join(KIT, "previews"); fs.mkdirSync(path.join(prev, "patterns"), { recursive: true }); fs.mkdirSync(dir, { recursive: true }); let bad = 0;
  const page = (title, body) => `<!doctype html><html lang="en-GB"><head><meta charset="utf-8"><title>${title}</title><link rel="stylesheet" href="stamped:tokens.css"><link rel="stylesheet" href="stamped:parts.css"><link rel="stylesheet" href="stamped:deck.css"><script src="stamped:charts.js"></script></head><body data-gallery>${body}</body></html>`;
  fs.writeFileSync(path.join(dir, "patterns.html"), page("Patterns", all.map(p => `<section class="slide" data-layout="${p.id} open" style="padding-top:56px">${p.claim ? `<div class="head"><h2>${p.claim}</h2></div>` : ""}<div class="stage" style="gap:16px;grid-template-rows:minmax(0,1fr)">${p.html}</div><footer class="foot"><span style="margin:0">${p.name}${p.plain || /illustrative|example/i.test(p.html.replace(/source="illustrative"/g, "")) ? "" : ". Illustrative"}</span><span class="src">${p.id}</span></footer></section>`).join("\n")));
  bad += await build(b, path.join(dir, "patterns.html")); const from = path.join(dir, "dist/patterns");
  for (let i = 0; i < all.length; i++) { await b.size(960, 540, 1); await b.go(pathToFileURL(path.join(from, `page-${String(i + 1).padStart(2, "0")}.png`)).href); await b.run("document.images[0].style.cssText='width:960px;height:540px;position:fixed;left:0;top:0;margin:0';1"); fs.writeFileSync(path.join(prev, "patterns", all[i].id + ".jpg"), await b.shot({ x: 0, y: 0, width: 960, height: 540 }, "jpeg")); }
  const groups = [...new Set(all.map(p => p.group))];
  fs.writeFileSync(path.join(KIT, "patterns/README.md"), "# Patterns\n\nWays to show something, grouped by what you want to say. Made by `stamped.mjs gallery`; edit the HTML files, not this list. Pictures are in [`../previews/patterns/`](../previews/patterns/). Print one with `stamped.mjs show <id>`.\n" + groups.map(g => `\n## ${g}\n\n| Pattern | Says | Use it for | Not when |\n|---|---|---|---|\n` + all.filter(p => p.group === g).map(p => `| [\`${p.id}\`](../previews/patterns/${p.id}.jpg) | ${p.says} | ${p.use} | ${p.not} |`).join("\n") + "\n").join(""));
  const starters = fs.readdirSync(path.join(KIT, "starters")).filter(f => f.endsWith(".html")), queue = [...starters];
  const work = async c => { for (let f; (f = queue.shift());) { bad += await build(c, path.join(KIT, "starters", f)); fs.copyFileSync(path.join(KIT, "starters/dist", f.slice(0, -5), "sheet.jpg"), path.join(prev, f.slice(0, -5) + ".jpg")); } };
  const more = await Promise.all([open(), open()]); try { await Promise.all([b, ...more].map(work)); } finally { await Promise.all(more.map(c => c.close())); }
  // every drawing on one sheet, with the name to call it by
  const n = await names(), b64 = s => "data:image/svg+xml;base64," + Buffer.from(s).toString("base64"), cell = (src, name) => `<div><img src="${b64(src)}" alt=""><span>${name}</span></div>`; const mas = await Promise.all(n.mascot.map(async m => cell(await mascot(m), m)));
  fs.writeFileSync(path.join(dir, "art.html"), `<style>body{margin:0;padding:24px;width:1552px;background:#fff;font:14px Arial;color:#3F4246}h2{font:500 24px Arial;margin:24px 0 12px;color:#0B0E11}div.g{display:grid;gap:16px}div.g>div{text-align:center}img{width:100%;height:110px;object-fit:contain;display:block;margin-bottom:6px}.m img{height:200px}.d img{height:180px}</style><h2>stamped:machine</h2><div class="g m" style="grid-template-columns:repeat(6,1fr)">${n.machine.map(m => cell(machine(m, "light"), m)).join("")}</div><h2>stamped:icon</h2><div class="g" style="grid-template-columns:repeat(10,1fr)">${n.icon.map(m => cell(icon(m), m)).join("")}</div><h2>stamped:drawing</h2><div class="g d" style="grid-template-columns:repeat(3,1fr)">${n.drawing.map(m => cell(drawing(m), m)).join("")}</div><h2>stamped:mascot</h2><div class="g" style="grid-template-columns:repeat(12,1fr)">${mas.join("")}</div>`);
  await b.size(1600, 900, 1); await b.go(pathToFileURL(path.join(dir, "art.html")).href); await b.run("Promise.all([...document.images].map(i=>i.decode()))"); const ah = Math.ceil(await b.run("document.documentElement.scrollHeight")); await b.size(1600, ah, 1); fs.writeFileSync(path.join(prev, "art.jpg"), await b.shot({ x: 0, y: 0, width: 1600, height: ah }, "jpeg"));
  const esc = s => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
  fs.writeFileSync(path.join(prev, "index.html"), `<!doctype html><html lang="en-GB"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Stamped design ideas</title><!-- Made by stamped.mjs gallery. Do not edit. --><style>@font-face{font-family:H;src:url(../fonts/HankenGrotesk.woff)}@font-face{font-family:D;src:url(../fonts/DMSans.woff);font-weight:100 1000}*{box-sizing:border-box}body{margin:0;padding:40px 48px;font:16px/1.45 D,Arial;color:#3F4246;background:#fff}h1,h2,h3{font-family:H,Arial;font-weight:500;color:#0B0E11;letter-spacing:-.02em}h1{font-size:48px;margin:0 0 8px;line-height:1.05}h2{font-size:32px;margin:64px 0 20px}h3{font-size:20px;margin:12px 0 4px}input{font:20px D,Arial;padding:14px 16px;width:min(560px,100%);border:1px solid #0B0E11;margin-top:20px;border-radius:0}input:focus,button:focus-visible,a:focus-visible{outline:3px solid #F75440;outline-offset:2px}.g{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(340px,100%),1fr));gap:36px 28px}.g img{width:100%;display:block;border:1px solid #D6D8DC;aspect-ratio:16/9;object-fit:cover;object-position:top}p{margin:0 0 6px}.q{color:#5C6168}button{font:500 15px D,Arial;padding:8px 14px;border:1px solid #D6D8DC;background:#fff;color:#0B0E11;cursor:pointer}button:hover{border-color:#0B0E11}[hidden]{display:none!important}@media(max-width:600px){body{padding:24px 20px}h1{font-size:32px}}</style><h1>What do you want to say?</h1><p>${all.length} patterns and ${starters.length} starters. Click a picture to enlarge it.</p><input id="q" aria-label="Search patterns" placeholder="Search: scrap, trust, price, phone">${groups.map(g => `<section><h2>${esc(g)}</h2><div class="g">${all.filter(p => p.group === g).map(p => `<article data-s="${esc([p.id, p.find || "", p.name, p.claim || "", p.says, p.use, g, p.html.replace(/data='[^']*'|<[^>]*?alt="([^"]*)"[^>]*>|<[^>]+>/g, " $1 ")].join(" ").toLowerCase().replace(/\s+/g, " "))}"><a href="patterns/${p.id}.jpg"><img loading="lazy" src="patterns/${p.id}.jpg" alt="${esc(p.name)}"></a><h3>${esc(p.name)}</h3><p>${esc(p.says)}. ${esc(p.use)}.</p><p class="q">Not when: ${esc(p.not)}.</p><button data-h="${esc(p.html)}">Copy ${p.id}</button></article>`).join("")}</div></section>`).join("")}<section><h2>Starters</h2><div class="g">${starters.map(f => f.slice(0, -5)).map(f => `<article data-s="starter ${f}"><a href="${f}.jpg"><img loading="lazy" src="${f}.jpg" alt="${f} starter"></a><h3>new ${f}</h3></article>`).join("")}</div></section><section><h2>Drawings</h2><a href="art.jpg"><img src="art.jpg" alt="Every machine, icon, drawing and mascot pose with its name" style="width:100%"></a></section><script>q.oninput=()=>{const w=q.value.toLowerCase().split(/\\s+/).filter(Boolean);document.querySelectorAll("article").forEach(a=>a.hidden=!w.every(x=>a.dataset.s.includes(x)));document.querySelectorAll("section").forEach(s=>s.hidden=w.length>0&&!s.querySelector("article:not([hidden])"))};document.onclick=e=>{const b=e.target.closest("button");if(b){navigator.clipboard.writeText(b.dataset.h).then(()=>{const t=b.textContent;b.textContent="Copied";setTimeout(()=>b.textContent=t,1200)})}}</script></html>`);
  return bad;
}

if (cmd === "new") {
  const [kind, to, ...only] = args, src = path.join(KIT, "starters", `${kind}.html`); if (!kind || !to || !fs.existsSync(src)) fail(`Usage: stamped.mjs new <${fs.readdirSync(path.join(KIT, "starters")).filter(f => f.endsWith(".html")).map(f => f.slice(0, -5)).join("|")}> <folder>/<name>.html`);
  if (fs.existsSync(to)) fail(`${to} already exists`); fs.mkdirSync(path.dirname(path.resolve(to)), { recursive: true }); let t = fs.readFileSync(src, "utf8").replace(" data-gallery", "");
  if (only.length) { const has = new Set([...t.matchAll(/data-format="([^"]+)"/g)].map(m => m[1])), odd = only.find(f => !has.has(f)); if (odd) fail(`${kind} has no "${odd}". It has: ${[...has].join(", ")}`); t = t.replace(/(?:<!--(?:(?!-->)[\s\S])*-->\n)?<section class="canvas[^>]*data-format="([^"]+)"[\s\S]*?<\/section>\n/g, (m, f) => only.includes(f) ? m : ""); }
  fs.writeFileSync(to, t); console.log(`Made ${to}. The words in it are examples: take yours from the copy guide. Edit it, then: node "${path.relative(process.cwd(), path.join(KIT, "stamped.mjs"))}" build "${to}"`);
} else if ((cmd === "build" || cmd === "film") && args.length) {
  const b = await open(); let bad = 0; try { for (const f of args) bad += await build(b, f, cmd === "film"); } catch (e) { bad = 1; console.error(e.message); } finally { await b.close(); } process.exit(bad && !draft ? 1 : 0);
} else if (cmd === "gallery") { const b = await open(); let bad = 1; try { bad = await gallery(b); } finally { await b.close(); } process.exit(bad ? 1 : 0);
} else if (cmd === "ideas") {
  const stem = w => w.toLowerCase().replace(/(ing|ed|es|s)$/, ""), q = [...new Set(args.join(" ").split(/\W+/).filter(w => w.length > 2 && !/^(the|for|and|our|their|your|how|what|when|why|with|from|that|this|show|into|are|was|has|have|its|they|wait|time)$/i.test(w)).map(stem))], hit = patterns().map(p => ({ p, n: q.filter(w => ` ${p.id} ${p.find || ""} ${p.name} ${p.claim || ""} ${p.says} ${p.use} ${p.group}`.toLowerCase().includes(" " + w)).length * 3 + q.filter(w => p.html.toLowerCase().includes(" " + w)).length })).filter(x => !q.length || x.n).sort((a, b) => b.n - a.n);
  if (!hit.length) console.log("Nothing matches those words. Run it with no words to see all of them."); let g; for (const { p } of q.length ? hit.filter(x => x.n >= hit[0].n / 2).slice(0, 8) : hit) { if (!q.length && p.group !== g) console.log("\n" + (g = p.group)); console.log(`  ${p.id.padEnd(16)}${p.says}. Use: ${p.use}. Not when: ${p.not}.`); }
} else if (cmd === "show" && args.length) { for (const id of args) { const p = patterns().find(x => x.id === id); if (!p) fail(`No pattern "${id}". Run: ideas`); console.log(`<!-- ${p.name}: ${p.says}. Picture: previews/patterns/${id}.jpg${p.claim ? `\n     Give it a title that states the finding, such as: ${p.claim}` : ""} -->\n${p.html}\n`); }
} else if (cmd === "art") { const lib = path.resolve(KIT, "../machines/anatomy"); for (const [k, v] of Object.entries(await names())) if (k === "machine") { console.log("stamped:machine/<name>/light or /dark. Crop with style=\"object-view-box:inset(...)\", and name the orange part correctly:"); for (const m of v) console.log(`  ${m.padEnd(19)}${MACHINES[m][1].padEnd(18)}${MACHINES[m][0]}`); console.log(""); } else console.log(`stamped:${k}/<name>${{ machine: "/light or /dark", icon: "  (add /focus, /quiet or /dark)" }[k] || ""}\n  ${v.join(" ")}\n`);
} else if (cmd === "chart") {
  const src = fs.readFileSync(path.join(KIT, "charts.js"), "utf8"), all = [...src.matchAll(/^    \/\/ (\{.*)\n    (\w+)\(p, d\)/gm)], html = patterns();
  if (!args.length) for (const [, c, n] of all) console.log("  " + n.padEnd(11) + (c.split("}  ")[1] || c)); for (const a of args) { const m = all.find(x => x[2] === a); if (!m) fail(`No chart "${a}". Charts: ${all.map(x => x[2]).join(", ")}`); const ex = html.map(p => p.html.match(new RegExp(`<st-chart[^>]*type="${a}"[\\s\\S]*?</st-chart>`))?.[0]).find(Boolean); console.log(a + "\n  " + m[1] + (ex ? "\n\n" + ex : "") + "\n"); }
} else if (cmd === "formats") { for (const [k, f] of Object.entries(FORMATS)) console.log(`  ${k.padEnd(17)}${f.for.padEnd(8)}${(f.mm ? f.mm.join(" x ") + " mm" : f.w + " x " + f.h + " px").padEnd(16)}${f.note}`);
} else fail(fs.readFileSync(fileURLToPath(import.meta.url), "utf8").split("\n").slice(1, 12).map(l => l.replace(/^\/\/ ?/, "")).join("\n"));
