#!/usr/bin/env node
// Make, check and export Stamped decks and documents.
//   node design-library/collateral/stamped.mjs new <deck|proposal|note|case-study|one-pager> <folder>/<name>.html
//   node design-library/collateral/stamped.mjs build <file.html> [more.html] [--draft]
//   node design-library/collateral/stamped.mjs machines
// build writes <folder>/dist/<name>/: <name>.html (one self-contained file), <name>.pdf, page-01.png ..., sheet.jpg and report.txt.
// It stops with exit code 1 when a rule is broken. --draft still writes the files and exits 0.
import fs from "node:fs"; import path from "node:path"; import { fileURLToPath, pathToFileURL } from "node:url"; import { open } from "./tools/browser.mjs"; import { machine } from "./tools/art.mjs";
const KIT = path.dirname(fileURLToPath(import.meta.url)), [cmd, ...rest] = process.argv.slice(2), draft = rest.includes("--draft"), args = rest.filter(a => !a.startsWith("--"));
const MIME = { ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".webp": "image/webp", ".woff": "font/woff", ".woff2": "font/woff2" };
const fail = m => { console.error(m); process.exit(1); };

function load(ref, dir) {
  if (ref.startsWith("stamped:machine/")) { const [, name, ground] = ref.split("/"); return { data: Buffer.from(machine(name, ground)), ext: ".svg" }; }
  const p = ref.startsWith("stamped:") ? path.join(KIT, ref.slice(8)) : path.resolve(dir, decodeURI(ref)); if (!fs.existsSync(p)) throw new Error(`Cannot find ${ref}`);
  return { data: fs.readFileSync(p), ext: path.extname(p).toLowerCase() };
}
const uri = (ref, dir) => { const { data, ext } = load(ref, dir); return `data:${MIME[ext] || "application/octet-stream"};base64,${data.toString("base64")}`; };
const local = r => !/^(data:|https?:|#)/.test(r);
function pack(file) {
  const dir = path.dirname(file), css = (s, d) => s.replace(/url\(["']?([^"')]+)["']?\)/g, (m, r) => local(r) ? `url("${uri(r, d)}")` : m);
  let h = fs.readFileSync(file, "utf8"); if (/(?:src|href)="https?:[^"]+\.(?:css|js|png|jpe?g|svg|woff2?)/.test(h)) throw new Error("Links to files on the internet are not allowed; save them beside the page");
  h = h.replace(/<link rel="stylesheet" href="([^"]+)">/g, (_, r) => `<style>${css(load(r, dir).data.toString(), dir)}</style>`).replace(/<script src="([^"]+)"><\/script>/g, (_, r) => `<script>${load(r, dir).data}</script>`);
  return h.replace(/<img([^>]*?) src="([^"]+)"/g, (m, a, r) => local(r) ? `<img${a} data-src="${r}" src="${uri(r, dir)}"` : m);
}

async function build(b, file) {
  const name = path.basename(file, ".html"), out = path.join(path.dirname(path.resolve(file)), "dist", name); fs.mkdirSync(out, { recursive: true });
  for (const f of fs.readdirSync(out)) if (/^page-\d+\.png$/.test(f)) fs.rmSync(path.join(out, f));
  const html = path.join(out, name + ".html"); fs.writeFileSync(html, pack(path.resolve(file)));
  const deck = /class="slide/.test(fs.readFileSync(file, "utf8")), [w, h] = deck ? [1920, 1080] : [794, 1123], scale = deck ? 1 : 2;
  await b.size(w, h, scale); await b.go(pathToFileURL(html).href + "?all"); await b.run("window.stampedReady"); await b.run("Promise.all([...document.images].map(i=>i.decode().catch(()=>{})))");
  const found = await b.run(fs.readFileSync(path.join(KIT, "tools/rules.js"), "utf8")), n = await b.run("document.querySelectorAll('.slide,.page').length"); if (!n) throw new Error("No .slide or .page in " + file);
  fs.writeFileSync(path.join(out, name + ".pdf"), await b.pdf(deck ? { paperWidth: 20, paperHeight: 11.25 } : {}));
  const px = fs.readFileSync(path.join(KIT, "tools/pixels.js"), "utf8").replace(/^\/\/.*\n/, "");
  await b.run("document.body.classList.add('capture')"); const thumbs = [];
  for (let i = 0; i < n; i++) {
    await b.run(`document.querySelectorAll('.slide,.page').forEach((e,j)=>e.style.display=j===${i}?'':'none');scrollTo(0,0);new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))`);
    const png = await b.shot({ x: 0, y: 0, width: w, height: h }), f = `page-${String(i + 1).padStart(2, "0")}.png`; fs.writeFileSync(path.join(out, f), png); thumbs.push(f);
    const r = await b.run(`(${px})("data:image/png;base64,${png.toString("base64")}",${deck})`), kind = await b.run(`(e=>e.classList.contains('orange')||/cover|statement|close/.test(e.dataset.layout||'')?'open':e.querySelector('st-chart[type=plan]')?'plan':'work')(document.querySelectorAll('.slide,.page')[${i}])`), page = i + 1;
    if (r.cool > .0004) found.push({ page, level: "error", rule: "palette", detail: "there is blue or green in a picture on this page" });
    if (kind === "work" && r.empty > (deck ? .13 : .17)) found.push({ page, level: r.empty > (deck ? .2 : .3) ? "error" : "look", rule: "empty area", detail: `${Math.round(r.empty * 100)}% of the page is one blank block, starting ${Math.round(r.at.x * 100)}% across and ${Math.round(r.at.y * 100)}% down` });
    if (kind === "work" && r.hot > .1) found.push({ page, level: "look", rule: "orange", detail: `${Math.round(r.hot * 100)}% of the page is orange; it should mean "look here"` });
  }
  const cols = deck ? 3 : 4, tw = deck ? 640 : 400, th = Math.round(tw * h / w), sheet = path.join(out, "sheet.html");
  fs.writeFileSync(sheet, `<body style="margin:0;background:#9BA0A6;display:grid;grid-template-columns:repeat(${cols},${tw}px);gap:12px;padding:12px;width:max-content">${thumbs.map(f => `<img src="${f}" style="width:${tw}px;height:${th}px">`).join("")}`);
  const sw = cols * (tw + 12) + 12, sh = Math.ceil(n / cols) * (th + 12) + 12; await b.size(sw, sh); await b.go(pathToFileURL(sheet).href); fs.writeFileSync(path.join(out, "sheet.jpg"), await b.shot({ x: 0, y: 0, width: sw, height: sh }, "jpeg")); fs.rmSync(sheet);
  for (const e of b.errors.splice(0)) found.push({ page: 0, level: "error", rule: "script", detail: e.split("\n")[0] });
  found.sort((x, y) => x.page - y.page || x.level.localeCompare(y.level)); const bad = found.filter(x => x.level === "error").length;
  const text = found.map(x => `${x.level === "error" ? "ERROR" : "look "}  ${x.page ? "page " + x.page : "whole file"}  ${x.rule}: ${x.detail}`).join("\n");
  const report = `${name}: ${n} pages, ${bad} errors, ${found.length - bad} to look at\n${text}`; fs.writeFileSync(path.join(out, "report.txt"), report + "\n"); console.log(report + `\n-> ${out}\n`); return bad;
}

if (cmd === "new") {
  const [kind, to] = args, src = path.join(KIT, "starters", `${kind}.html`); if (!kind || !to || !fs.existsSync(src)) fail(`Usage: stamped.mjs new <${fs.readdirSync(path.join(KIT, "starters")).filter(f => f.endsWith(".html")).map(f => f.slice(0, -5)).join("|")}> <folder>/<name>.html`);
  if (fs.existsSync(to)) fail(`${to} already exists`); fs.mkdirSync(path.dirname(path.resolve(to)), { recursive: true }); fs.writeFileSync(to, fs.readFileSync(src, "utf8").replace(" data-gallery", "")); console.log(`Made ${to}. Edit it, then: node "${path.relative(process.cwd(), path.join(KIT, "stamped.mjs"))}" build "${to}"`);
} else if (cmd === "build" && args.length) {
  const b = await open(); let bad = 0; try { for (const f of args) bad += await build(b, f); } catch (e) { bad = 1; console.error(e.message); } finally { await b.close(); } process.exit(bad && !draft ? 1 : 0);
} else if (cmd === "machines") { try { machine("", ""); } catch (e) { console.log(e.message.split("Machines: ")[1]); } } else fail(fs.readFileSync(fileURLToPath(import.meta.url), "utf8").split("\n").slice(1, 8).map(l => l.replace(/^\/\/ ?/, "")).join("\n"));
