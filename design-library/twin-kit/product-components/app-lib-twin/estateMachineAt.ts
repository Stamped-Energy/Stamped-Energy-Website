/**
 * Estate-space positions for machine plates on plant / shop views.
 * Northfield core silhouettes use curated points from public/estate/p1.svg
 * <use> origins (top of each machine). Twin floor anchors remain a fallback.
 * Eastfield / Westfield carry drawn.at on each step.
 */
import FLOOR from "@/lib/twin/floorGeometry.json";
import { ESTATE_DRAWING, type PlantNode } from "@/lib/shape/plant";

type Box = [number, number, number, number];

/** Map forge-line department id → estate department floor ring. */
const DEPT_BOX: Record<string, string> = {
  forging: "p1/forge",
  heat: "p1/ht",
  machining: "p1/forge",
  inspection: "p1/lab",
  dispatch: "p1/disp",
};

/**
 * Pin points for Northfield machines on the estate drawing (p1.svg use x/y).
 * Prefer twinId, then machine code upper-case.
 */
const NORTHFIELD_AT: Record<string, [number, number]> = {
  // Billet store / forge cells
  saw1: [1101, 248],
  ih1: [1392, 268],
  ih2: [1323, 308],
  ih3: [1254, 348],
  fp1: [1436, 255],
  scr1: [1370, 305],
  hm1: [1303, 348],
  tp1: [1489, 310],
  tp2: [1420, 350],
  tp3: [1352, 390],
  // Die store / machining benches
  die1: [1649, 440],
  die2: [1600, 468],
  cnc1: [1281, 568],
  cnc2: [1094, 472],
  vmc1: [1131, 494],
  // Lab / inspection
  lab1: [1148, 424],
  cmm1: [1192, 454],
  // Heat treatment
  ht1: [1745, 472],
  ht2: [1671, 494],
  ht3: [1718, 522],
  ht4: [1609, 552],
  qt1: [1847, 524],
  qt2: [1776, 560],
  sp1: [1755, 600],
  ws1: [1703, 610],
  // Utilities / maintenance
  ac1: [1330, 530],
  ac2: [1295, 555],
  dr1: [1365, 555],
  cw1: [1378, 582],
  gr1: [1318, 592],
};

function project(nx: number, ny: number, box: Box): [number, number] {
  const x = box[0] + nx * (box[2] - box[0]);
  // Keep anchors inside the floor ring: bbox headroom sits above the dashed poly.
  const y0 = box[1] + (box[3] - box[1]) * 0.22;
  const y1 = box[3] - (box[3] - box[1]) * 0.08;
  const y = y0 + Math.min(1, Math.max(0, ny)) * (y1 - y0);
  return [x, y];
}

type FloorAnchor = { top: number[]; front?: number[] };

/** Floor-anchor projection for a Twin machine id (ih1, fp1, …). */
export function estateAtForTwinId(twinId: string): [number, number] | null {
  const pinned = NORTHFIELD_AT[twinId];
  if (pinned) return pinned;
  const row = (FLOOR.machines as { id: string; dept: string }[]).find((m) => m.id === twinId);
  const anchor = (FLOOR.anchors as { line: Record<string, FloorAnchor> }).line[twinId];
  if (!row || !anchor?.top || anchor.top.length < 2) return null;
  const key = DEPT_BOX[row.dept] ?? "p1/forge";
  const box = ESTATE_DRAWING.depts[key]?.bbox as Box | undefined;
  if (!box) return null;
  return project(anchor.top[0] / FLOOR.w, anchor.top[1] / FLOOR.h, box);
}

/** Every machine under a plant node, deduped by code (Westfield shared steps). */
export function machinesUnder(n: PlantNode): PlantNode[] {
  const seen = new Map<string, PlantNode>();
  const walk = (x: PlantNode) => {
    if (x.level === "machine") {
      const key = x.code ?? x.twinId ?? x.slug;
      if (!seen.has(key)) seen.set(key, x);
    } else x.children?.forEach(walk);
  };
  walk(n);
  return [...seen.values()];
}

/** Stable select id for a plant machine node (twin id preferred). */
export function machineSelectId(m: PlantNode): string {
  return m.twinId ?? m.slug;
}

function northfieldKey(m: PlantNode): string | null {
  if (m.twinId) return m.twinId;
  if (m.code) return m.code.toLowerCase().replace(/-/g, "");
  return m.slug.replace(/-/g, "");
}

/** Estate point for a plant machine. Utilities without anchors fan across p1/util. */
export function estateAtForMachine(m: PlantNode, siblings?: PlantNode[]): [number, number] | null {
  if (m.drawn?.at) return m.drawn.at;
  const key = northfieldKey(m);
  if (key && NORTHFIELD_AT[key]) return NORTHFIELD_AT[key];
  if (m.twinId) return estateAtForTwinId(m.twinId);
  const util = ESTATE_DRAWING.depts["p1/util"]?.bbox as Box | undefined;
  if (!util || !siblings?.length) return null;
  const i = siblings.findIndex((s) => s.slug === m.slug);
  if (i < 0) return null;
  const n = Math.max(1, siblings.length);
  return project((i + 1) / (n + 1), 0.55, util);
}

/** Find a machine under `root` by twin id, slug, or code. */
export function findMachineNode(root: PlantNode, sel: string | null | undefined): PlantNode | null {
  if (!sel) return null;
  const want = sel.toLowerCase();
  for (const m of machinesUnder(root)) {
    if (m.twinId === sel || m.slug === sel || m.code?.toLowerCase() === want) return m;
  }
  return null;
}
