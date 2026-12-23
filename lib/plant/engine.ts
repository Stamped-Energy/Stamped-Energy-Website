/**
 * A small line-drawing engine for one example forge line.
 *
 * The plant is real geometry: every machine is a set of convex solids, projected through a camera and
 * painted back to front, so it stays sharp at any size and can turn, build itself and carry parts as
 * the page scrolls. No image files and no 3D library.
 */

export type Vec3 = readonly [number, number, number];

export type PlantGroup =
  | "floor"
  | "frame"
  | "store"
  | "heater"
  | "press"
  | "furnace"
  | "quench"
  | "inspect"
  | "dispatch"
  | "tower"
  | "power"
  | "line2";

type Part = {
  group: PlantGroup;
  pts: Vec3[];
  faces: { idx: number[]; n: Vec3 }[];
  edges: { a: number; b: number; f1: number; f2: number; smooth: boolean }[];
  centre: Vec3;
  /** Painted before everything else (floor markings) */
  under?: boolean;
};

export type PlantView = {
  azimuth: number;
  elevation: number;
  /** Screen pixels per metre */
  scale: number;
  /** Screen position of the focus point */
  cx: number;
  cy: number;
  focus: Vec3;
  /** 0 = nothing drawn, 1 = complete */
  build?: (group: PlantGroup) => number;
  /** 0 = plain drawing, 1 = signal orange */
  hot?: (group: PlantGroup) => number;
  /** 1 = full strength, lower fades a machine back */
  strength?: (group: PlantGroup) => number;
  /** Position of the parts on the line. Advance it to make the line run. */
  flow?: number;
  /** 0 hides the parts on the line */
  parts?: number;
};

export type PlantTheme = { ink: string; paper: readonly [string, string, string]; hotPaper: readonly [string, string, string]; hot: string };

export const LIGHT_PLANT: PlantTheme = {
  ink: "11,14,17",
  paper: ["#FFFFFF", "#F3F4F6", "#E6E8EC"],
  hotPaper: ["#FFF1EE", "#FDD9D2", "#FBC2B8"],
  hot: "247,84,64",
};

export const DARK_PLANT: PlantTheme = {
  ink: "255,255,255",
  paper: ["#1B2026", "#14181D", "#0F1317"],
  hotPaper: ["#4A211B", "#3A1A15", "#2C1511"],
  hot: "247,84,64",
};

const parts: Part[] = [];

function sub(a: Vec3, b: Vec3): Vec3 {
  return [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
}

/** Convex solid from two matching rings. `smooth` hides the seams between the side faces. */
function solid(group: PlantGroup, bottom: Vec3[], top: Vec3[], smooth = false, under = false): Part {
  const n = bottom.length;
  const pts = [...bottom, ...top];
  const centre = pts.reduce<[number, number, number]>(
    (s, p) => [s[0] + p[0] / pts.length, s[1] + p[1] / pts.length, s[2] + p[2] / pts.length],
    [0, 0, 0],
  );
  const rings = [
    Array.from({ length: n }, (_, i) => i),
    Array.from({ length: n }, (_, i) => n + i),
    ...Array.from({ length: n }, (_, i) => [i, (i + 1) % n, n + ((i + 1) % n), n + i]),
  ];
  const faces = rings.map((idx) => {
    const u = sub(pts[idx[1]], pts[idx[0]]);
    const v = sub(pts[idx[2]], pts[idx[0]]);
    let normal: Vec3 = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
    const len = Math.hypot(...normal) || 1;
    const out = sub(pts[idx[0]], centre);
    const sign = normal[0] * out[0] + normal[1] * out[1] + normal[2] * out[2] < 0 ? -1 : 1;
    normal = [(normal[0] / len) * sign, (normal[1] / len) * sign, (normal[2] / len) * sign];
    return { idx, n: normal };
  });
  const edges: Part["edges"] = [];
  for (let i = 0; i < n; i += 1) {
    const j = (i + 1) % n;
    edges.push({ a: i, b: j, f1: 0, f2: 2 + i, smooth: false });
    edges.push({ a: n + i, b: n + j, f1: 1, f2: 2 + i, smooth: false });
    edges.push({ a: i, b: n + i, f1: 2 + ((i + n - 1) % n), f2: 2 + i, smooth });
  }
  return { group, pts, faces, edges, centre, under };
}

function boxPart(group: PlantGroup, x: number, y: number, z: number, w: number, h: number, d: number): Part {
  const ring = (yy: number): Vec3[] => [
    [x - w / 2, yy, z - d / 2],
    [x + w / 2, yy, z - d / 2],
    [x + w / 2, yy, z + d / 2],
    [x - w / 2, yy, z + d / 2],
  ];
  return solid(group, ring(y), ring(y + h));
}

/** Box standing at (x, z) with its base at y. */
function box(group: PlantGroup, x: number, y: number, z: number, w: number, h: number, d: number) {
  parts.push(boxPart(group, x, y, z, w, h, d));
}

const SIDES = 20;

/** Upright cylinder or cone. */
function drum(group: PlantGroup, x: number, y: number, z: number, r: number, h: number, rTop = r) {
  const ring = (yy: number, rr: number): Vec3[] =>
    Array.from({ length: SIDES }, (_, i) => {
      const t = (i / SIDES) * Math.PI * 2;
      return [x + Math.cos(t) * rr, yy, z + Math.sin(t) * rr];
    });
  parts.push(solid(group, ring(y, r), ring(y + h, rTop), true));
}

/** Cylinder lying along x. */
function pipeX(group: PlantGroup, x0: number, x1: number, y: number, z: number, r: number) {
  const ring = (xx: number): Vec3[] =>
    Array.from({ length: SIDES }, (_, i) => {
      const t = (i / SIDES) * Math.PI * 2;
      return [xx, y + Math.sin(t) * r, z + Math.cos(t) * r];
    });
  parts.push(solid(group, ring(x0), ring(x1), true));
}

/** Belt on legs, cut into short lengths so parts and machines sort correctly around it. */
function belt(group: PlantGroup, x0: number, x1: number, z: number, y = 0.8) {
  const count = Math.max(1, Math.round((x1 - x0) / 0.9));
  const step = (x1 - x0) / count;
  for (let i = 0; i < count; i += 1) {
    const x = x0 + step * (i + 0.5);
    box(group, x, y - 0.18, z, step, 0.18, 1.1);
    if (i % 2 === 0) {
      box(group, x, 0, z - 0.42, 0.12, y - 0.18, 0.12);
      box(group, x, 0, z + 0.42, 0.12, y - 0.18, 0.12);
    }
  }
}

function heaterAt(group: PlantGroup, x: number, z: number) {
  box(group, x, 0, z, 2.7, 0.7, 1.5);
  for (let i = 0; i < 5; i += 1) pipeX(group, x - 1.2 + i * 0.5, x - 0.82 + i * 0.5, 1.2, z, 0.5);
  box(group, x - 0.3, 0, z - 2.1, 1.5, 2.1, 0.8);
}

function pressAt(group: PlantGroup, x: number, z: number) {
  box(group, x, 0, z, 2.6, 0.7, 2.2);
  box(group, x - 1, 0.7, z, 0.5, 3, 1.6);
  box(group, x, 0.7, z, 1.1, 0.3, 1.1);
  box(group, x, 2, z, 1, 0.9, 1);
  drum(group, x, 2.9, z, 0.24, 0.8);
  box(group, x + 1, 0.7, z, 0.5, 3, 1.6);
  box(group, x, 3.7, z, 3, 1, 2);
  drum(group, x - 0.7, 4.7, z, 0.42, 0.6);
  drum(group, x + 0.6, 4.7, z, 0.3, 0.9);
}

function buildPlant() {
  // Building line: slim columns and roof beams on the far sides only, so nothing hides the machines.
  for (const x of [-14, -8.5, -3, 2.5, 8, 13.5]) box("frame", x, 0, -5.4, 0.22, 6.4, 0.22);
  for (const x of [-11.25, -5.75, -0.25, 5.25, 10.75]) box("frame", x, 6.4, -5.4, 5.28, 0.2, 0.2);

  for (const [x, y, z] of [[-12.6, 0, 0.4], [-11.4, 0, 0.4], [-12.6, 0, 1.6], [-11.4, 0, 1.6], [-12, 0.8, 0.4], [-12, 0.8, 1.6]] as const) {
    box("store", x, y, z, 1.05, 0.75, 1.05);
  }
  belt("store", -10.6, -8.6, 1);

  heaterAt("heater", -7.2, 1);
  belt("heater", -5.7, -4.3, 1);

  pressAt("press", -2.8, 1);
  belt("press", -1.4, 0.2, 1);

  box("furnace", 2.6, 0, 1, 4.4, 0.5, 2.3);
  box("furnace", 2.6, 0.5, 1, 4.4, 1.8, 2.1);
  box("furnace", 2.6, 2.3, 1, 3.8, 0.35, 1.5);
  drum("furnace", 1.5, 2.65, 0.8, 0.26, 2.5);
  drum("furnace", 3.6, 2.65, 0.8, 0.26, 2.5);

  box("quench", 6.4, 0, 1, 2.4, 1.3, 2.1);
  box("quench", 5.5, 1.3, -0.1, 0.22, 2, 0.22);
  box("quench", 7.3, 1.3, -0.1, 0.22, 2, 0.22);
  box("quench", 6.4, 3.3, -0.1, 2.2, 0.24, 0.3);
  belt("quench", 7.7, 8.8, 1);

  box("inspect", 9.8, 0, 1, 1.9, 0.8, 1.5);
  box("inspect", 9.8, 0.8, 0.45, 0.24, 2, 0.24);
  box("inspect", 9.8, 2.6, 0.95, 0.5, 0.45, 1.2);
  box("inspect", 9.8, 0, -1.5, 1.1, 1.8, 0.6);

  belt("dispatch", 10.9, 12, 1);
  for (const [x, y, z] of [[12.9, 0, 0.5], [12.9, 0, 1.7], [12.9, 0.7, 0.5]] as const) box("dispatch", x, y, z, 1.1, 0.65, 1.05);

  drum("tower", 10.6, 0, -3.7, 1.35, 2.4, 1);
  drum("tower", 10.6, 2.4, -3.7, 1, 0.8, 1.15);
  drum("tower", 7.6, 0, -3.6, 0.6, 2.2);
  pipeX("tower", 8.1, 9.7, 0.6, -3.6, 0.13);

  for (const x of [-7.2, -6.1, -5]) box("power", x, 0, -4, 1, 2.3, 0.9);
  drum("power", -1.7, 0, -3.8, 0.75, 1.9);
  drum("power", 0.2, 0, -3.8, 0.75, 1.9);
  pipeX("power", -4.4, -2.5, 1.5, -3.9, 0.1);

  // A second line that does not exist yet. Shown only when new capacity is tried on the model.
  belt("line2", -10.6, -8.6, 5.4);
  heaterAt("line2", -7.2, 5.4);
  belt("line2", -5.7, -4.3, 5.4);
  pressAt("line2", -2.8, 5.4);
  belt("line2", -1.4, 2.2, 5.4);
}

buildPlant();

/** Where each station sits, for labels, incoming records and camera moves. */
export const STATIONS: Record<Exclude<PlantGroup, "floor" | "frame">, Vec3> = {
  store: [-12, 1.2, 1],
  heater: [-7.2, 1.6, 1],
  press: [-2.8, 3.4, 1],
  furnace: [2.6, 2.2, 1],
  quench: [6.4, 1.8, 1],
  inspect: [9.8, 2.2, 1],
  dispatch: [12.9, 1, 1],
  tower: [10.6, 2.6, -3.7],
  power: [-6.1, 2, -4],
  line2: [-2.8, 3.4, 5.4],
};

/** Order in which the plant appears, left to right along the line. */
export const BUILD_ORDER: readonly PlantGroup[] = [
  "floor", "store", "heater", "power", "press", "furnace", "quench", "tower", "inspect", "dispatch", "frame", "line2",
];

const LINE_FROM = -10.4;
const LINE_TO = 12;
const PART_GAP = 1.6;
const PART_HEIGHT = 0.8;
/** Machines a part passes through: it is out of sight there. */
const INSIDE: readonly (readonly [number, number])[] = [[-8.7, -5.7], [0.3, 7.7]];

const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);

export function projectPoint(p: Vec3, v: PlantView): { x: number; y: number } {
  const ca = Math.cos(v.azimuth);
  const sa = Math.sin(v.azimuth);
  const x = p[0] - v.focus[0];
  const y = p[1] - v.focus[1];
  const z = p[2] - v.focus[2];
  const zr = x * sa + z * ca;
  return {
    x: v.cx + (x * ca - z * sa) * v.scale,
    y: v.cy + (-y * Math.cos(v.elevation) + zr * Math.sin(v.elevation)) * v.scale,
  };
}

export function drawPlant(ctx: CanvasRenderingContext2D, v: PlantView, theme: PlantTheme) {
  const ca = Math.cos(v.azimuth);
  const sa = Math.sin(v.azimuth);
  const ce = Math.cos(v.elevation);
  const se = Math.sin(v.elevation);
  const facing = (n: Vec3) => (n[0] * sa + n[2] * ca) * ce + n[1] * se;
  const depth = (p: Vec3) => (p[0] * sa + p[2] * ca) * ce + p[1] * se;
  const build = v.build ?? ((g: PlantGroup) => (g === "line2" ? 0 : 1));
  const hot = v.hot ?? (() => 0);
  const strength = v.strength ?? (() => 1);

  ctx.lineJoin = "round";
  ctx.lineCap = "round";

  // Floor: a plain slab outline with a light grid, drawn outwards from the line.
  const floorT = clamp01(build("floor"));
  if (floorT > 0) {
    ctx.lineWidth = 1;
    const line = (a: Vec3, b: Vec3, alpha: number) => {
      const p = projectPoint(a, v);
      const q = projectPoint(b, v);
      ctx.strokeStyle = `rgba(${theme.ink},${alpha})`;
      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
      ctx.lineTo(p.x + (q.x - p.x) * floorT, p.y + (q.y - p.y) * floorT);
      ctx.stroke();
    };
    const zFar = 4.2 + clamp01(build("line2")) * 3.6;
    for (let x = -15; x <= 15; x += 3) line([x, 0, -6.4], [x, 0, zFar], 0.07);
    for (let z = -6.4; z <= zFar + 0.01; z += (zFar + 6.4) / 4) line([-15, 0, z], [15, 0, z], 0.07);
    line([-15, 0, zFar], [15, 0, zFar], 0.28);
    line([-15, 0, -6.4], [-15, 0, zFar], 0.28);
    line([15, 0, -6.4], [15, 0, zFar], 0.28);
    line([-15, 0, -6.4], [15, 0, -6.4], 0.28);
  }

  const list: { part: Part; d: number }[] = [];
  for (const part of parts) {
    if (build(part.group) <= 0.002) continue;
    list.push({ part, d: depth(part.centre) });
  }

  const partAlpha = v.parts ?? 1;
  if (partAlpha > 0.02) {
    const offset = ((v.flow ?? 0) % 1) * PART_GAP;
    const lanes: readonly (readonly [number, PlantGroup])[] = build("line2") > 0.9 ? [[1, "store"], [5.4, "line2"]] : [[1, "store"]];
    for (const [z, group] of lanes) {
      const to = group === "line2" ? 2 : LINE_TO;
      for (let x = LINE_FROM + offset; x < to; x += PART_GAP) {
        if (INSIDE.some(([a, b]) => x > a && x < b)) continue;
        const part = boxPart("floor", x, PART_HEIGHT, z, 0.5, 0.34, 0.5);
        list.push({ part, d: depth(part.centre) + 0.35 });
      }
    }
  }
  list.sort((a, b) => a.d - b.d);

  for (const { part } of list) {
    const moving = part.group === "floor";
    const t = moving ? partAlpha : clamp01(build(part.group));
    const h = moving ? 1 : clamp01(hot(part.group));
    const s = moving ? 1 : clamp01(strength(part.group));
    const ghost = part.group === "line2";
    const pts = part.pts.map((p) => projectPoint(p, v));
    const visible = part.faces.map((f) => facing(f.n) > 0.0001);

    // Lines first, then the solid fills in behind them.
    const fill = clamp01((t - 0.45) / 0.55) * (ghost ? 0.82 : 1);
    if (fill > 0) {
      part.faces.forEach((f, i) => {
        if (!visible[i]) return;
        const shade = f.n[1] > 0.5 ? 0 : f.n[0] * ca - f.n[2] * sa > 0.15 ? 2 : 1;
        ctx.beginPath();
        f.idx.forEach((k, j) => (j ? ctx.lineTo(pts[k].x, pts[k].y) : ctx.moveTo(pts[k].x, pts[k].y)));
        ctx.closePath();
        ctx.globalAlpha = fill;
        ctx.fillStyle = theme.paper[shade];
        ctx.fill();
        if (h > 0) {
          ctx.globalAlpha = fill * h;
          ctx.fillStyle = theme.hotPaper[shade];
          ctx.fill();
        }
      });
      ctx.globalAlpha = 1;
    }

    const reach = clamp01(t * 1.7);
    // Lines arrive in the colour of the records, then settle into the drawing.
    const orange = Math.max(h, moving ? 1 : 1 - clamp01((t - 0.55) / 0.45));
    ctx.beginPath();
    for (const e of part.edges) {
      const a = visible[e.f1];
      const b = visible[e.f2];
      if (e.smooth ? a === b : !a && !b) continue;
      const p = pts[e.a];
      const q = pts[e.b];
      ctx.moveTo(p.x, p.y);
      ctx.lineTo(p.x + (q.x - p.x) * reach, p.y + (q.y - p.y) * reach);
    }
    ctx.setLineDash(ghost ? [4, 3] : []);
    const weight = part.group === "frame" ? 0.34 : 0.78;
    ctx.lineWidth = 1;
    if (orange < 1) {
      ctx.strokeStyle = `rgba(${theme.ink},${(weight * s * (1 - orange)).toFixed(3)})`;
      ctx.stroke();
    }
    if (orange > 0) {
      ctx.strokeStyle = `rgba(${theme.hot},${(orange * s).toFixed(3)})`;
      ctx.lineWidth = 1.2;
      ctx.stroke();
    }
    ctx.setLineDash([]);
  }
}
