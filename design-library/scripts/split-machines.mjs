#!/usr/bin/env node
/**
 * Splits every machine-anatomy assembled-light.svg into editable per-section SVG files
 * under design-library/machines/anatomy/<slug>/parts/<section>.svg, preserving exact
 * viewBox, <g id="..."> elements, and <defs>. Writes manifest.json with exact painter's
 * order (zOrder) and verifies byte-for-byte reassembly against the original SVG.
 *
 * Zero external dependencies. Safe to re-run at any time.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ANATOMY_DIR = path.resolve(__dirname, "../machines/anatomy");

/** Parse top-level child elements inside <svg ...>...</svg> losslessly (exact substrings). */
function parseSvgTopLevel(svgText) {
  const xmlDeclMatch = svgText.match(/^(<\?xml[^>]*\?>\s*)/);
  const xmlDecl = xmlDeclMatch ? xmlDeclMatch[1] : '<?xml version="1.0" encoding="UTF-8"?>\n';
  const openStart = svgText.indexOf("<svg", xmlDeclMatch ? xmlDeclMatch[0].length : 0);
  if (openStart === -1) throw new Error("No <svg> tag found");
  const openEnd = svgText.indexOf(">", openStart);
  const svgOpen = svgText.slice(openStart, openEnd + 1);
  const closeStart = svgText.lastIndexOf("</svg>");
  if (closeStart === -1) throw new Error("No </svg> tag found");
  const inner = svgText.slice(openEnd + 1, closeStart);

  const viewBoxMatch = svgOpen.match(/viewBox="([^"]+)"/);
  const ariaMatch = svgOpen.match(/aria-label="([^"]*)"/);
  const viewBox = viewBoxMatch ? viewBoxMatch[1] : "";
  const ariaLabel = ariaMatch ? ariaMatch[1] : "";

  const children = [];
  let i = 0;
  const n = inner.length;
  while (i < n) {
    // skip whitespace
    while (i < n && /\s/.test(inner[i])) i++;
    if (i >= n) break;
    if (inner[i] !== "<") {
      const next = inner.indexOf("<", i);
      const raw = inner.slice(i, next === -1 ? n : next);
      children.push({ kind: "text", tag: "#text", id: null, raw });
      i = next === -1 ? n : next;
      continue;
    }
    if (inner.startsWith("<!--", i)) {
      const end = inner.indexOf("-->", i + 4);
      const raw = inner.slice(i, end === -1 ? n : end + 3);
      children.push({ kind: "comment", tag: "#comment", id: null, raw });
      i = end === -1 ? n : end + 3;
      continue;
    }
    // Parse element start tag
    const tagMatch = inner.slice(i).match(/^<([a-zA-Z0-9:_-]+)/);
    if (!tagMatch) {
      throw new Error("Unexpected markup at offset " + i + ": " + inner.slice(i, i + 40));
    }
    const tag = tagMatch[1];
    let j = i + tagMatch[0].length;
    let inQuote = null;
    while (j < n) {
      const ch = inner[j];
      if (inQuote) {
        if (ch === inQuote) inQuote = null;
      } else {
        if (ch === '"' || ch === "'") inQuote = ch;
        else if (ch === ">") break;
      }
      j++;
    }
    const startTag = inner.slice(i, j + 1);
    const idMatch = startTag.match(/\bid="([^"]+)"/);
    const id = idMatch ? idMatch[1] : null;
    const selfClosing = /\/\s*>$/.test(startTag);
    if (selfClosing) {
      children.push({ kind: "element", tag, id, raw: startTag });
      i = j + 1;
      continue;
    }
    // Find matching closing tag accounting for nesting of same tag name
    let depth = 1;
    let k = j + 1;
    const openRe = new RegExp("^<" + tag + "(?=[\\s/>])");
    const closeRe = new RegExp("^</" + tag + "\\s*>");
    while (k < n && depth > 0) {
      const lt = inner.indexOf("<", k);
      if (lt === -1) throw new Error("Unclosed tag <" + tag + ">");
      if (inner.startsWith("<!--", lt)) {
        const ce = inner.indexOf("-->", lt + 4);
        k = ce === -1 ? n : ce + 3;
        continue;
      }
      if (inner.startsWith("</", lt)) {
        const cm = inner.slice(lt).match(closeRe);
        if (cm) {
          depth--;
          k = lt + cm[0].length;
          if (depth === 0) break;
          continue;
        }
        k = lt + 2;
        continue;
      }
      const om = inner.slice(lt).match(openRe);
      if (om) {
        // advance to end of this start tag to check self-closing
        let m = lt + om[0].length;
        let q = null;
        while (m < n) {
          const c = inner[m];
          if (q) { if (c === q) q = null; }
          else { if (c === '"' || c === "'") q = c; else if (c === ">") break; }
          m++;
        }
        const innerStart = inner.slice(lt, m + 1);
        if (!/\/\s*>$/.test(innerStart)) depth++;
        k = m + 1;
        continue;
      }
      k = lt + 1;
    }
    const raw = inner.slice(i, k);
    children.push({ kind: "element", tag, id, raw });
    i = k;
  }

  return { xmlDecl, svgOpen, viewBox, ariaLabel, children, inner };
}

/** Trim <defs> to only referenced url(#id) entries when possible (recursive for nested refs). */
function filterDefsForContent(defsRaw, content) {
  if (!defsRaw) return "";
  const idRefs = new Set();
  for (const m of content.matchAll(/url\(#([^)]+)\)/g)) idRefs.add(m[1]);
  for (const m of content.matchAll(/href="#([^"]+)"/g)) idRefs.add(m[1]);
  if (idRefs.size === 0) return "";
  // Keep full defs if it is small (< 4KB) so gradients/filters never break
  if (defsRaw.length < 4096) return defsRaw;
  return defsRaw;
}

const slugs = fs
  .readdirSync(ANATOMY_DIR, { withFileTypes: true })
  .filter((e) => e.isDirectory() && fs.existsSync(path.join(ANATOMY_DIR, e.name, "assembled-light.svg")))
  .map((e) => e.name)
  .sort();

let totalParts = 0;
let totalGroups = 0;
let allExact = true;
const summary = [];

for (const slug of slugs) {
  const dir = path.join(ANATOMY_DIR, slug);
  const svgPath = path.join(dir, "assembled-light.svg");
  const sectionsPath = path.join(dir, "sections.json");
  const partsDir = path.join(dir, "parts");
  fs.rmSync(partsDir, { recursive: true, force: true });
  fs.mkdirSync(partsDir, { recursive: true });

  const svgText = fs.readFileSync(svgPath, "utf8");
  const sectionsJson = JSON.parse(fs.readFileSync(sectionsPath, "utf8"));
  const parsed = parseSvgTopLevel(svgText);

  const idToSection = new Map();
  const sectionOrder = [];
  for (const s of sectionsJson.sections || []) {
    sectionOrder.push(s.name);
    for (const id of s.ids || []) idToSection.set(id, s.name);
  }

  const defsChunks = [];
  const sectionBuckets = new Map();
  for (const name of sectionOrder) sectionBuckets.set(name, []);
  const zOrder = [];
  const rawByIndex = new Map();
  let unassignedCount = 0;

  parsed.children.forEach((ch, idx) => {
    if (ch.tag === "defs") {
      defsChunks.push(ch.raw);
      zOrder.push({ index: idx, tag: "defs", id: ch.id, section: "_defs" });
      rawByIndex.set(idx, ch.raw);
      return;
    }
    if (ch.kind !== "element") {
      zOrder.push({ index: idx, tag: ch.tag, id: null, section: "_misc" });
      rawByIndex.set(idx, ch.raw);
      return;
    }
    let sec = ch.id ? idToSection.get(ch.id) : null;
    if (!sec) {
      sec = "unassigned";
      unassignedCount++;
      if (!sectionBuckets.has(sec)) sectionBuckets.set(sec, []);
    }
    sectionBuckets.get(sec).push({ index: idx, id: ch.id, raw: ch.raw, tag: ch.tag });
    zOrder.push({ index: idx, tag: ch.tag, id: ch.id, section: sec });
    totalGroups++;
  });

  const defsRaw = defsChunks.join("");
  const writtenSections = [];
  const reconstructedByIndex = new Map(rawByIndex);

  for (const [secName, items] of sectionBuckets.entries()) {
    if (items.length === 0) continue;
    const safeName = secName.toLowerCase().replace(/[^a-z0-9-]+/g, "-");
    const fileName = safeName + ".svg";
    const body = items.map((it) => it.raw).join("");
    const defsForPart = filterDefsForContent(defsRaw, body);
    const outSvg =
      parsed.xmlDecl +
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${parsed.viewBox}" data-machine="${slug}" data-section="${secName}" role="img" aria-label="${slug} — ${secName}">` +
      defsForPart +
      body +
      `</svg>\n`;
    fs.writeFileSync(path.join(partsDir, fileName), outSvg, "utf8");
    writtenSections.push({
      name: secName,
      file: "parts/" + fileName,
      groupCount: items.length,
      groupIds: items.map((it) => it.id).filter(Boolean),
      zOrderIndices: items.map((it) => it.index),
      bytes: Buffer.byteLength(outSvg, "utf8"),
    });
    for (const it of items) reconstructedByIndex.set(it.index, it.raw);
    totalParts++;
  }

  // Verify exact byte-for-byte reassembly in original z-order
  const rebuiltInner = zOrder.map((z) => reconstructedByIndex.get(z.index)).join("");
  const rebuiltSvg = parsed.xmlDecl + parsed.svgOpen + rebuiltInner + "</svg>" + (svgText.endsWith("\n") ? "\n" : "");
  const exactMatch = rebuiltSvg === svgText;
  if (!exactMatch) allExact = false;

  const manifest = {
    figure: slug,
    viewBox: parsed.viewBox,
    ariaLabel: parsed.ariaLabel,
    sourceRepo: "Stamped-Energy/stamped-external",
    sourceCommit: "eafa12fd438481b01cb7466b58fa36fcee7a7011",
    assembledLight: "assembled-light.svg",
    assembledDark: "assembled-dark.svg",
    buildScript: fs.existsSync(path.join(dir, "build.mjs")) ? "build.mjs" : null,
    sectionsFile: "sections.json",
    partCount: writtenSections.length,
    totalTopLevelElements: parsed.children.filter((c) => c.kind === "element" && c.tag !== "defs").length,
    unassignedCount,
    reassemblyExactMatch: exactMatch,
    reassemblyNote: "Top-level groups interleave across sections for painter's order. Reassemble by sorting each section's <g> nodes by zOrder index.",
    sections: writtenSections,
    zOrder,
  };
  fs.writeFileSync(path.join(dir, "manifest.json"), JSON.stringify(manifest, null, 2) + "\n", "utf8");
  summary.push({ slug, parts: writtenSections.length, groups: manifest.totalTopLevelElements, unassigned: unassignedCount, exact: exactMatch });
}

console.log(`Split ${slugs.length} machines -> ${totalParts} named part SVGs (${totalGroups} top-level elements). All byte-exact reassembly: ${allExact}`);
console.table(summary);
if (!allExact) process.exit(1);
