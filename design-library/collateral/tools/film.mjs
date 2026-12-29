// Turns the scenes of a film page into a video, one exact frame at a time, so it looks the same on every computer.
// With ffmpeg on the PATH it writes .mp4. Otherwise it uses the small ffmpeg that comes with Playwright and writes .webm.
import { spawn, spawnSync } from "node:child_process"; import fs from "node:fs"; import os from "node:os"; import path from "node:path"; import { open } from "./browser.mjs";
const FPS = 30;
function tool() {
  if (spawnSync("ffmpeg", ["-version"]).status === 0) return ["ffmpeg", ".mp4", ["-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "16", "-preset", "medium", "-movflags", "+faststart"]];
  const home = [process.env.LOCALAPPDATA, path.join(process.env.HOME || "", ".cache"), path.join(process.env.HOME || "", "Library/Caches")].filter(Boolean).map(d => path.join(d, "ms-playwright")).filter(d => fs.existsSync(d));
  for (const d of home) for (const v of fs.readdirSync(d).filter(x => x.startsWith("ffmpeg-"))) for (const f of fs.readdirSync(path.join(d, v))) if (/^ffmpeg/.test(f)) return [path.join(d, v, f), ".webm", ["-c:v", "vp8", "-b:v", "12M", "-qmin", "0", "-qmax", "24", "-deadline", "good", "-cpu-used", "4"]];
  throw new Error("No ffmpeg found. Install it, or run: npx playwright install ffmpeg");
}
const wait = t => new Promise(r => setTimeout(r, t));
// Video players assume HD colour (BT.709); without this the orange comes out too light.
const COLOUR = ["-vf", "scale=in_color_matrix=bt601:in_range=full:out_color_matrix=bt709:out_range=tv", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-color_range", "tv"];
export async function encode(b, info, out, name, { w, h }) {
  const [bin, ext, codec] = tool(), file = path.join(out, name + ext), part = path.join(out, name + ".part" + ext), dir = fs.mkdtempSync(path.join(os.tmpdir(), "stamped-film-"));
  const url = await b.run("location.href"), jobs = info.map((s, k) => ({ k, n: Math.round(s.secs * FPS) })), total = jobs.reduce((a, j) => a + j.n, 0); let at = 0; for (const j of jobs) { j.at = at; at += j.n; }
  const queue = [...jobs], work = async own => {   // each browser takes whole shots; a frame that has not changed is reused
    const c = own ? b : await open(); try { await c.size(w, h, 1); if (!own) await c.go(url); await c.run("window.stampedReady"); await c.run("new Promise(r=>{(function f(){window.stampedFilm?r(1):setTimeout(f,20)})()})"); await c.run("document.body.classList.add('capture');1");
      for (let j; (j = queue.shift());) { let last, pic; const fd = fs.openSync(path.join(dir, String(j.k)), "w"); for (let i = j.at; i < j.at + j.n; i++) { const state = await c.run(`filmSeek(${i / FPS})`); if (state !== last || !pic) pic = await c.shot({ x: 0, y: 0, width: w, height: h }, "jpeg"); last = state; fs.writeSync(fd, pic); } fs.closeSync(fd); }
    } finally { if (!own) await c.close(); }
  };
  try {
    await Promise.all([true, false, false, false].slice(0, info.length).map(work));
    const all = path.join(dir, "all"), fd = fs.openSync(all, "w"); for (const j of jobs) fs.writeSync(fd, fs.readFileSync(path.join(dir, String(j.k)))); fs.closeSync(fd);
    // The encoder reads a finished file, never a live stream. If it stops writing for 20 seconds, try once more on one thread, then say so.
    for (const threads of ["4", "1"]) {
      const src = fs.openSync(all, "r"), p = spawn(bin, ["-loglevel", "error", "-f", "image2pipe", "-c:v", "mjpeg", "-framerate", String(FPS), "-i", "pipe:0", "-y", "-an", ...COLOUR, ...codec, "-threads", threads, "-r", String(FPS), part], { stdio: [src, "ignore", "pipe"] });
      let err = "", code, size = -1, still = 0; p.stderr.on("data", d => err += d); p.on("close", c => code = c ?? 1);
      while (code === undefined) { await wait(200); const now = fs.existsSync(part) ? fs.statSync(part).size : 0; still = now === size ? still + 1 : 0; size = now; if (still > 100) p.kill(); }
      fs.closeSync(src); if (code === 0 && !err.trim()) { fs.renameSync(part, file); return `${file} (${(total / FPS).toFixed(1)} s, ${(fs.statSync(file).size / 1e6).toFixed(1)} MB)`; }
      if (threads === "1") throw new Error("The video was not made. ffmpeg " + (still > 100 ? "stopped responding" : "said: " + err.slice(0, 400)));
    }
  } finally { fs.rmSync(dir, { recursive: true, force: true }); fs.rmSync(part, { force: true }); }
}
