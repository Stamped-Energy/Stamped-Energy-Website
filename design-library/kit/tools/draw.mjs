// Look at a drawing in seconds, or save it as a vector. Run from the repository root.
//   node design-library/kit/tools/draw.mjs sheet furnace-contour-map          eight or so moments, desktop and phone, in one picture
//   node design-library/kit/tools/draw.mjs sheet furnace-contour-map 0.3,0.5  only these moments
//   node design-library/kit/tools/draw.mjs vectors                            every drawing to design-library/kit/vectors/*.svg
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";

const root = resolve(import.meta.dirname, "../../..");
const { buildSync } = createRequire(join(root, "package.json"))("esbuild");
const [, , mode, name, only] = process.argv;
const tmp = mkdtempSync(join(tmpdir(), "stamped-draw-"));
const bundle = (contents, format, outfile) => buildSync({ stdin: { contents, resolveDir: import.meta.dirname, loader: "ts" }, bundle: true, format, outfile, alias: { "@": root }, logLevel: "error" });

if (mode === "vectors") {
  bundle(`export { DRAWINGS } from "./drawings"; export { svgContext } from "./svg-context";`, "esm", join(tmp, "k.mjs"));
  const { DRAWINGS, svgContext } = await import(pathToFileURL(join(tmp, "k.mjs")).href);
  const out = join(root, "design-library/kit/vectors");
  mkdirSync(out, { recursive: true });
  for (const [id, d] of Object.entries(DRAWINGS)) {
    const { ctx, svg } = svgContext(...d.size);
    d.draw(ctx, ...d.size, d.still, "Hanken Grotesk");
    writeFileSync(join(out, `${id}.svg`), svg());
    console.log(`vectors/${id}.svg`);
  }
} else if (mode === "sheet" && name) {
  bundle(
    `import { DRAWINGS } from "./drawings";
    const d = DRAWINGS[${JSON.stringify(name)}];
    if (!d) document.body.textContent = "Unknown drawing. Known: " + Object.keys(DRAWINGS).join(", ");
    else for (const size of [d.size, d.phone]) {
      const row = document.body.appendChild(document.createElement("div"));
      for (const f of ${only ? JSON.stringify(only.split(",").map(Number)) : "d.moments"}) {
        const c = row.appendChild(document.createElement("canvas"));
        [c.width, c.height] = size;
        const ctx = c.getContext("2d")!;
        ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, ...size);
        d.draw(ctx, ...size, f, "Hanken Grotesk, Arial");
      }
    }`,
    "iife",
    join(tmp, "s.js"),
  );
  writeFileSync(join(tmp, "s.html"), `<style>body{margin:8px;background:#e5e7eb}canvas{margin:6px}</style><body><script src="s.js"></script>`);
  const chrome = process.env.CHROME ?? ["C:/Program Files/Google/Chrome/Application/chrome.exe", "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", "/usr/bin/google-chrome"].find(existsSync);
  const png = resolve(`${name}.sheet.png`);
  spawnSync(chrome, ["--headless=new", `--user-data-dir=${join(tmp, "p")}`, "--hide-scrollbars", "--window-size=2660,1900", `--screenshot=${png}`, pathToFileURL(join(tmp, "s.html")).href], { timeout: 45000 });
  console.log(existsSync(png) ? png : "No picture was made. Set CHROME to your Chrome.");
} else console.log("Use: draw.mjs sheet <name> [moments] | draw.mjs vectors");
try { rmSync(tmp, { recursive: true, force: true }); } catch { /* Chrome may still hold it for a moment. */ }
