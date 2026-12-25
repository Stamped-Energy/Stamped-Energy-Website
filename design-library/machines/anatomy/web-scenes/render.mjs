// Renders layered scenes for the website.
//   node design-library/machines/anatomy/web-scenes/render.mjs <outdir> <scene...>
// Writes <outdir>/<scene>/<layer>-<finish>.webp and <outdir>/<scene>.json with each layer's size and the
// position of the shared origin inside it, in 1x pixels. Pictures are saved at 1.5x.
import { spawn } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { CAM, layer } from "./scene.mjs";
import * as k from "../kit/iso-kit.mjs";
import { COOL, DARK, HOT } from "./finishes.mjs";

const sharp = createRequire(import.meta.url)("sharp");
const [, , out, ...names] = process.argv;
if (!names.length) { console.error("usage: render.mjs <outdir> <scene...>"); process.exit(1); }
const FINISH = { ink: COOL, dark: DARK, hot: HOT };
const SHARP = 1.5;
const port = 20000 + (process.pid % 20000);
const profile = mkdtempSync(join(tmpdir(), "cdp-"));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
spawn(process.env.CHROME ?? "C:/Program Files/Google/Chrome/Application/chrome.exe", ["--headless=new", `--remote-debugging-port=${port}`, `--user-data-dir=${profile}`, "--no-first-run", "about:blank"], { stdio: "ignore" });
let tab;
for (let i = 0; i < 80 && !tab; i += 1) { try { tab = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find((x) => x.type === "page"); } catch {} await sleep(250); }
const ws = new WebSocket(tab.webSocketDebuggerUrl);
await new Promise((r) => (ws.onopen = r));
let id = 0; const wait = new Map();
ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id) { wait.get(d.id)?.(d.result ?? d); wait.delete(d.id); } };
const send = (method, params = {}) => new Promise((r) => { wait.set(++id, r); ws.send(JSON.stringify({ id, method, params })); });
const run = async (e) => { const r = await send("Runtime.evaluate", { expression: e, returnByValue: true }); if (r.exceptionDetails) console.log(r.exceptionDetails.exception?.description); return r.result?.value; };
await send("Page.enable");
const [VW, VH] = [6400, 3600];
await send("Emulation.setDeviceMetricsOverride", { width: VW, height: VH, deviceScaleFactor: 1, mobile: false });
await send("Emulation.setDefaultBackgroundColorOverride", { color: { r: 0, g: 0, b: 0, a: 0 } });
const [OX, OY] = k.iso([0, 0, 0], CAM);

for (const name of names) {
  const scene = (await import(`./${name}.mjs`)).default;
  mkdirSync(join(out, name), { recursive: true });
  const meta = {};
  for (const [part, make] of Object.entries(scene.layers)) {
    const body = layer(make);
    for (const f of scene.finishFor?.[part] ?? scene.finishes) {
      await run(`document.documentElement.innerHTML=${JSON.stringify(`<head><style>${k.ISO_CSS} .iso-face-text{font-family:"Segoe UI Semibold","DM Sans",sans-serif!important;letter-spacing:0}</style></head><body style="margin:0;background:transparent"><svg xmlns="http://www.w3.org/2000/svg" class="iso-svg iso" style="${FINISH[f]}max-width:none;overflow:visible;animation:none;display:block" width="${VW}" height="${VH}" viewBox="0 0 ${VW} ${VH}">${body}</svg></body>`)};1`);
      const b = await run(`(()=>{let a=[1e9,1e9,-1e9,-1e9];for(const e of document.querySelectorAll('svg path,svg circle,svg ellipse,svg text')){const r=e.getBoundingClientRect();if(!r.width&&!r.height)continue;a=[Math.min(a[0],r.left),Math.min(a[1],r.top),Math.max(a[2],r.right),Math.max(a[3],r.bottom)]}return a})()`);
      const x = Math.floor(b[0]) - 3, y = Math.floor(b[1]) - 3, w = Math.ceil(b[2] - x) + 4, h = Math.ceil(b[3] - y) + 4;
      if (b[0] < 0 || b[1] < 0 || b[2] > VW || b[3] > VH) console.log("CLIPPED", name, part, b);
      const shot = await send("Page.captureScreenshot", { format: "png", clip: { x, y, width: w, height: h, scale: SHARP }, captureBeyondViewport: true, optimizeForSpeed: true });
      await sharp(Buffer.from(shot.data, "base64")).webp({ quality: 84, alphaQuality: 90, effort: 4 }).toFile(join(out, name, `${part}-${f}.webp`));
      meta[part] = { w, h, ox: Math.round(OX - x), oy: Math.round(OY - y) };
    }
  }
  writeFileSync(join(out, `${name}.json`), JSON.stringify(meta, null, 1) + "\n");
  console.log(name, JSON.stringify(meta));
}
await send("Browser.close"); await sleep(200);
try { rmSync(profile, { recursive: true, force: true }); } catch {}
process.exit(0);
