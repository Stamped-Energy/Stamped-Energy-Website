// Draws the pictures of the Faridabad note in the site's own type and colours.
//   node scripts/article-figures.mjs [site address]
// The site must be running, because the pictures use its fonts.
// Sheets are 860 wide and no lettering is under 30, so it still reads at about 12px on a phone.
import { spawn } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { join } from "node:path";

const sharp = createRequire(import.meta.url)("sharp");
const [, , site = "http://localhost:3001"] = process.argv;
const OUT = "public/blog/floor-note";
mkdirSync(OUT, { recursive: true });

const INK = "#0B0E11", HOT = "#F75440", SOFT = "#475569", PLATE = "#F6F6F7", LINE = "#D5D9DE";
const text = (x, y, s, { size = 38, fill = INK, anchor = "start", weight = 500 } = {}) => `<text x="${x}" y="${y}" font-size="${size}" fill="${fill}" text-anchor="${anchor}" font-weight="${weight}" letter-spacing="${-size * 0.02}">${s}</text>`;
const rect = (x, y, w, h, fill, r = 0, extra = "") => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" ${extra}/>`;
const line = (x0, y0, x1, y1, stroke = LINE, w = 2, extra = "") => `<path d="M${x0} ${y0}L${x1} ${y1}" stroke="${stroke}" stroke-width="${w}" fill="none" ${extra}/>`;
const sheet = (w, h, title, body) => ({ w, h, svg: `${rect(0, 0, w, h, PLATE)}${text(70, 108, title, { size: 48 })}${body}` });

function hotIdle() {
  const x = (hour) => 70 + (hour / 8) * 720;
  const row = (y, name) => text(70, y - 26, name, { size: 38 });
  const temp = [[0, 0.9], [0.7, 0.16], [2.2, 0.13], [2.6, 0.2], [4.7, 0.15], [5, 0.15], [7, 0.12], [8, 0.15]];
  const [ty, th] = [270, 170];
  const path = temp.map(([h, v], i) => (i ? `L${x(h)} ${ty + v * th}` : `M${x(h)} ${ty + v * th}`)).join("");
  return sheet(860, 860, "The furnace waited two hours", `
    ${rect(x(2.6), 262, x(4.9) - x(2.6), 418, "#FDE3DF")}
    ${row(254, "Furnace temperature")}
    <path d="${path}" stroke="${INK}" stroke-width="7" fill="none" stroke-linejoin="round" stroke-linecap="round"/>
    <path d="M${x(2.6)} ${ty + 0.2 * th}L${x(4.7)} ${ty + 0.15 * th}L${x(4.9)} ${ty + 0.15 * th}" stroke="${HOT}" stroke-width="9" fill="none"/>
    ${row(548, "Load inside")}
    ${[[0.7, 2.6, "Batch 1"], [4.9, 7.6, "Batch 2"]].map(([a, b, n]) => rect(x(a), 552, x(b) - x(a) - 4, 100, INK, 8) + text(x(a) + 24, 616, n, { fill: "#fff", size: 36 })).join("")}
    ${line(70, 700, 790, 700, INK, 2)}
    ${[0, 2, 4, 6, 8].map((h) => line(x(h), 700, x(h), 714, INK, 2) + text(x(h), 758, `${String(6 + h).padStart(2, "0")}:00`, { size: 32, fill: SOFT, anchor: h === 0 ? "start" : h === 8 ? "end" : "middle" })).join("")}
    ${text(x(3.75), 620, "Waiting", { size: 40, fill: INK, anchor: "middle" })}
    ${text(70, 822, "Example. The next batch was at inspection.", { size: 32, fill: SOFT, weight: 400 })}`);
}

function emptyWeekend() {
  const pitch = 72, side = 58;
  const hours = Array.from({ length: 40 }, (_, i) => rect(70 + (i % 10) * pitch, 176 + Math.floor(i / 10) * pitch, side, side, HOT, 6)).join("");
  return sheet(860, 860, "One furnace, one empty weekend", `
    ${hours}
    ${text(70, 518, "40 hours held hot, no batch inside", { size: 38 })}
    ${line(70, 560, 790, 560, INK, 2)}
    ${text(70, 622, "90 kW × 40 hours × ₹10 a unit", { size: 38, fill: SOFT, weight: 400 })}
    ${text(70, 734, "₹36,000", { size: 104 })}
    ${text(70, 822, "Example. One square is one hour.", { size: 32, fill: SOFT, weight: 400 })}`);
}

function beforeTheFirstJob() {
  // Minutes after 06:30, on a scale that ends at 07:20.
  const x = (m) => 70 + (m / 50) * 720;
  const first = 34;
  const rows = [["Furnace 1", 5], ["Compressors", 6], ["Furnace 2", 7], ["Furnace 3", 10]];
  return sheet(860, 860, "All on before the first job", `
    ${rows.map(([name, at], i) => {
      const y = 226 + i * 104;
      return `${text(x(at), y - 14, name, { size: 34 })}${rect(x(at), y, x(first) - x(at), 44, HOT)}${rect(x(first), y, x(50) - x(first), 44, INK)}`;
    }).join("")}
    ${line(x(first), 176, x(first), 690, INK, 3)}
    ${text(x(first) + 16, 668, "First job", { size: 34 })}
    ${line(70, 690, 790, 690, INK, 2)}
    ${[[5, "06:35"], [first, "07:04"]].map(([m, t]) => line(x(m), 690, x(m), 704, INK, 2) + text(x(m), 748, t, { size: 32, fill: SOFT, anchor: "middle" })).join("")}
    ${text(70, 822, "Example. Orange is power before any work.", { size: 32, fill: SOFT, weight: 400 })}`);
}

function longStops() {
  const mins = [96, 71, 58, 44, 33, 24, 16, 11, 8, 7, 5, 4.5, 4, 4, 3.5, 3.5, 3, 3, 3, 2.5, 2.5, 2.5, 2, 2, 2, 2, 1.5, 1.5, 1.5, 1.5, 1, 1, 1, 1, 1, 1];
  const [base, unit, pitch] = [700, 4.9, 720 / mins.length];
  const why = ["Material not ready", "Waiting for inspection", "Next job not staged"];
  return sheet(860, 860, "Five stops matter most", `
    ${mins.map((m, i) => rect(70 + i * pitch, base - m * unit, pitch * 0.62, m * unit, m > 30 ? HOT : INK, 3)).join("")}
    ${line(70, base - 30 * unit, 790, base - 30 * unit, INK, 2, 'stroke-dasharray="3 9"')}
    ${text(790, base - 30 * unit - 18, "30 minutes", { size: 34, anchor: "end" })}
    ${why.map((w, i) => {
      const [x, y] = [70 + i * pitch + pitch * 0.31, base - mins[i] * unit];
      const ly = 208 + i * 74;
      return `<path d="M${x} ${y - 8}V${ly - 12}H262" stroke="${SOFT}" stroke-width="2" fill="none"/>` + text(278, ly, w, { size: 38 });
    }).join("")}
    ${line(70, base, 790, base, INK, 2)}
    ${text(70, 758, "Longest stop", { size: 32, fill: SOFT })}${text(790, 758, "Tool changes, chip clearance", { size: 32, fill: SOFT, anchor: "end" })}
    ${text(70, 822, "Example. One CNC cell, one day, longest first.", { size: 32, fill: SOFT, weight: 400 })}`);
}

function whatCanWait() {
  const loads = [["Batch in soak", 250, 0], ["Finishing run under way", 200, 0], ["Order leaving tonight", 190, 0], ["Next furnace, still empty", 150, 1], ["Thin finishing rack", 90, 1], ["CNC start, due tomorrow", 80, 1]];
  const k = 0.638;
  let x = 70;
  const limit = 70 + 690 * k;
  const rows = loads.map(([name, w, waits], i) => {
    const y = 206 + i * 94;
    const at = waits ? limit + 24 + [0, 60, 120][i - 3] : x;
    const out = `${text(70, y - 10, name, { size: 32 })}${waits ? rect(x, y, w * k, 38, "none", 8, `stroke="${SOFT}" stroke-width="2" stroke-dasharray="4 8"`) : ""}${rect(at, y, w * k, 38, waits ? HOT : INK, 8)}`;
    if (!waits) x += w * k;
    return out;
  }).join("");
  return sheet(860, 860, "Three starts can wait", `
    ${rows}${line(limit, 160, limit, 730, INK, 3)}
    ${text(limit + 18, 190, "Limit now", { size: 34 })}
    ${text(70, 822, "Example. Black must run. Orange can wait.", { size: 32, fill: SOFT, weight: 400 })}`);
}

function trail() {
  const steps = [["The bill rose", "Seen in the monthly statement"], ["Demand peaked at 2 pm", "Four large starts in ten minutes"], ["The furnace was held hot", "Its batch was at inspection"], ["Inspection had one gauge", "The second was out for repair"]];
  return sheet(860, 860, "From the bill back to the cause", `
    ${line(96, 214, 96, 214 + 3 * 146, INK, 4)}
    ${steps.map(([a, b], i) => {
      const y = 214 + i * 146, last = i === 3;
      return `<circle cx="96" cy="${y}" r="${last ? 26 : 17}" fill="${last ? HOT : INK}"/>${text(158, y + 6, a, { size: 48 })}${text(158, y + 54, b, { size: 34, fill: SOFT, weight: 400 })}`;
    }).join("")}
    ${text(70, 822, "Example trail. Each step points to a record.", { size: 32, fill: SOFT, weight: 400 })}`);
}

const FIGURES = { "empty-weekend": emptyWeekend(), "before-the-first-job": beforeTheFirstJob(), "hot-with-nothing-inside": hotIdle(), "long-stops": longStops(), "what-can-wait": whatCanWait(), "back-to-the-cause": trail() };

const port = 20000 + (process.pid % 20000);
const profile = mkdtempSync(join(tmpdir(), "cdp-"));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
spawn(process.env.CHROME ?? "C:/Program Files/Google/Chrome/Application/chrome.exe", ["--headless=new", `--remote-debugging-port=${port}`, `--user-data-dir=${profile}`, "--no-first-run", "about:blank"], { stdio: "ignore" });
let tab;
for (let i = 0; i < 80 && !tab; i += 1) { try { tab = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find((t) => t.type === "page"); } catch {} await sleep(250); }
const ws = new WebSocket(tab.webSocketDebuggerUrl);
await new Promise((r) => (ws.onopen = r));
let id = 0; const wait = new Map();
ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id) { wait.get(d.id)?.(d.result ?? d); wait.delete(d.id); } };
const send = (method, params = {}) => new Promise((r) => { wait.set(++id, r); ws.send(JSON.stringify({ id, method, params })); });
const run = async (e) => { const r = await send("Runtime.evaluate", { expression: e, returnByValue: true, awaitPromise: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description); return r.result?.value; };
await send("Page.enable");
await send("Emulation.setDeviceMetricsOverride", { width: 2200, height: 1300, deviceScaleFactor: 1, mobile: false });
await send("Page.navigate", { url: `${site}/contact` });
await sleep(4000);
const font = await run(`getComputedStyle(document.querySelector('.font-display')).fontFamily`);
for (const [name, f] of Object.entries(FIGURES)) {
  const svg = `<svg id="figure" xmlns="http://www.w3.org/2000/svg" width="${f.w}" height="${f.h}" viewBox="0 0 ${f.w} ${f.h}" style="position:fixed;inset:0;z-index:2147483647;font-family:${font.replace(/"/g, "'")}">${f.svg}</svg>`;
  await run(`(async()=>{document.getElementById('figure')?.remove();document.documentElement.insertAdjacentHTML('beforeend',${JSON.stringify(svg)});await document.fonts.ready;await Promise.all([...document.querySelectorAll('#figure image')].map(i=>i.decode?.()));await new Promise(r=>setTimeout(r,300));return 1})()`);
  const shot = await send("Page.captureScreenshot", { format: "png", clip: { x: 0, y: 0, width: f.w, height: f.h, scale: 1.5 } });
  await sharp(Buffer.from(shot.data, "base64")).webp({ quality: 88 }).toFile(join(OUT, `${name}.webp`));
}
await send("Browser.close");
await sleep(200);
try { rmSync(profile, { recursive: true, force: true }); } catch {}
process.exit(0);
