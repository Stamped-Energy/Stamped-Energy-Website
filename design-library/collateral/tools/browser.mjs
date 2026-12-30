// Drives any installed Chrome, Edge or Playwright Chromium over the DevTools protocol. No packages needed (Node 22+).
import { spawn } from "node:child_process"; import fs from "node:fs"; import os from "node:os"; import path from "node:path";
const wait = t => new Promise(r => setTimeout(r, t));
function find() {
  if (process.env.CHROME) return process.env.CHROME;
  const home = os.homedir(), L = process.env.LOCALAPPDATA || "", list = [
    "C:/Program Files/Google/Chrome/Application/chrome.exe", `${L}/Google/Chrome/Application/chrome.exe`, "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    "/usr/bin/google-chrome", "/usr/bin/google-chrome-stable", "/usr/bin/chromium", "/usr/bin/chromium-browser"];
  for (const root of [`${L}/ms-playwright`, `${home}/.cache/ms-playwright`, `${home}/Library/Caches/ms-playwright`]) if (fs.existsSync(root))
    for (const d of fs.readdirSync(root).filter(x => x.startsWith("chromium-")).sort().reverse()) list.push(...["chrome-win64/chrome.exe", "chrome-win/chrome.exe", "chrome-linux/chrome", "chrome-linux64/chrome", "chrome-mac/Chromium.app/Contents/MacOS/Chromium"].map(e => path.join(root, d, e)));
  list.push("C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe", "C:/Program Files/Microsoft/Edge/Application/msedge.exe");
  const hit = list.find(p => fs.existsSync(p)); if (!hit) throw new Error("No Chrome, Chromium or Edge found. Set CHROME to its path."); return hit;
}
export async function open() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "stamped-"));
  const kid = spawn(find(), ["--headless=new", "--hide-scrollbars", "--no-first-run", "--disable-gpu", "--disable-lcd-text", "--font-render-hinting=none", "--allow-file-access-from-files", ...(process.platform === "linux" ? ["--no-sandbox"] : []), "--remote-debugging-port=0", `--user-data-dir=${dir}`, "about:blank"], { stdio: "ignore" });
  const portFile = path.join(dir, "DevToolsActivePort"); let port, tab;
  for (let i = 0; i < 100 && !port; i++) { await wait(100); try { port = fs.readFileSync(portFile, "utf8").split("\n")[0]; } catch {} }
  for (let i = 0; i < 40 && !tab; i++) { try { tab = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find(x => x.type === "page"); } catch {} if (!tab) await wait(100); }
  if (!tab) { kid.kill(); throw new Error("The browser did not start"); }
  const ws = new WebSocket(tab.webSocketDebuggerUrl); await new Promise(r => (ws.onopen = r));
  let id = 0; const open = new Map(), errors = [];
  ws.onmessage = e => { const d = JSON.parse(e.data); if (d.id) { const p = open.get(d.id); open.delete(d.id); d.error ? p.no(new Error(d.error.message)) : p.ok(d.result); } else if (d.method === "Runtime.exceptionThrown") errors.push(d.params.exceptionDetails.exception?.description || d.params.exceptionDetails.text); };
  const send = (method, params = {}) => new Promise((ok, no) => { open.set(++id, { ok, no }); ws.send(JSON.stringify({ id, method, params })); });
  const run = async e => { const r = await send("Runtime.evaluate", { expression: e, returnByValue: true, awaitPromise: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text); return r.result.value; };
  await send("Runtime.enable"); await send("Page.enable");
  return { send, run, errors,
    size: (w, h, scale = 1) => send("Emulation.setDeviceMetricsOverride", { width: w, height: h, deviceScaleFactor: scale, mobile: false }),
    async go(url) { await send("Page.navigate", { url }); for (let i = 0; i < 200; i++) { await wait(50); if (await run("document.readyState==='complete' && location.href!=='about:blank'").catch(() => false)) return; } throw new Error("Page did not load: " + url); },
    async shot(clip, type = "png") { return Buffer.from((await send("Page.captureScreenshot", { format: type, ...(type === "jpeg" ? { quality: 88, optimizeForSpeed: true } : {}), clip: { ...clip, scale: 1 } })).data, "base64"); },
    async pdf(o) { return Buffer.from((await send("Page.printToPDF", { printBackground: true, preferCSSPageSize: true, ...o })).data, "base64"); },
    async close() { await Promise.race([send("Browser.close").catch(() => {}), wait(1000)]); ws.close(); kid.kill(); await wait(200); try { fs.rmSync(dir, { recursive: true, force: true }); } catch {} } };
}
