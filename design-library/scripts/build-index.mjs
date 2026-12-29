#!/usr/bin/env node
/**
 * Generates design-library/index.json covering:
 * - Every file inside design-library/ (relative to repo root, starting with "design-library/")
 * - Website-native design assets indexed in place (components/v2/**, components/motion-slots/**,
 *   lib/mascot/**, lib/content/exploded-machines.ts, styles/theme.css, styles/v2-editorial.css,
 *   docs/design/**, public/brand/v2/**)
 *
 * Also scans text assets for known internal/client names so publicSafe: false is flagged accurately.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const LIB_DIR = path.resolve(__dirname, "..");
const REPO_ROOT = path.resolve(LIB_DIR, "..");

const COMMITS = {
  external: "eafa12fd438481b01cb7466b58fa36fcee7a7011",
  stamped: "ab0f76573ac72b0e99bc36140653ed5bdf93e71f",
  clapboard: "c29c6cd322818a504916cb40f78542127ca8e9c3",
  website: "804f3829f186d4aba2ed9336e9e4eb065f069728",
  hairline: "034f4bf (v0.5.1)",
};

const CLIENT_TERMS = [
  ["ashok leyland", "Ashok Leyland"],
  ["bharat gears", "Bharat Gears"],
  ["bharat-gears", "Bharat Gears"],
  ["lloyds", "Lloyds Engineering"],
  ["lnm auto", "LNM Auto"],
  ["lnm-auto", "LNM Auto"],
  ["remsons", "Remsons"],
  ["tata chemicals", "Tata Chemicals"],
  ["tata-chemicals", "Tata Chemicals"],
  ["eastman", "Eastman"],
  ["shriram", "Shriram"],
  ["motherson", "Motherson"],
  ["subros", "Subros"],
  ["uno minda", "Uno Minda"],
  ["bajaj", "Bajaj"],
  ["hero moto", "Hero MotoCorp"],
  ["maruti", "Maruti"],
  ["mahindra", "Mahindra"],
  ["endurance", "Endurance"],
  ["rockman", "Rockman"],
  ["kalyani", "Kalyani"],
  ["bharat forge", "Bharat Forge"],
  ["sandhar", "Sandhar"],
  ["srf", "SRF"],
  ["jsw", "JSW"],
  ["hindalco", "Hindalco"],
];

const TEXT_EXT = new Set([".svg", ".json", ".md", ".txt", ".ts", ".tsx", ".js", ".mjs", ".css", ".html", ".yaml", ".yml", ".mmd"]);

// Text is counted with LF line endings, so Windows and Linux checkouts give the same index.
const sizeOf = (f) => TEXT_EXT.has(path.extname(f).toLowerCase()) ? Buffer.byteLength(fs.readFileSync(f, "latin1").replace(/\r\n/g, "\n"), "latin1") : fs.statSync(f).size;

function walkFiles(dir) {
  const out = [];
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory() && entry.name === "dist" && full.includes("collateral")) continue; // build output, not library
    if (entry.isDirectory()) out.push(...walkFiles(full));
    else if (entry.isFile()) out.push(full);
  }
  return out.sort();
}

function detectClientNames(fullPath, relPath) {
  const flags = new Set();
  const relL = relPath.toLowerCase();
  if (relL.includes("living-twin-ref/lines/aluminium-forging-line/")) {
    flags.add("Internal plant line (keep off public pages)");
  }
  for (const [needle, label] of CLIENT_TERMS) {
    if (relL.includes(needle)) flags.add(label);
  }
  const ext = path.extname(fullPath).toLowerCase();
  if (TEXT_EXT.has(ext) && !relPath.includes("/parts/")) {
    const stat = fs.statSync(fullPath);
    if (stat.size <= 1_500_000) {
      const txt = fs.readFileSync(fullPath, "utf8").toLowerCase();
      for (const [needle, label] of CLIENT_TERMS) {
        const re = new RegExp("(?<![a-z])" + needle.replace(/[-/\\^$*+?.()|[\]{}]/g, "\\$&") + "(?![a-z])");
        if (re.test(txt)) flags.add(label);
      }
    }
  }
  return [...flags].sort();
}

function detectFormat(relPath) {
  const ext = path.extname(relPath).toLowerCase().replace(".", "");
  return ext || "other";
}

function slugId(prefix, rel) {
  return (prefix + ":" + rel)
    .toLowerCase()
    .replace(/[^a-z0-9:._/-]+/g, "-");
}

// Preload where site references certain machine names / exploded files
const SITE_USAGE = {
  "control-cabinet": ["/platform", "/solutions/process", "ExplodedMachineStage"],
  "heat-exchanger": ["/solutions/process", "ExplodedMachineStage"],
  "rotary-kiln": ["/solutions/process", "ExplodedMachineStage"],
  "cooling-tower": ["/solutions/process", "/industries"],
  "forging-press": ["/platform", "/industries/forging"],
  "bogie-furnace": ["/platform", "/industries/heat-treatment"],
  "induction-heater": ["/platform"],
  "quench-tank": ["/platform"],
  "cnc-lathe": ["/platform"],
  "vmc": ["/platform"],
};

// Preload machine manifests for part lists
const machineManifests = new Map();
const anatomyRoot = path.join(LIB_DIR, "machines/anatomy");
for (const entry of fs.readdirSync(anatomyRoot, { withFileTypes: true })) {
  if (!entry.isDirectory()) continue;
  const mp = path.join(anatomyRoot, entry.name, "manifest.json");
  if (fs.existsSync(mp)) {
    machineManifests.set(entry.name, JSON.parse(fs.readFileSync(mp, "utf8")));
  }
}

// Classify every file inside design-library/
const items = [];
const libFiles = walkFiles(LIB_DIR);
for (const full of libFiles) {
  const relFromLib = path.relative(LIB_DIR, full).replace(/\\/g, "/");
  if (relFromLib === "index.json") continue;
  const rel = "design-library/" + relFromLib;
  const bytes = sizeOf(full);
  const format = detectFormat(relFromLib);
  const clientNamesFlag = detectClientNames(full, relFromLib);
  let publicSafe = clientNamesFlag.length === 0;

  let type = "other";
  let name = path.basename(relFromLib);
  let parts = [];
  let sourceRepo = "Stamped-Energy/Stamped-Energy-Website";
  let sourceCommit = COMMITS.website;
  let status = "canonical";
  let dependencies = [];
  let licence = "Stamped Energy (internal)";
  let whereUsedOnSite = [];
  let notes = "";

  if (relFromLib.startsWith("machines/anatomy/")) {
    const rest = relFromLib.slice("machines/anatomy/".length);
    const segs = rest.split("/");
    sourceRepo = "Stamped-Energy/stamped-external";
    sourceCommit = COMMITS.external;
    licence = "Stamped Energy (built with anatomy kit, MIT)";
    if (segs[0] === "kit") {
      type = "machine-kit";
      licence = "MIT (wheresryan22/anatomy)";
      status = "canonical";
    } else if (segs[0] === "scripts" || segs.length === 1) {
      type = "machine-tool";
      status = "canonical";
    } else {
      const slug = segs[0];
      const mf = machineManifests.get(slug);
      whereUsedOnSite = SITE_USAGE[slug] || [];
      if (segs[1] === "assembled-light.svg" || segs[1] === "assembled-dark.svg") {
        type = "machine-anatomy";
        name = slug + (segs[1].includes("dark") ? " (dark)" : " (light)");
        parts = mf ? mf.sections.map((s) => s.name) : [];
        status = "canonical";
      } else if (segs[1] === "parts") {
        type = "machine-part";
        name = slug + " / " + path.basename(segs[2], ".svg");
        status = "canonical";
        const sec = mf?.sections?.find((s) => s.file === "parts/" + segs[2]);
        if (sec) parts = sec.groupIds;
        if (segs[2] === "unassigned.svg") {
          notes = "Anonymous <g> group with no id in source SVG; kept verbatim for exact byte reassembly.";
        }
      } else {
        type = "machine-metadata";
        name = slug + " / " + segs[1];
        status = "canonical";
      }
    }
  } else if (relFromLib.startsWith("machines/exploded/")) {
    type = "machine-exploded";
    sourceRepo = "local:/workspace/design/stamped/exploded-machine-figma";
    sourceCommit = "local-2026-12-22";
    status = "reference";
    notes = "Single SVG board (59 root shapes, no named part IDs). Website interactive exploded SVGs live at public/brand/v2/machines/exploded/*.svg.";
  } else if (relFromLib.startsWith("machines/")) {
    type = "docs";
    status = "canonical";
  } else if (relFromLib.startsWith("twin-kit/prototype-kit/")) {
    sourceRepo = "Stamped-Energy/stamped";
    sourceCommit = COMMITS.stamped;
    if (relFromLib.includes("/parts/machines/")) {
      type = "twin-machine-icon";
      const base = path.basename(relFromLib, ".svg");
      const [arch, state] = base.split("--");
      name = arch + (state ? " (" + state + ")" : "");
      status = "canonical";
      notes = "49 archetypes x 5 semantic state variants. Identical to stamped-external living-digital-twin/components/svg.";
    } else if (relFromLib.includes("/parts/")) {
      type = "twin-part";
      status = "canonical";
    } else if (relFromLib.includes("/layouts/") || relFromLib.includes("/examples/")) {
      type = "twin-layout";
      status = "reference";
    } else {
      type = "twin-kit";
      status = "canonical";
    }
  } else if (relFromLib.startsWith("twin-kit/product-components/")) {
    sourceRepo = "Stamped-Energy/stamped";
    sourceCommit = COMMITS.stamped;
    type = relFromLib.endsWith(".svg") ? "twin-svg" : "twin-component";
    status = "reference";
    dependencies = relFromLib.endsWith(".tsx") ? ["react"] : [];
    notes = "Product UI twin code/assets (may reference app stores/APIs; visual reference only, excluded from website build).";
  } else if (relFromLib.startsWith("twin-kit/living-twin-ref/")) {
    sourceRepo = "Stamped-Energy/stamped-external";
    sourceCommit = COMMITS.external;
    type = relFromLib.includes("/lines/") ? "twin-plant-line" : "twin-ref";
    status = "reference";
    if (relFromLib.includes("/lines/")) {
      publicSafe = false;
      notes = "Internal/client plant line spec; never copy name or layout to public website.";
    }
  } else if (relFromLib.startsWith("twin-kit/zoom-motion-ref/")) {
    sourceRepo = "local:/workspace/design/stamped/twin-zoom-motion";
    sourceCommit = "local-2026-12-03";
    type = "motion-reference";
    status = "reference";
    notes = "Zoom-motion proof/capture scripts from twin-zoom-motion prototype.";
  } else if (relFromLib.startsWith("collateral/")) {
    type = relFromLib.endsWith(".woff") ? "font" : relFromLib.endsWith(".md") ? "docs" : relFromLib.includes("/starters/") ? "collateral-starter" : relFromLib.includes("/previews/") ? "collateral-preview" : "collateral-kit";
    if (type === "font") licence = "SIL Open Font License (OFL)";
    notes = "Deck and document kit. Start at design-library/collateral/README.md.";
  } else if (relFromLib.startsWith("mascot/product-ui/")) {
    sourceRepo = "Stamped-Energy/stamped";
    sourceCommit = COMMITS.stamped;
    type = "mascot";
    status = relFromLib.includes("engine.ts") || relFromLib.includes("behaviour.ts") ? "canonical" : "reference";
    dependencies = relFromLib.endsWith(".tsx") ? ["react"] : [];
    if (relFromLib.includes("/bloub/")) licence = "MIT (Jérémy Perret)";
    if (relFromLib.includes("engine.ts")) {
      notes = "Includes newer 'calm' reduced-motion mode (21 Dec 2026) not yet ported to website lib/mascot/engine.ts.";
    }
  } else if (relFromLib.startsWith("mascot/")) {
    type = "docs";
  } else if (relFromLib.startsWith("motion/clapboard/")) {
    sourceRepo = "Vinayak-RZ/clapboard";
    sourceCommit = COMMITS.clapboard;
    type = relFromLib.endsWith(".ttf") ? "font" : relFromLib.endsWith(".md") ? "docs" : "animation-remotion";
    status = "reference";
    if (relFromLib.endsWith(".ttf")) {
      licence = "SIL Open Font License (OFL)";
      if (relFromLib.includes("SplineSansMono")) {
        status = "superseded";
        notes = "Spline Sans Mono dropped for website work (locked to Azeret Mono). Kept only for Clapboard film fidelity.";
      }
    } else if (relFromLib.endsWith(".tsx") || relFromLib.endsWith(".ts")) {
      dependencies = ["remotion", "@remotion/fonts", "react"];
      if (relFromLib.includes("S13AskMascot") || relFromLib.includes("S11AskMascot")) {
        whereUsedOnSite = ["components/v2/shared/AskAiShowcase.tsx (web equivalent)"];
      } else if (relFromLib.includes("S07LivingTwin")) {
        whereUsedOnSite = ["components/v2/platform/PlatformLineAgentsStage.tsx (web equivalent)"];
      } else if (relFromLib.includes("FrameMascot")) {
        whereUsedOnSite = ["components/v2/mascot/StampedMascot.tsx (web equivalent)"];
      }
      notes = "Remotion frame-based source (cannot run directly in Next.js); reference or web-port candidate.";
    }
  } else if (relFromLib.startsWith("motion/hairline-ref/")) {
    sourceRepo = "lucasmarkes/hairline";
    sourceCommit = COMMITS.hairline;
    type = "motion-reference";
    status = "reference";
    licence = "MIT (Lucas Marques)";
    notes = "Usage notes and licence. Hairline stock brand-mark figures must never ship in Stamped work.";
  } else if (relFromLib.startsWith("motion/")) {
    type = "docs";
  } else if (relFromLib.startsWith("components/figma-elements/")) {
    sourceRepo = "Stamped-Energy/stamped-external";
    sourceCommit = COMMITS.external;
    type = "component-board";
    status = "reference";
  } else if (relFromLib.startsWith("components/product-ui-styles/")) {
    sourceRepo = "Stamped-Energy/stamped";
    sourceCommit = COMMITS.stamped;
    type = "component-style";
    status = "reference";
  } else if (relFromLib.startsWith("components/product-ui-effects/")) {
    sourceRepo = "Stamped-Energy/stamped";
    sourceCommit = COMMITS.stamped;
    type = "component-hook";
    status = "reference";
    dependencies = ["react"];
  } else if (relFromLib.startsWith("components/product-ui-spec/")) {
    sourceRepo = "Stamped-Energy/stamped-external";
    sourceCommit = COMMITS.external;
    type = "component-spec";
    status = "reference";
  } else if (relFromLib.startsWith("tokens/")) {
    sourceRepo = relFromLib === "tokens/README.md" ? "Stamped-Energy/Stamped-Energy-Website" : "Stamped-Energy/stamped-external";
    sourceCommit = relFromLib === "tokens/README.md" ? COMMITS.website : COMMITS.external;
    type = "tokens";
    status = relFromLib.includes("README.md") ? "reference" : "superseded";
    if (relFromLib.includes("design-system.md") && !relFromLib.includes("stamped-design-system")) {
      status = "reference";
    }
  } else if (relFromLib.startsWith("brand/brand-book/")) {
    sourceRepo = "Stamped-Energy/stamped-external";
    sourceCommit = COMMITS.external;
    type = "brand";
    status = "reference";
  } else if (relFromLib.startsWith("brand/brand-directions-v3/")) {
    sourceRepo = "Stamped-Energy/stamped-external";
    sourceCommit = COMMITS.external;
    type = "brand";
    status = relFromLib.includes("board-c") ? "superseded" : "reference";
    if (relFromLib.includes("board-c")) notes = "Direction C scrapped (21 Dec 2026); kept as historical record only.";
  } else if (relFromLib.startsWith("brand/brand-moodboard/")) {
    sourceRepo = "Stamped-Energy/stamped-external";
    sourceCommit = COMMITS.external;
    type = "brand-provenance";
    status = "reference";
  } else if (relFromLib.startsWith("brand/clapboard-brand/")) {
    sourceRepo = "Vinayak-RZ/clapboard";
    sourceCommit = COMMITS.clapboard;
    type = "brand";
    status = "reference";
  } else if (relFromLib.startsWith("brand/footer-refs/")) {
    type = "docs";
    status = "reference";
  } else if (relFromLib.startsWith("gallery/")) {
    type = "gallery";
    status = "canonical";
  } else if (relFromLib.startsWith("scripts/")) {
    type = "script";
    status = "canonical";
    dependencies = ["node>=20"];
  } else {
    type = "docs";
    status = "canonical";
  }

  items.push({
    id: slugId("lib", relFromLib),
    name,
    type,
    path: rel,
    parts,
    sourceRepo,
    sourceCommit,
    format,
    status,
    dependencies,
    licence,
    whereUsedOnSite,
    publicSafe,
    clientNamesFlag,
    bytes,
    ...(notes ? { notes } : {}),
  });
}

// Index website-native assets IN PLACE (do not duplicate them)
const IN_PLACE_ROOTS = [
  { dir: "components/v2", type: "website-component", status: "canonical", deps: ["react", "next", "gsap"] },
  { dir: "components/motion-slots", type: "website-motion-legacy", status: "reference", deps: ["react"] },
  { dir: "lib/mascot", type: "website-mascot", status: "canonical", deps: ["typescript"] },
  { dir: "docs/design", type: "website-docs", status: "canonical", deps: [] },
  { dir: "public/brand/v2", type: "website-brand-asset", status: "canonical", deps: [] },
];
const IN_PLACE_FILES = [
  { file: "lib/content/exploded-machines.ts", type: "website-data", status: "canonical", deps: ["typescript"] },
  { file: "styles/theme.css", type: "tokens-canonical", status: "canonical", deps: [] },
  { file: "styles/v2-editorial.css", type: "tokens-canonical", status: "canonical", deps: [] },
];

for (const group of IN_PLACE_ROOTS) {
  for (const full of walkFiles(path.join(REPO_ROOT, group.dir))) {
    const rel = path.relative(REPO_ROOT, full).replace(/\\/g, "/");
    const bytes = sizeOf(full);
    let licence = "Stamped Energy";
    if (rel.includes("/bloub/")) licence = "MIT (Jérémy Perret)";
    const explodedMatch = rel.match(/machines\/exploded\/([^/]+)\.svg$/);
    let parts = [];
    if (explodedMatch) {
      const txt = fs.readFileSync(full, "utf8");
      parts = [...new Set([...txt.matchAll(/data-layer="([^"]+)"/g)].map((m) => m[1]))];
    }
    items.push({
      id: slugId("site", rel),
      name: path.basename(rel),
      type: rel.includes("machines/exploded/") ? "machine-exploded-live" : group.type,
      path: rel,
      parts,
      sourceRepo: "Stamped-Energy/Stamped-Energy-Website",
      sourceCommit: COMMITS.website,
      format: detectFormat(rel),
      status: group.status,
      dependencies: group.deps,
      licence,
      whereUsedOnSite: ["in-place (" + rel + ")"],
      publicSafe: true,
      clientNamesFlag: [],
      bytes,
    });
  }
}
for (const entry of IN_PLACE_FILES) {
  const full = path.join(REPO_ROOT, entry.file);
  if (!fs.existsSync(full)) continue;
  items.push({
    id: slugId("site", entry.file),
    name: path.basename(entry.file),
    type: entry.type,
    path: entry.file,
    parts: [],
    sourceRepo: "Stamped-Energy/Stamped-Energy-Website",
    sourceCommit: COMMITS.website,
    format: detectFormat(entry.file),
    status: entry.status,
    dependencies: entry.deps,
    licence: "Stamped Energy",
    whereUsedOnSite: ["in-place (" + entry.file + ")"],
    publicSafe: true,
    clientNamesFlag: [],
    bytes: sizeOf(full),
  });
}

// Superseded boards and brand book files (26 Dec 2026).
// These still use retired Inter Tight / IBM Plex Mono, or banned uppercase eyebrows and numbered stamps.
const SUPERSEDED_NOTE =
  "Superseded 26 Dec 2026: uses retired Inter Tight / IBM Plex Mono or banned uppercase eyebrows and numbered stamps. Use the locked system instead: Hanken Grotesk, DM Sans, Azeret Mono (DESIGN.md, docs/design/brand-tokens.md).";
const SUPERSEDED_BOARDS = new Set([
  ...["01-brand-cover-and-pov", "02-colour-system-swatches", "03-typography-and-mono-system", "04-agency-visual-devices", "05-visual-restraint-and-twin-rules", "06-minimal-hero-and-motion", "07-applications-kit", "08-technical-drawing-library", "09-diagrams-and-line-walkthrough", "10-homepage-section-system", "11-editorial-web-components", "ui-01-primitives-and-states", "ui-02-telemetry-and-kpi-cards", "ui-03-ai-proposal-approval-card", "ui-04-workbench-screen-frame"].map((n) => "components/figma-elements/" + n + ".svg"),
  "components/figma-elements/ASSET-KIT-BRIEF.md",
  ...["index", "volume-01-foundation-colour-type", "volume-02-photography-motifs-restraint", "volume-03-web-hero-and-product-bridge", "volume-04-video-print-decks-social", "volume-05-visual-devices-and-ui-components"].map((n) => "brand/brand-book/" + n + ".html"),
  "brand/brand-book/README.md",
  "brand/brand-book/DESIGN.md",
  "brand/brand-book/editorial-core-design-note.md",
  "brand/brand-directions-v3/board-a-the-stamp.svg",
  "brand/brand-directions-v3/board-b-engineering-record.svg",
  "brand/brand-directions-v3/BRIEF.md",
  "tokens/design-system.md",
]);

// Superseded website docs indexed in place (26 Dec 2026).
const SUPERSEDED_SITE_DOCS = new Map([
  ["docs/design/how-it-works-page.md", "Superseded 26 Dec 2026: retired page design from the first version of the site. Use docs/design/QUALITY_BAR.md, docs/design/SCENE_GUIDE.md and DESIGN.md."],
  ["docs/design/v2-handoff/svg/v2-03-vernier-datum-ruler.svg", "Superseded 26 Dec 2026: Vernier rulers are retired from page design (DESIGN.md). Uses retired IBM Plex Mono. Reference only."],
  ["docs/design/v2-handoff/svg/v2-04-signal-path-world-model.svg", "Superseded 26 Dec 2026: signal-path routing is retired from page design (DESIGN.md). Uses retired Inter Tight and IBM Plex Mono. Reference only."],
  ["docs/design/v2-handoff/motion-prototype.html", "Superseded 26 Dec 2026: first-handoff motion prototype using retired Inter Tight and IBM Plex Mono and retired Vernier, signal-path and Beethoven motifs. Reference only."],
]);
const SUPERSEDED_EXTRA_NOTES = new Map([
  ["design-library/tokens/design-system.md", "Superseded 26 Dec 2026: 7 Dec workbench doc that names Spline Sans Mono, warm-stone neutrals and uppercase labels. Use DESIGN.md and docs/design/brand-tokens.md."],
  ["design-library/brand/brand-directions-v3/BRIEF.md", "Superseded 26 Dec 2026: shared brief for brand directions v3; boards A, B and C are all superseded. Use DESIGN.md and kit/reference/."],
]);

// Status overrides for retired motifs, first-handoff previews and legacy frames (26 Dec 2026).
const VERNIER_PUBLIC_NOTE = SUPERSEDED_SITE_DOCS.get("docs/design/v2-handoff/svg/v2-03-vernier-datum-ruler.svg");
const SIGNAL_PUBLIC_NOTE = SUPERSEDED_SITE_DOCS.get("docs/design/v2-handoff/svg/v2-04-signal-path-world-model.svg");
const BEETHOVEN_NOTE =
  "Reference only, 26 Dec 2026: the 16-band Beethoven motif is retired from page design (DESIGN.md). Kept as a historical record. Do not copy it into new pages.";
const PREVIEW_NOTE =
  "Reference only, 26 Dec 2026: first-handoff preview board from 22 Dec 2026 showing retired motifs or retired type choices. Use DESIGN.md and design-library/kit/reference/ for new work.";
const LEGACY_LIMITS_NOTE =
  "Legacy frame from before 26 Dec 2026 that shows #F75440 orange on an #0B0E11 obsidian chapter. Pending Vinayak's call. Must NOT be copied for new work; use white on black.";
const STALE_RESULTS_NOTE =
  'Reference only, 26 Dec 2026: copy the layout only. This capture predates 25 Dec 2026 and shows outdated figures ("Up to 10% lower energy costs" and "Our target for the planning agent"). Take confirmed figures from lib/content/v2-home.ts: up to 20% lower energy costs, up to 20% more orders on time, all five actual results with "Seen across plants using Stamped."';
const CLAPBOARD_NOTE =
  'Superseded 26 Dec 2026: clapboard video brand pack that still holds retired copy ("Turn plant data into action", "upwards of 10% lower energy costs"). Do not take copy from it. Use Stamped-Energy/stamped-external copy/STAMPED_COPY_GUIDE.md and lib/content/v2-home.ts.';
const CLAPBOARD_ITEMS = [
  "ASSETS.md", "FRAME.md", "README.md", "brand.json", "fixtures/bad-copy.txt", "fixtures/good-copy.txt",
  "assets/logo/stamped-mark-on-dark.svg", "assets/logo/stamped-mark.svg",
].map((f) => "design-library/brand/clapboard-brand/" + f);
const STATUS_OVERRIDES = new Map([
  ["public/brand/v2/v2-03-vernier-datum-ruler.svg", ["superseded", VERNIER_PUBLIC_NOTE]],
  ["public/brand/v2/v2-04-signal-path-world-model.svg", ["superseded", SIGNAL_PUBLIC_NOTE]],
  ...["public/brand/v2/v2-01-beethoven-16band-dark.svg", "public/brand/v2/v2-02-beethoven-16band-light.svg", "docs/design/v2-handoff/svg/v2-01-beethoven-16band-dark.svg", "docs/design/v2-handoff/svg/v2-02-beethoven-16band-light.svg"].map((f) => [f, ["reference", BEETHOVEN_NOTE]]),
  ...["01-brand-elements-and-beethoven.png", "02-crop-hero.png", "02-crop-plates.png", "02-crop-proof-closing.png", "02-crop-world-model.png", "04-instrument-mono-showdown.png"].map((f) => ["docs/design/v2-handoff/previews/" + f, ["reference", PREVIEW_NOTE]]),
  ["design-library/kit/reference/home-limits-desktop.jpg", ["reference", LEGACY_LIMITS_NOTE]],
  ["design-library/kit/reference/home-limits-phone.jpg", ["reference", LEGACY_LIMITS_NOTE]],
  ...["home-result-scrap-desktop.jpg", "home-result-scrap-phone.jpg", "home-result-energy-desktop.jpg", "home-result-energy-phone.jpg"].map((f) => ["design-library/kit/reference/" + f, ["reference", STALE_RESULTS_NOTE]]),
  ...CLAPBOARD_ITEMS.map((f) => [f, ["superseded", CLAPBOARD_NOTE]]),
]);

// Compute summary counts
const byType = {};
const byStatus = {};
let unsafeCount = 0;
for (const it of items) {
  if (SUPERSEDED_BOARDS.has(it.path.replace(/^design-library\//, ""))) {
    it.status = "superseded";
    it.notes = SUPERSEDED_EXTRA_NOTES.get(it.path) || SUPERSEDED_NOTE;
  }
  if (SUPERSEDED_SITE_DOCS.has(it.path)) {
    it.status = "superseded";
    it.notes = SUPERSEDED_SITE_DOCS.get(it.path);
  }
  if (STATUS_OVERRIDES.has(it.path)) {
    const [st, note] = STATUS_OVERRIDES.get(it.path);
    it.status = st;
    it.notes = note;
  }
  byType[it.type] = (byType[it.type] || 0) + 1;
  byStatus[it.status] = (byStatus[it.status] || 0) + 1;
  if (!it.publicSafe) unsafeCount++;
}

const output = {
  schemaVersion: 1,
  generatedAt: new Date().toISOString(),
  repository: "Stamped-Energy/Stamped-Energy-Website",
  baseBranch: "cursor/v2-editorial-website-9a31",
  sources: COMMITS,
  summary: {
    totalEntries: items.length,
    anatomyMachines: machineManifests.size,
    anatomySplitParts: items.filter((i) => i.type === "machine-part").length,
    twinMachineArchetypeIcons: items.filter((i) => i.type === "twin-machine-icon").length,
    twinMachineArchetypes: new Set(items.filter((i) => i.type === "twin-machine-icon").map((i) => i.name.split(" (")[0])).size,
    remotionFiles: items.filter((i) => i.type === "animation-remotion").length,
    mascotEntries: items.filter((i) => i.type === "mascot" || i.type === "website-mascot").length,
    publicUnsafeFlagged: unsafeCount,
    byType,
    byStatus,
  },
  items,
};

fs.writeFileSync(path.join(LIB_DIR, "index.json"), JSON.stringify(output, null, 2) + "\n", "utf8");
console.log("Wrote design-library/index.json");
console.log(JSON.stringify(output.summary, null, 2));
