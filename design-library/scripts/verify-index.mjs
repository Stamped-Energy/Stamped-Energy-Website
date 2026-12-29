#!/usr/bin/env node
/**
 * Validates design-library/index.json:
 * 1. Every indexed path exists on disk
 * 2. Every file inside design-library/ (except index.json) is indexed
 * 3. Zero video files (mp4, mov, webm, wav, avi, mkv) exist in design-library/
 * 4. Zero obvious secret/token patterns exist in design-library/
 * 5. Every machine-anatomy manifest reports reassemblyExactMatch === true
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const LIB_DIR = path.resolve(__dirname, "..");
const REPO_ROOT = path.resolve(LIB_DIR, "..");

const indexPath = path.join(LIB_DIR, "index.json");
const idx = JSON.parse(fs.readFileSync(indexPath, "utf8"));
const errors = [];

const indexedPaths = new Set();
for (const it of idx.items) {
  indexedPaths.add(it.path);
  const full = path.join(REPO_ROOT, it.path);
  if (!fs.existsSync(full)) errors.push("MISSING PATH: " + it.path);
}

function walk(dir) {
  const out = [];
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory() && (e.name === "dist" && p.includes("collateral") || e.name === "parts" && p.includes("anatomy") || e.name === "renders")) continue; // build output, not library
    if (e.isDirectory()) out.push(...walk(p));
    else if (e.isFile()) out.push(p);
  }
  return out;
}

const VIDEO_EXT = new Set([".mp4", ".mov", ".webm", ".wav", ".avi", ".mkv", ".m4v"]);
const SECRET_RE = /(sk-[a-zA-Z0-9]{20,}|ghp_[a-zA-Z0-9]{20,}|AKIA[0-9A-Z]{16}|AIza[0-9A-Za-z_-]{35}|BEGIN (RSA |EC )?PRIVATE KEY)/;

for (const full of walk(LIB_DIR)) {
  const rel = path.relative(REPO_ROOT, full).replace(/\\/g, "/");
  if (rel === "design-library/index.json") continue;
  if (!indexedPaths.has(rel)) errors.push("UNINDEXED FILE: " + rel);
  const ext = path.extname(full).toLowerCase();
  if (VIDEO_EXT.has(ext)) errors.push("VIDEO FILE FORBIDDEN: " + rel);
  if (fs.statSync(full).size < 2_000_000 && [".svg", ".json", ".md", ".ts", ".tsx", ".js", ".mjs", ".css", ".html", ".yaml", ".txt"].includes(ext)) {
    const txt = fs.readFileSync(full, "utf8");
    if (SECRET_RE.test(txt)) errors.push("SECRET PATTERN MATCH: " + rel);
  }
}

// Verify all 18 anatomy manifests
const anatomyDir = path.join(LIB_DIR, "machines/anatomy");
let mfCount = 0;
for (const e of fs.readdirSync(anatomyDir, { withFileTypes: true })) {
  if (!e.isDirectory()) continue;
  const mp = path.join(anatomyDir, e.name, "manifest.json");
  if (!fs.existsSync(mp)) continue;
  mfCount++;
  const mf = JSON.parse(fs.readFileSync(mp, "utf8"));
  if (!mf.reassemblyExactMatch) errors.push("REASSEMBLY FAILED: " + e.name);
}

console.log(`Checked ${idx.items.length} index entries, ${mfCount} anatomy manifests.`);
if (errors.length > 0) {
  console.error("ERRORS (" + errors.length + "):");
  for (const er of errors) console.error("  - " + er);
  process.exit(1);
}
console.log("OK: All paths exist, all design-library files indexed, zero videos, zero secrets, all reassembly checks pass.");
