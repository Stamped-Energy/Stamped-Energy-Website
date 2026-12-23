import Panzoom from "@panzoom/panzoom";
import markUrl from "../../twin-prototype/source/product-ux/assets/stamped-mark.svg?url";
import companySvg from "../../twin-prototype/kit/renders/company.svg?raw";
import plant1Svg from "../../twin-prototype/kit/renders/plant-1.svg?raw";
import plant2Svg from "../../twin-prototype/kit/renders/plant-2.svg?raw";
import plant3Svg from "../../twin-prototype/kit/renders/plant-3.svg?raw";
import lineASvg from "../../twin-prototype/kit/renders/line-a.svg?raw";
import { AREAS, SCOPES, hashFor, parseHash } from "./route.js";
import { COVERAGE, lodFor, typeLabel } from "./detail.js";
import equipment from "./equipment.json" with { type: "json" };

const FLOORS = {
  company: companySvg,
  "plant-1": plant1Svg,
  "plant-2": plant2Svg,
  "plant-3": plant3Svg,
  "line-a": lineASvg,
};

const SCOPE_COPY = {
  company: {
    title: "Three plants",
    body: "The company floor from the SVG kit. This drawing is the layout only. Bottleneck rings are not painted on it yet.",
  },
  "plant-1": {
    title: "Plant 1, forging and heat treatment",
    body: "Billet store, forge cells, heat treatment, lab and dispatch. Sample layout, not a connected plant.",
  },
  "plant-2": {
    title: "Plant 2, annealing",
    body: "Bogie hearth and batch furnaces, cooling bed, shot blast and dispatch.",
  },
  "plant-3": {
    title: "Plant 3, machining",
    body: "Turning, machining, broaching, hardening, grinding, wash and inspection.",
  },
  "line-a": {
    title: "Line A",
    body: "One line, forging to dispatch, in the same clay isometric drawing.",
  },
};

const STUDIES = [
  { id: "orders", title: "Orders at risk", tag: "Can answer", tagClass: "ok", note: "A ranged answer for the orders in this scope. The shell does not run it yet. Accepting nothing here writes to a plan." },
  { id: "feasibility", title: "Order feasibility", tag: "Can answer", tagClass: "ok", note: "Accepted plan against a twin-tested case. Accept would send the case to the planner. Nothing is written to the line." },
  { id: "change", title: "Change test on IH-1", tag: "Live actions locked", tagClass: "no", note: "A shorter soak tested against its limit. Sending it to the line stays locked. Live actions are a separate product." },
  { id: "agents", title: "Agent studies", tag: "Coming later", tagClass: "st", note: "An agent would write a typed spec for you to confirm before any run. Overnight studies stay locked." },
];

const LEDGER = [
  { id: "waiting", title: "Order case, waiting", tag: "Waiting", tagClass: "st", note: "The band is recorded. The plant's own record is not in yet. No savings figure." },
  { id: "inside", title: "Earlier case, inside the band", tag: "Inside the band", tagClass: "ok", note: "The plant's record landed inside the band the twin gave. Sample row." },
  { id: "unmeasured", title: "Soak change, not measurable", tag: "Not measurable", tagClass: "", note: "There is no plant record to set beside the band." },
];

const DATA_ROWS = [
  { id: "records", title: "Records", tag: "Not connected", tagClass: "st", note: "Exports and documents only. Nothing is connected live. Extracted fields wait for a person to check." },
  { id: "calibration", title: "Calibration", tag: "Per step", tagClass: "", note: "A person re-runs calibration when newer records arrive. The twin does not follow the plant live." },
  { id: "coverage", title: "Coverage", tag: "On the floor", tagClass: "ok", note: "Each step is modelled, stale, recorded history only, or not modelled. The kit drawing does not hatch those states yet." },
];

const LISTS = { studies: STUDIES, ledger: LEDGER, data: DATA_ROWS };
const LIST_INTRO = {
  studies: ["Studies", "Questions asked of this scope. Open one to read what the twin would hand back."],
  ledger: ["Ledger", "Decisions the twin recorded, and how the plant's own record sat against the band."],
  data: ["Data", "Where the numbers come from, and what a person still has to check."],
};

const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
let panzoom = null;
let request = null;
let notice = "";
/** Where focus should land after the next hash change: "view", "ask", or "keep". */
let nextFocus = "view";

const $ = (id) => document.getElementById(id);

function scopeLabel(id) {
  return SCOPES.find((scope) => scope.id === id)?.label ?? "Company";
}

function esc(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function renderChrome(route) {
  $("nav").innerHTML = AREAS.map((area) => {
    const href = hashFor({ area: area.id, scope: route.scope });
    const current = area.id === route.area ? ' aria-current="page"' : "";
    return `<a href="${href}"${current}>${area.label}</a>`;
  }).join("");

  const select = $("scope");
  if (!select.options.length) {
    select.innerHTML = SCOPES.map((scope) => `<option value="${scope.id}">${scope.label}</option>`).join("");
  }
  select.value = route.scope;
  $("ask-jump").href = hashFor({ area: "plant", scope: route.scope });

  const areaLabel = AREAS.find((area) => area.id === route.area).label;
  document.title = `${areaLabel} · ${scopeLabel(route.scope)} · Plant twin`;
}

function requestBlock(route) {
  if (!request) return "";
  return `<div class="status" role="status"><p class="lab">Request shown back</p><p><b>${esc(scopeLabel(request.scope))}.</b> ${esc(request.text)}</p><p class="sec">The twin has not run. This shell keeps the question and does not invent a range.</p></div>`;
}

function noticeBlock() {
  return notice ? `<p class="status" role="status">${esc(notice)}</p>` : "";
}

function machineFor(route) {
  if (route.area !== "plant" || !route.item) return null;
  return (equipment[route.scope] ?? []).find((machine) => machine.id === route.item) ?? null;
}

function panelEquipment(route, machine) {
  const rows = [
    ["Code", machine.code],
    ["Equipment", machine.name],
    ["Kind", typeLabel(machine.type)],
    ["Department", machine.dept || "Not set"],
    ["Plant", machine.plant],
  ];
  if (machine.coverage) rows.push(["Coverage", COVERAGE[machine.coverage] ?? machine.coverage]);
  if (machine.assumed) rows.push(["Drawing", "Assumed"]);
  const back = hashFor({ area: "plant", scope: route.scope });
  const fields = rows.filter(([key]) => key !== "Code" && key !== "Equipment");
  return `<div class="pp">
    <p class="lab">Equipment</p>
    <p class="code">${esc(machine.code)}</p>
    <h1 id="view-title" tabindex="-1">${esc(machine.name)}</h1>
    <p class="sec">Sample layout. This screen does not run the step, and nothing is connected.</p>
    ${noticeBlock()}
    ${requestBlock(route)}
    <dl class="kv">${fields.map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join("")}</dl>
    <p><a class="btn sm" href="${back}">Back to the floor</a></p>
  </div>`;
}

function panelPlant(route) {
  const copy = SCOPE_COPY[route.scope];
  const chips = STUDIES.slice(0, 3).map((study) => {
    const href = hashFor({ area: "studies", scope: route.scope, item: study.id });
    return `<a class="btn sm" href="${href}">${study.title}</a>`;
  }).join("");
  return `<div class="pp">
    <p class="lab">Plant</p>
    <h1 id="view-title" tabindex="-1">${esc(copy.title)}</h1>
    <p class="sec">${esc(copy.body)} Click a machine to open it. Zoom in and its code comes back.</p>
    ${noticeBlock()}
    ${requestBlock(route)}
    <hr class="rule">
    <p class="lab">Questions this shell can open</p>
    <div class="chips">${chips}</div>
    <dl class="kv">
      <dt>Runs</dt><dd>When asked</dd>
      <dt>Writes to the line</dt><dd>No</dd>
      <dt>Live actions</dt><dd>Locked</dd>
    </dl>
  </div>`;
}

function panelItem(route, row) {
  return `<div class="pp">
    <p class="lab">${esc(AREAS.find((area) => area.id === route.area).label)}</p>
    <h2 id="detail-title" tabindex="-1">${esc(row.title)}</h2>
    <p><span class="tag ${row.tagClass}">${esc(row.tag)}</span></p>
    <p class="sec">${esc(row.note)}</p>
    ${requestBlock(route)}
    <p class="sec">Scope: ${esc(scopeLabel(route.scope))}. Sample values.</p>
  </div>`;
}

function panelEmpty(route) {
  return `<div class="pp">
    <p class="lab">${esc(AREAS.find((area) => area.id === route.area).label)}</p>
    <h2>Select a row</h2>
    <p class="sec">The list is the work. The detail opens here.</p>
    ${requestBlock(route)}
  </div>`;
}

function floorHtml(route) {
  const links = SCOPES.map((scope) => {
    const href = hashFor({ area: "plant", scope: scope.id });
    const current = scope.id === route.scope ? ' aria-current="true"' : "";
    return `<a href="${href}"${current}>${scope.label}</a>`;
  }).join("");
  return `<div class="canvas">
    <nav class="ladder" aria-label="Floor">${links}</nav>
    <div class="tools" aria-label="Zoom">
      <button class="btn" type="button" id="zoom-in" aria-label="Zoom in">+</button>
      <button class="btn" type="button" id="zoom-out" aria-label="Zoom out">−</button>
      <button class="btn" type="button" id="zoom-fit" aria-label="Fit the floor">Fit</button>
    </div>
    <div id="hover-chip" class="float-chip" hidden></div>
    <div class="viewport" id="viewport" tabindex="0" aria-label="Plant floor. Drag to move. Scroll to zoom. Arrow keys move the floor.">
      <div id="scene"></div>
    </div>
    <form class="askbar" id="ask">
      <label class="lab" for="ask-q">Ask</label>
      <input id="ask-q" name="q" autocomplete="off" placeholder="Ask about ${esc(scopeLabel(route.scope))}">
      <button class="btn ink sm" type="submit">Ask</button>
    </form>
  </div>`;
}

function listHtml(route) {
  const [title, lede] = LIST_INTRO[route.area];
  const rows = LISTS[route.area].map((row) => {
    const href = hashFor({ area: route.area, scope: route.scope, item: row.id });
    const current = row.id === route.item ? ' aria-current="true"' : "";
    return `<a class="row" href="${href}"${current}><b>${esc(row.title)}</b><span class="tag ${row.tagClass}">${esc(row.tag)}</span></a>`;
  }).join("");
  return `<div class="list">
    <h1 id="view-title" tabindex="-1">${esc(title)}</h1>
    <p class="sec">${esc(lede)} Scope: ${esc(scopeLabel(route.scope))}.</p>
    <div class="rows">${rows}</div>
  </div>`;
}

function tagDetail(svg, machines) {
  const codes = new Set(machines.map((machine) => machine.code));
  for (const text of svg.querySelectorAll("text")) {
    const raw = text.textContent.replace(/\s+/g, " ").trim();
    if (codes.has(raw) || [...codes].some((code) => raw.startsWith(`${code} `))) text.dataset.detail = "mid";
    else if (/^\d+ of \d+ modelled/.test(raw)) text.dataset.detail = "mid";
    else if (/^[A-Z]$/.test(raw) || /^\d{1,2}$/.test(raw)) text.dataset.detail = "near";
  }
  for (const line of svg.querySelectorAll("line")) {
    if (line.getAttribute("stroke") === "#afb0af") line.dataset.detail = "mid";
  }
}

function setLod(scene) {
  const lod = lodFor(panzoom?.getScale() ?? 1);
  if (scene.dataset.lod !== lod) scene.dataset.lod = lod;
}

function focusMachine(machine) {
  const svg = document.querySelector("#scene > svg");
  const box = svg.viewBox.baseVal;
  const rect = svg.getBoundingClientRect();
  const fit = Math.min(rect.width / box.width, rect.height / box.height);
  const originX = rect.left + (rect.width - box.width * fit) / 2;
  const originY = rect.top + (rect.height - box.height * fit) / 2;
  const pts = machine.points.split(" ").map((pair) => pair.split(",").map(Number));
  const cx = pts.reduce((sum, p) => sum + p[0], 0) / pts.length;
  const cy = pts.reduce((sum, p) => sum + p[1], 0) / pts.length;
  panzoom.zoomToPoint(2.6, { clientX: originX + cx * fit, clientY: originY + cy * fit }, { animate: !reduceMotion });
  setLod($("scene"));
}

function mountFloor(route, selected) {
  const scene = $("scene");
  const viewport = $("viewport");
  const machines = [...(equipment[route.scope] ?? [])].sort((a, b) => {
    const low = (points) => Math.max(...points.split(" ").map((pair) => Number(pair.split(",")[1])));
    return low(a.points) - low(b.points);
  });
  scene.innerHTML = FLOORS[route.scope];
  const svg = scene.querySelector("svg");
  svg.removeAttribute("width");
  svg.removeAttribute("height");
  tagDetail(svg, machines);
  const box = svg.viewBox.baseVal;
  const hits = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  hits.setAttribute("class", "hits");
  hits.setAttribute("viewBox", `0 0 ${box.width} ${box.height}`);
  for (const machine of machines) {
    const shape = document.createElementNS("http://www.w3.org/2000/svg", "polygon");
    shape.setAttribute("points", machine.points);
    shape.setAttribute("class", machine.id === selected?.id ? "hit is-on" : "hit");
    shape.dataset.id = machine.id;
    const label = `${machine.code}, ${machine.name}`;
    shape.setAttribute("role", "link");
    shape.setAttribute("aria-label", label);
    shape.addEventListener("click", (event) => {
      event.preventDefault();
      event.stopPropagation();
      location.hash = hashFor({ area: "plant", scope: route.scope, item: machine.id });
    });
    hits.appendChild(shape);
  }
  scene.appendChild(hits);
  scene.dataset.lod = "far";
  if (panzoom) panzoom.destroy();
  panzoom = Panzoom(scene, {
    maxScale: 5,
    minScale: 1,
    step: 0.25,
    duration: reduceMotion ? 0 : 180,
    panOnlyWhenZoomed: true,
    contain: "outside",
    excludeClass: "hit",
  });
  const chip = $("hover-chip");
  const byId = new Map(machines.map((machine) => [machine.id, machine]));
  function showChip(machine, clientX, clientY) {
    const rect = chip.parentElement.getBoundingClientRect();
    chip.innerHTML = `<b>${esc(machine.code)}</b>${esc(machine.name)}`;
    chip.hidden = false;
    const left = clientX - rect.left + 14;
    const top = clientY - rect.top - 30;
    chip.style.left = `${Math.max(12, Math.min(left, rect.width - chip.offsetWidth - 12))}px`;
    chip.style.top = `${Math.max(52, top)}px`;
  }
  function anchorSelected() {
    if (!selected) return;
    if (lodFor(panzoom.getScale()) === "near") {
      chip.hidden = true;
      return;
    }
    const drawing = scene.querySelector(":scope > svg");
    const box = drawing.viewBox.baseVal;
    const rect = drawing.getBoundingClientRect();
    const fit = Math.min(rect.width / box.width, rect.height / box.height);
    const originX = rect.left + (rect.width - box.width * fit) / 2;
    const originY = rect.top + (rect.height - box.height * fit) / 2;
    const pts = selected.points.split(" ").map((pair) => pair.split(",").map(Number));
    const cx = pts.reduce((sum, point) => sum + point[0], 0) / pts.length;
    const cy = pts.reduce((sum, point) => sum + point[1], 0) / pts.length;
    showChip(selected, originX + cx * fit, originY + cy * fit);
  }
  hits.addEventListener("pointermove", (event) => {
    const machine = byId.get(event.target.closest?.(".hit")?.dataset.id);
    if (machine) showChip(machine, event.clientX, event.clientY);
  });
  hits.addEventListener("pointerleave", () => {
    if (selected) anchorSelected();
    else chip.hidden = true;
  });
  let pointerDown = null;
  viewport.addEventListener("pointerdown", (event) => {
    pointerDown = { x: event.clientX, y: event.clientY };
  });
  viewport.addEventListener("click", (event) => {
    if (event.target.closest?.(".hit") || event.target.closest?.(".tools") || event.target.closest?.(".askbar") || event.target.closest?.(".ladder")) return;
    if (!pointerDown || Math.hypot(event.clientX - pointerDown.x, event.clientY - pointerDown.y) > 5) return;
    if (!route.item) return;
    location.hash = hashFor({ area: "plant", scope: route.scope });
  });
  scene.addEventListener("panzoomchange", () => {
    setLod(scene);
    if (selected) anchorSelected();
  });
  viewport.addEventListener("wheel", (event) => panzoom.zoomWithWheel(event), { passive: false });
  viewport.addEventListener("keydown", (event) => {
    const step = 40;
    const move = { ArrowLeft: [step, 0], ArrowRight: [-step, 0], ArrowUp: [0, step], ArrowDown: [0, -step] }[event.key];
    if (!move) return;
    event.preventDefault();
    panzoom.pan(move[0], move[1], { relative: true });
  });
  $("zoom-in").addEventListener("click", () => panzoom.zoomIn());
  $("zoom-out").addEventListener("click", () => panzoom.zoomOut());
  $("zoom-fit").addEventListener("click", () => panzoom.reset());
  if (selected) requestAnimationFrame(() => { focusMachine(selected); anchorSelected(); });
}

function render({ focusView = false, focusAsk = false } = {}) {
  const route = parseHash(location.hash);
  renderChrome(route);

  if (route.area === "plant") {
    const machine = machineFor(route);
    $("main").innerHTML = floorHtml(route);
    $("panel").innerHTML = machine ? panelEquipment(route, machine) : panelPlant(route);
    mountFloor(route, machine);
  } else {
    if (panzoom) {
      panzoom.destroy();
      panzoom = null;
    }
    const row = LISTS[route.area].find((item) => item.id === route.item);
    $("main").innerHTML = listHtml(route);
    $("panel").innerHTML = row ? panelItem(route, row) : panelEmpty(route);
  }

  if (focusAsk) $("ask-q")?.focus();
  else if (focusView) ($("detail-title") ?? $("view-title"))?.focus({ preventScroll: true });
}

$("mark").src = markUrl;
$("scope").addEventListener("change", (event) => {
  nextFocus = "keep";
  const route = parseHash(location.hash);
  location.hash = hashFor({ ...route, scope: event.target.value, item: "" });
});
$("rerun").addEventListener("click", () => {
  notice = "Re-run requested. This shell does not fetch newer records.";
  $("run-stamp").textContent = "Re-run requested";
  render();
});
$("ask-jump").addEventListener("click", () => {
  const route = parseHash(location.hash);
  if (route.area === "plant") $("ask-q")?.focus();
  else nextFocus = "ask";
});
document.addEventListener("submit", (event) => {
  if (event.target.id !== "ask") return;
  event.preventDefault();
  const text = new FormData(event.target).get("q").toString().trim();
  if (!text) return;
  request = { scope: parseHash(location.hash).scope, text };
  render({ focusAsk: true });
});
document.addEventListener("keydown", (event) => {
  if (event.key !== "/" || event.metaKey || event.ctrlKey || event.altKey) return;
  const tag = document.activeElement?.tagName;
  if (tag === "INPUT" || tag === "SELECT" || tag === "TEXTAREA") return;
  event.preventDefault();
  const route = parseHash(location.hash);
  if (route.area === "plant") $("ask-q")?.focus();
  else {
    nextFocus = "ask";
    location.hash = hashFor({ area: "plant", scope: route.scope });
  }
});
window.addEventListener("hashchange", () => {
  const focus = nextFocus;
  nextFocus = "view";
  render({ focusView: focus === "view", focusAsk: focus === "ask" });
});
if (!location.hash) history.replaceState(null, "", hashFor());
render();
