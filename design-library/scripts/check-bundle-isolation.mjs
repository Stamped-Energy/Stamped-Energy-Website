#!/usr/bin/env node
/**
 * Confirms nothing in design-library/ reached public/, app/, components/, lib/, or .next/.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, "../..");

const targets = ["public", "app", "components", "lib", ".next"];
const hits = [];
const TEXT_EXT = new Set([".ts", ".tsx", ".js", ".mjs", ".jsx", ".css", ".json", ".html", ".xml", ".txt", ".md", ".svg"]);

function scan(dir) {
  if (!fs.existsSync(dir)) return;
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, e.name);
    if (e.isDirectory()) {
      if (e.name === "cache" && dir.endsWith(".next")) continue;
      scan(full);
    } else if (e.isFile()) {
      if (e.name.includes("design-library")) hits.push("FILENAME: " + path.relative(REPO_ROOT, full));
      if (TEXT_EXT.has(path.extname(e.name).toLowerCase())) {
        const st = fs.statSync(full);
        if (st.size > 4_000_000) continue;
        const txt = fs.readFileSync(full, "utf8");
        if (txt.includes("design-library/")) {
          hits.push("REF: " + path.relative(REPO_ROOT, full));
        }
      }
    }
  }
}

for (const t of targets) scan(path.join(REPO_ROOT, t));

if (hits.length > 0) {
  console.error("ISOLATION VIOLATION (" + hits.length + "):");
  for (const h of hits) console.error("  - " + h);
  process.exit(1);
}
console.log("OK: Zero references to design-library/ found in public/, app/, components/, lib/, or .next/.");
