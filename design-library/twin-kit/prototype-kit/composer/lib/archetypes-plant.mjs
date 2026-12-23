// Extended archetype library for plant twins (forging, heat treatment, machining, surface,
// foundry, fabrication, cable assembly, process plants). Same rules as archetypes.js:
// local coordinates, back to front, only shared primitives and ctx.pal colours.
import { box, cyl, cylX, quadX, quadY, quadZ, line } from './iso.mjs';

const L = (c, a, b) => line(c.P(...a), c.P(...b), c.pal.stroke, c.sw);

export const EXTENDED = {
  'screw-press': {
    label: 'Screw press',
    footprint: () => [3.0, 2.6],
    height: () => 5.4,
    draw(c) {
      const { pal } = c;
      let s = box(c, 0, 0, 0, 3.0, 2.6, 0.8);
      s += box(c, 0.2, 0.3, 0.8, 0.55, 2.0, 2.9);
      s += box(c, 1.0, 0.8, 0.8, 1.0, 1.0, 0.3);
      s += box(c, 0.95, 0.75, 2.2, 1.1, 1.1, 0.7);
      s += box(c, 2.25, 0.3, 0.8, 0.55, 2.0, 2.9);
      s += box(c, 0.1, 0.25, 3.7, 2.8, 2.1, 0.8);
      s += cyl(c, 1.5, 1.3, 4.5, 0.18, 0.35);
      s += cyl(c, 1.5, 1.3, 4.85, 1.2, 0.3);
      s += cyl(c, 1.5, 1.3, 5.15, 0.3, 0.25, { top: pal.detail });
      return s;
    },
  },

  hammer: {
    label: 'Forging hammer',
    footprint: () => [2.6, 2.4],
    height: () => 5.2,
    draw(c) {
      const { pal } = c;
      let s = box(c, 0, 0, 0, 2.6, 2.4, 0.7);
      s += box(c, 0.75, 0.7, 0.7, 1.1, 1.0, 0.45, { top: pal.detail });
      s += box(c, 0.2, 0.4, 0.7, 0.45, 1.6, 3.3);
      s += box(c, 0.85, 0.8, 2.0, 0.9, 0.8, 0.9);
      s += box(c, 1.95, 0.4, 0.7, 0.45, 1.6, 3.3);
      s += box(c, 0.1, 0.3, 4.0, 2.4, 1.8, 0.4);
      s += cyl(c, 1.3, 1.2, 4.4, 0.55, 0.8);
      return s;
    },
  },

  'tank-line': {
    label: 'Tank line',
    footprint: (p = {}) => [(p.count ?? 4) * 1.5 + 0.2, 2.2],
    height: () => 2.6,
    draw(c, p = {}) {
      const { pal } = c;
      const n = p.count ?? 4;
      const W = n * 1.5 + 0.2;
      let s = box(c, 0, 0.1, 0, 0.18, 0.18, 2.4);
      s += box(c, W - 0.18, 0.1, 0, 0.18, 0.18, 2.4);
      for (let k = 0; k < n; k++) {
        const x = 0.2 + k * 1.5;
        s += box(c, x, 0.4, 0, 1.3, 1.7, 1.0);
        s += quadZ(c, 1.0, x + 0.12, x + 1.18, 0.52, 1.98, pal.detail);
      }
      s += box(c, 0, 2.0, 0, 0.18, 0.18, 2.4);
      s += box(c, W - 0.18, 2.0, 0, 0.18, 0.18, 2.4);
      s += box(c, 0, 0.1, 2.4, W, 0.18, 0.16);
      s += box(c, 0, 2.0, 2.4, W, 0.18, 0.16);
      const hx = 0.2 + Math.min(1, n - 1) * 1.5 + 0.35;
      s += box(c, hx, 0.1, 2.56, 0.6, 2.08, 0.18);
      s += L(c, [hx + 0.3, 1.15, 2.56], [hx + 0.3, 1.15, 1.7]);
      s += box(c, hx, 0.85, 1.35, 0.6, 0.6, 0.35, { top: pal.left });
      return s;
    },
  },

  'batch-furnace': {
    label: 'Integral quench furnace',
    footprint: () => [3.6, 2.8],
    height: () => 3.6,
    draw(c) {
      const { pal } = c;
      let s = box(c, 0, 0.2, 0, 2.0, 2.4, 3.0);
      s += box(c, 0.4, 0.6, 3.0, 1.2, 1.6, 0.6);
      for (const k of [0.7, 1.35]) s += L(c, [k, 2.6, 0.2], [k, 2.6, 2.8]);
      s += box(c, 2.0, 0.3, 0, 1.6, 2.2, 1.6);
      s += quadX(c, 3.6, 0.7, 2.1, 0.25, 1.35, pal.detail);
      s += box(c, 2.1, 0.5, 1.6, 1.2, 1.4, 0.6);
      return s;
    },
  },

  'continuous-furnace': {
    label: 'Continuous furnace',
    footprint: (p = {}) => [p.length ?? 7, 2.4],
    height: () => 3.1,
    draw(c, p = {}) {
      const { pal } = c;
      const Ln = p.length ?? 7;
      let s = box(c, 0, 0.6, 0, 1.0, 1.2, 0.8);
      s += quadZ(c, 0.8, 0.15, 0.85, 0.75, 1.65, pal.detail);
      s += box(c, 1.0, 0.1, 0, Ln - 2.8, 2.2, 2.3);
      for (let x = 2.0; x < Ln - 1.9; x += 1.0) s += L(c, [x, 2.3, 0.15], [x, 2.3, 2.15]);
      s += cyl(c, 2.0, 0.9, 2.3, 0.22, 0.8);
      s += cyl(c, Ln - 2.6, 0.9, 2.3, 0.22, 0.8);
      s += box(c, Ln - 1.8, 0.3, 0, 1.8, 1.8, 1.1);
      s += quadZ(c, 1.1, Ln - 1.65, Ln - 0.15, 0.45, 1.95, pal.detail);
      return s;
    },
  },

  'induction-hardener': {
    label: 'Induction hardening',
    footprint: () => [2.4, 2.0],
    height: () => 3.2,
    draw(c) {
      const { pal } = c;
      let s = box(c, 0, 0, 0, 1.0, 2.0, 2.0);
      s += quadY(c, 2.0, 0.15, 0.45, 1.3, 1.7, pal.detail);
      s += box(c, 1.0, 0.4, 0, 1.4, 1.4, 0.9);
      s += box(c, 1.25, 0.5, 0.9, 0.3, 0.3, 2.3);
      s += cyl(c, 1.9, 1.1, 0.9, 0.12, 1.4);
      s += box(c, 1.5, 0.85, 1.6, 0.6, 0.5, 0.25, { top: pal.detail });
      return s;
    },
  },

  grinder: {
    label: 'Grinding machine',
    footprint: () => [3.4, 2.2],
    height: () => 2.2,
    draw(c) {
      const { pal } = c;
      let s = box(c, 1.0, 0, 0, 1.4, 0.8, 2.2);
      s += cylX(c, 2.4, 0.55, 1.45, 0.42, 0.25);
      s += box(c, 0, 0.8, 0, 3.4, 1.4, 0.9);
      s += box(c, 0.3, 1.1, 0.9, 2.8, 0.8, 0.12, { top: pal.detail });
      s += box(c, 0.5, 1.3, 1.02, 0.25, 0.4, 0.35);
      s += box(c, 2.65, 1.3, 1.02, 0.25, 0.4, 0.35);
      return s;
    },
  },

  broach: {
    label: 'Broaching machine',
    footprint: () => [2.0, 2.0],
    height: () => 4.8,
    draw(c) {
      const { pal } = c;
      let s = box(c, 0, 0, 0, 2.0, 2.0, 0.8);
      s += box(c, 0.3, 0.2, 0.8, 1.2, 1.0, 4.0);
      s += quadY(c, 1.2, 0.6, 1.2, 1.2, 4.2, pal.detail);
      s += box(c, 0.45, 1.2, 0.8, 0.9, 0.6, 0.4);
      s += box(c, 1.5, 0.3, 0.8, 0.45, 0.6, 0.9);
      return s;
    },
  },

  hobber: {
    label: 'Gear hobbing',
    footprint: () => [2.8, 2.0],
    height: () => 2.7,
    draw(c) {
      const { pal } = c;
      let s = box(c, 0, 0, 0, 2.8, 2.0, 0.6);
      s += box(c, 0.1, 0.2, 0.6, 0.8, 1.6, 2.1);
      s += box(c, 0.9, 0.6, 1.3, 0.5, 0.8, 0.45);
      s += cyl(c, 1.75, 1.0, 0.6, 0.45, 0.25);
      s += cyl(c, 1.75, 1.0, 0.85, 0.12, 0.8);
      s += box(c, 2.3, 0.7, 0.6, 0.35, 0.6, 1.8);
      s += quadY(c, 1.8, 0.25, 0.75, 1.5, 2.2, pal.detail);
      return s;
    },
  },

  'weld-cell': {
    label: 'Robotic welding cell',
    footprint: () => [3.4, 3.0],
    height: () => 2.6,
    draw(c) {
      const { pal } = c;
      let s = box(c, 0, 0, 0, 3.4, 0.08, 1.7, { top: pal.left });
      s += box(c, 0, 0.08, 0, 0.08, 2.92, 1.7, { top: pal.left });
      for (const x of [0.85, 1.7, 2.55]) s += L(c, [x, 0.08, 0.05], [x, 0.08, 1.65]);
      for (const y of [0.8, 1.6, 2.4]) s += L(c, [0.08, y, 0.05], [0.08, y, 1.65]);
      s += box(c, 0.25, 0.25, 0, 3.0, 2.6, 0.06, { top: pal.top });
      s += cyl(c, 1.0, 1.1, 0.06, 0.38, 0.45);
      s += box(c, 0.85, 0.95, 0.51, 0.3, 0.3, 1.4);
      s += box(c, 0.85, 0.95, 1.91, 1.3, 0.3, 0.26);
      s += box(c, 2.05, 1.0, 1.4, 0.18, 0.2, 0.5, { left: pal.dark, right: pal.dark });
      s += box(c, 1.6, 1.8, 0.06, 1.4, 0.9, 0.75);
      return s;
    },
  },

  compressor: {
    label: 'Air compressor',
    footprint: () => [2.8, 1.6],
    height: () => 2.4,
    draw(c) {
      const { pal } = c;
      let s = cyl(c, 0.5, 0.8, 0, 0.42, 2.4);
      s += box(c, 1.1, 0.1, 0, 1.7, 1.4, 1.5);
      for (let z = 0.45; z < 1.3; z += 0.2) s += L(c, [1.3, 1.5, z], [2.0, 1.5, z]);
      s += quadX(c, 2.8, 0.4, 1.0, 0.8, 1.2, pal.detail);
      return s;
    },
  },

  pump: {
    label: 'Pump skid',
    footprint: () => [2.0, 1.2],
    height: () => 0.95,
    draw(c) {
      let s = box(c, 0, 0, 0, 2.0, 1.2, 0.18);
      s += cylX(c, 0.2, 0.6, 0.52, 0.3, 0.9);
      s += cyl(c, 1.5, 0.6, 0.18, 0.32, 0.55);
      s += cyl(c, 1.5, 0.6, 0.73, 0.1, 0.22);
      return s;
    },
  },

  'melt-furnace': {
    label: 'Induction melting',
    footprint: (p = {}) => [(p.count ?? 2) * 1.8 + 1.0, 2.4],
    height: () => 2.3,
    draw(c, p = {}) {
      const { pal } = c;
      const n = p.count ?? 2;
      let s = box(c, 0, 0, 0, 1.0, 2.4, 2.3);
      s += quadY(c, 2.4, 0.15, 0.85, 1.4, 1.9, pal.detail);
      s += box(c, 1.0, 0.1, 0, n * 1.8, 2.2, 0.7);
      for (let k = 0; k < n; k++) {
        const cx = 1.9 + k * 1.8;
        s += cyl(c, cx, 1.2, 0.7, 0.68, 0.95);
        s += cyl(c, cx, 1.2, 1.65, 0.45, 0.02, { top: pal.detail });
      }
      return s;
    },
  },

  'moulding-line': {
    label: 'Moulding line',
    footprint: (p = {}) => [p.length ?? 7, 2.6],
    height: () => 2.6,
    draw(c, p = {}) {
      const { pal } = c;
      const Ln = p.length ?? 7;
      let s = box(c, 0, 0.2, 0, 1.8, 2.2, 2.6);
      s += quadX(c, 1.8, 0.7, 1.9, 0.6, 1.6, pal.detail);
      s += box(c, 1.8, 0.2, 0, Ln - 1.8, 0.8, 0.5);
      s += box(c, 1.8, 1.6, 0, Ln - 1.8, 0.8, 0.5);
      s += box(c, Ln - 0.6, 1.0, 0, 0.6, 0.6, 0.5);
      for (let x = 2.1; x < Ln - 0.6; x += 0.9) s += box(c, x, 0.3, 0.5, 0.6, 0.6, 0.35);
      for (let x = 2.1; x < Ln - 0.6; x += 0.9) s += box(c, x, 1.7, 0.5, 0.6, 0.6, 0.35);
      return s;
    },
  },

  lab: {
    label: 'Laboratory',
    footprint: () => [2.6, 1.8],
    height: () => 2.2,
    draw(c) {
      const { pal } = c;
      let s = box(c, 0, 0, 0, 1.0, 1.0, 2.2);
      s += quadY(c, 1.0, 0.15, 0.85, 0.95, 1.8, pal.dark);
      s += box(c, 1.0, 0, 0, 1.6, 1.8, 0.85);
      s += box(c, 1.2, 0.2, 0.85, 0.5, 0.5, 0.45);
      s += box(c, 1.9, 0.3, 0.85, 0.5, 0.4, 0.3, { top: pal.detail });
      s += cyl(c, 2.2, 1.3, 0.85, 0.12, 0.3);
      return s;
    },
  },

  'shot-peen': {
    label: 'Shot peening',
    footprint: () => [3.2, 2.2],
    height: () => 3.4,
    draw(c) {
      const { pal } = c;
      let s = box(c, 0, 0.1, 0, 2.0, 2.0, 2.4);
      s += quadY(c, 2.1, 0.3, 1.2, 0.3, 1.9, pal.detail);
      s += box(c, 0.5, 0.6, 2.4, 1.0, 1.0, 0.8);
      s += cyl(c, 2.65, 1.1, 0, 0.45, 3.0);
      s += cyl(c, 2.65, 1.1, 3.0, 0.2, 0.4);
      return s;
    },
  },

  'saw-gantry': {
    label: 'SAW column and boom',
    footprint: () => [5.0, 2.8],
    height: () => 3.9,
    draw(c) {
      const { pal } = c;
      let s = box(c, 0, 0, 0, 1.0, 1.0, 0.3);
      s += box(c, 0.25, 0.25, 0.3, 0.5, 0.5, 3.4);
      s += box(c, 0.25, 0.25, 3.0, 3.6, 0.5, 0.45);
      s += L(c, [3.4, 0.5, 3.0], [3.4, 0.5, 2.6]);
      s += box(c, 3.25, 0.35, 2.3, 0.3, 0.3, 0.3, { left: pal.dark, right: pal.dark });
      s += box(c, 1.3, 1.1, 0, 0.5, 1.4, 0.45);
      s += box(c, 4.0, 1.1, 0, 0.5, 1.4, 0.45);
      s += cylX(c, 1.1, 1.8, 1.25, 0.85, 3.7);
      return s;
    },
  },

  booth: {
    label: 'Inspection bay',
    footprint: () => [3.4, 2.8],
    height: () => 2.6,
    draw(c) {
      const { pal } = c;
      let s = box(c, 0, 0, 0, 3.0, 2.8, 2.4);
      s += quadY(c, 2.8, 0.6, 2.0, 0.0, 1.9, pal.detail);
      s += L(c, [1.3, 2.8, 0.05], [1.3, 2.8, 1.85]);
      s += box(c, 0.5, 0.6, 2.4, 0.8, 0.8, 0.2);
      s += box(c, 3.0, 1.6, 0, 0.4, 0.7, 1.1);
      s += quadX(c, 3.4, 1.7, 2.2, 0.75, 1.0, pal.detail);
      return s;
    },
  },

  'bogie-furnace': {
    label: 'Bogie hearth furnace',
    footprint: () => [5.4, 3.2],
    height: () => 4.0,
    draw(c) {
      const { pal } = c;
      let s = box(c, 0, 0, 0, 4.0, 3.2, 3.0);
      for (const k of [1.0, 2.0, 3.0]) s += L(c, [k, 3.2, 0.1], [k, 3.2, 2.9]);
      for (const k of [0.5, 1.5, 2.5, 3.5]) s += cyl(c, k, 3.35, 1.6, 0.13, 0.28);
      s += cyl(c, 1.0, 1.0, 3.0, 0.3, 1.0);
      s += box(c, 4.0, 0.2, 0, 0.25, 2.8, 3.0);
      s += quadX(c, 4.25, 0.5, 2.7, 0.1, 2.6, pal.detail);
      s += box(c, 4.25, 0.9, 0, 1.15, 0.12, 0.08);
      s += box(c, 4.25, 2.2, 0, 1.15, 0.12, 0.08);
      return s;
    },
  },

  vessel: {
    label: 'Pressure vessel on stands',
    footprint: (p = {}) => [p.length ?? 4.2, 1.8],
    height: () => 2.1,
    draw(c, p = {}) {
      const Ln = p.length ?? 4.2;
      let s = box(c, 0.6, 0.35, 0, 0.4, 1.1, 0.7);
      s += box(c, Ln - 1.0, 0.35, 0, 0.4, 1.1, 0.7);
      s += cylX(c, 0, 0.9, 1.2, 0.85, Ln);
      s += cyl(c, Ln * 0.5, 0.9, 1.9, 0.15, 0.25);
      return s;
    },
  },

  strander: {
    label: 'Stranding machine',
    footprint: () => [4.4, 1.8],
    height: () => 2.0,
    draw(c) {
      let s = box(c, 0, 0.2, 0, 4.4, 1.4, 0.45);
      s += box(c, 0.3, 0.5, 0.45, 0.3, 0.8, 0.6);
      s += box(c, 2.6, 0.5, 0.45, 0.3, 0.8, 0.6);
      s += cylX(c, 0.4, 0.9, 1.15, 0.55, 2.4);
      s += cylX(c, 3.3, 0.9, 1.15, 0.8, 0.35);
      s += cylX(c, 3.65, 0.9, 1.15, 0.3, 0.35);
      return s;
    },
  },

  extruder: {
    label: 'Extrusion line',
    footprint: (p = {}) => [p.length ?? 5, 1.4],
    height: () => 2.2,
    draw(c, p = {}) {
      const { pal } = c;
      const Ln = p.length ?? 5;
      let s = box(c, 0, 0.1, 0, 1.2, 1.2, 1.3);
      s += box(c, 1.2, 0.3, 0, 1.6, 0.8, 0.8);
      s += box(c, 1.5, 0.4, 1.3, 0.5, 0.6, 0.6);
      s += cylX(c, 1.2, 0.7, 1.05, 0.25, 1.6);
      s += box(c, 2.9, 0.35, 0, Ln - 2.9, 0.7, 0.55);
      s += quadZ(c, 0.55, 3.0, Ln - 0.1, 0.45, 0.95, pal.detail);
      return s;
    },
  },

  'injection-moulder': {
    label: 'Moulding machine',
    footprint: () => [3.8, 1.6],
    height: () => 2.1,
    draw(c, p = {}) {
      const { pal } = c;
      let s = box(c, 0, 0.1, 0, 3.8, 1.4, 0.8);
      s += box(c, 0.2, 0.2, 0.8, 1.4, 1.2, 1.1);
      s += quadY(c, 1.4, 0.4, 1.4, 1.0, 1.7, pal.detail);
      s += cylX(c, 1.7, 0.8, 1.15, 0.22, 1.6);
      if (p.variant === 'diecast') s += cyl(c, 3.2, 0.8, 0.8, 0.4, 0.6);
      else s += box(c, 2.6, 0.55, 1.37, 0.45, 0.5, 0.6);
      return s;
    },
  },

  'bench-station': {
    label: 'Bench station',
    footprint: () => [1.8, 1.2],
    height: () => 1.9,
    draw(c) {
      const { pal } = c;
      let s = box(c, 0, 0, 0, 1.8, 1.2, 0.85);
      s += box(c, 0.3, 0.15, 0.85, 0.3, 0.3, 1.05);
      s += box(c, 0.3, 0.3, 1.45, 0.75, 0.35, 0.3);
      s += box(c, 0.8, 0.4, 0.85, 0.5, 0.5, 0.08, { top: pal.detail });
      return s;
    },
  },

  'test-rig': {
    label: 'Test rig',
    footprint: () => [2.6, 1.4],
    height: () => 2.6,
    draw(c) {
      const { pal } = c;
      let s = box(c, 0, 0.1, 0, 1.8, 1.2, 0.5);
      s += box(c, 0.2, 0.55, 0.5, 0.2, 0.3, 1.7);
      s += box(c, 1.4, 0.55, 0.5, 0.2, 0.3, 1.7);
      s += box(c, 0.15, 0.5, 2.2, 1.5, 0.4, 0.25);
      s += cyl(c, 0.9, 0.7, 1.4, 0.12, 0.8);
      s += box(c, 1.95, 0.3, 0, 0.65, 0.8, 1.4);
      s += quadX(c, 2.6, 0.45, 0.95, 0.8, 1.2, pal.detail);
      return s;
    },
  },

  reactor: {
    label: 'Reaction vessel',
    footprint: () => [2.0, 2.0],
    height: () => 3.7,
    draw(c) {
      const { pal } = c;
      let s = '';
      for (const [x, y] of [[0.35, 0.35], [1.5, 0.35], [0.35, 1.5]]) s += box(c, x, y, 0, 0.15, 0.15, 0.9);
      s += cyl(c, 1.0, 1.0, 0.7, 0.8, 2.2);
      s += box(c, 1.5, 1.5, 0, 0.15, 0.15, 0.9);
      s += cyl(c, 1.0, 1.0, 2.9, 0.18, 0.25);
      s += box(c, 0.8, 0.8, 3.15, 0.4, 0.4, 0.5);
      s += cyl(c, 1.55, 0.7, 2.9, 0.1, 0.3, { top: pal.detail });
      return s;
    },
  },

  column: {
    label: 'Separation column',
    footprint: () => [1.6, 1.6],
    height: () => 5.4,
    draw(c) {
      let s = cyl(c, 0.8, 0.8, 0, 0.5, 0.8);
      s += cyl(c, 0.8, 0.8, 0.8, 0.42, 1.6);
      s += cyl(c, 0.8, 0.8, 2.4, 0.62, 0.08);
      s += cyl(c, 0.8, 0.8, 2.48, 0.42, 1.6);
      s += cyl(c, 0.8, 0.8, 4.08, 0.62, 0.08);
      s += cyl(c, 0.8, 0.8, 4.16, 0.42, 1.0);
      s += cyl(c, 0.8, 0.8, 5.16, 0.1, 0.24);
      return s;
    },
  },

  dryer: {
    label: 'Rotary dryer',
    footprint: () => [5.2, 1.8],
    height: () => 2.1,
    draw(c) {
      let s = box(c, 0, 0.3, 0, 0.8, 1.2, 1.6);
      s += box(c, 1.3, 0.45, 0, 0.5, 0.9, 0.6);
      s += box(c, 3.8, 0.45, 0, 0.5, 0.9, 0.6);
      s += cylX(c, 0.8, 0.9, 1.25, 0.72, 4.0);
      s += cylX(c, 1.45, 0.9, 1.25, 0.8, 0.2);
      s += cylX(c, 3.95, 0.9, 1.25, 0.8, 0.2);
      return s;
    },
  },

  boiler: {
    label: 'Boiler',
    footprint: () => [4.4, 2.0],
    height: () => 3.8,
    draw(c) {
      const { pal } = c;
      let s = cyl(c, 0.6, 1.0, 0, 0.3, 3.8);
      s += box(c, 0.6, 0.3, 0, 3.4, 1.4, 0.4);
      s += cylX(c, 0.4, 1.0, 1.3, 0.9, 3.4);
      s += box(c, 3.8, 0.55, 0.4, 0.6, 0.9, 1.4);
      s += quadX(c, 4.4, 0.75, 1.25, 0.9, 1.35, pal.detail);
      return s;
    },
  },

  'cooling-tower': {
    label: 'Cooling tower',
    footprint: () => [2.8, 2.8],
    height: () => 3.0,
    draw(c) {
      const { pal } = c;
      let s = box(c, 0, 0, 0, 2.8, 2.8, 0.4);
      s += box(c, 0.15, 0.15, 0.4, 2.5, 2.5, 2.0);
      for (let z = 0.6; z < 1.6; z += 0.2) {
        s += L(c, [0.3, 2.65, z], [2.5, 2.65, z]);
        s += L(c, [2.65, 0.3, z], [2.65, 2.5, z]);
      }
      s += cyl(c, 1.4, 1.4, 2.4, 0.95, 0.55);
      s += cyl(c, 1.4, 1.4, 2.95, 0.7, 0.02, { top: pal.detail });
      return s;
    },
  },

  records: {
    label: 'Batch records',
    footprint: () => [1.1, 0.9],
    height: () => 0.55,
    draw(c) {
      let s = '';
      for (let k = 0; k < 3; k++) s += box(c, 0.05 + (k % 2) * 0.08, 0.05, k * 0.17, 0.95, 0.8, 0.15);
      return s;
    },
  },

  dcs: {
    label: 'Control system',
    footprint: () => [1.2, 0.8],
    height: () => 1.8,
    draw(c) {
      const { pal } = c;
      let s = box(c, 0, 0, 0, 1.2, 0.8, 1.8);
      s += quadY(c, 0.8, 0.15, 1.05, 1.0, 1.6, pal.dark);
      s += L(c, [0.6, 0.8, 0.1], [0.6, 0.8, 0.85]);
      return s;
    },
  },

  'trim-press': {
    label: 'Trim press',
    footprint: () => [2.2, 2.0],
    height: () => 3.4,
    draw(c) {
      const { pal } = c;
      let s = box(c, 0, 0, 0, 2.2, 2.0, 0.7);
      s += box(c, 0.15, 0.25, 0.7, 0.4, 1.5, 2.0);
      s += box(c, 0.7, 0.55, 0.7, 0.8, 0.9, 0.2);
      s += box(c, 0.65, 0.5, 1.7, 0.9, 1.0, 0.55);
      s += box(c, 1.65, 0.25, 0.7, 0.4, 1.5, 2.0);
      s += box(c, 0.05, 0.15, 2.7, 2.1, 1.7, 0.7);
      s += quadY(c, 1.85, 0.3, 1.9, 2.95, 3.05, pal.detail);
      return s;
    },
  },

  'pusher-furnace': {
    label: 'Push-through furnace',
    // zones: heated zone count; preheat: adds a lower preheat chamber at the entry.
    footprint: (p = {}) => [1.0 + (p.preheat ? 1.5 : 0) + (p.zones ?? 3) * 1.5 + 0.5, 2.4],
    height: () => 3.1,
    marks(p = {}) {
      const out = [];
      let x = 1.0;
      if (p.preheat) { out.push([x + 0.75, 'Preheat']); x += 1.5; }
      for (let k = 0; k < (p.zones ?? 3); k++) { out.push([x + 0.75, `Z${k + 1}`]); x += 1.5; }
      return out;
    },
    draw(c, p = {}) {
      const { pal } = c;
      let s = box(c, 0, 0.6, 0, 1.0, 1.2, 0.8);
      s += quadZ(c, 0.8, 0.15, 0.85, 0.75, 1.65, pal.detail);
      let x = 1.0;
      if (p.preheat) {
        s += box(c, x, 0.2, 0, 1.45, 2.0, 1.8);
        s += cyl(c, x + 0.72, 1.2, 1.8, 0.16, 0.35);
        x += 1.5;
      }
      for (let k = 0; k < (p.zones ?? 3); k++) {
        s += box(c, x, 0.1, 0, 1.45, 2.2, 2.3);
        s += quadY(c, 2.3, x + 0.25, x + 0.6, 1.55, 1.95, pal.detail);
        s += box(c, x + 0.45, 0.7, 2.3, 0.55, 0.8, 0.45);
        x += 1.5;
      }
      s += box(c, x, 0.25, 0, 0.3, 1.9, 2.5);
      s += quadX(c, x + 0.3, 0.55, 1.85, 0.2, 1.8, pal.detail);
      return s;
    },
  },

  washer: {
    label: 'Washing machine',
    footprint: () => [3.6, 1.8],
    height: () => 2.6,
    draw(c) {
      const { pal } = c;
      let s = box(c, 0, 0.5, 0, 0.7, 0.8, 0.8);
      s += box(c, 0.7, 0.1, 0, 2.2, 1.6, 2.0);
      s += quadX(c, 2.9, 0.5, 1.3, 0.75, 1.45, pal.dark);
      s += quadY(c, 1.7, 0.95, 1.6, 1.2, 1.7, pal.detail);
      s += cyl(c, 2.3, 0.9, 2.0, 0.2, 0.6);
      s += box(c, 2.9, 0.5, 0, 0.7, 0.8, 0.8);
      return s;
    },
  },

  'core-shooter': {
    label: 'Core shooter',
    footprint: () => [2.6, 2.2],
    height: () => 3.6,
    draw(c) {
      const { pal } = c;
      let s = box(c, 0, 0, 0, 2.6, 2.2, 0.9);
      s += box(c, 0.15, 0.3, 0.9, 0.35, 1.6, 2.3);
      s += box(c, 0.75, 0.55, 0.9, 1.1, 1.1, 0.7, { top: pal.detail });
      s += box(c, 2.1, 0.3, 0.9, 0.35, 1.6, 2.3);
      s += box(c, 0.1, 0.2, 3.2, 2.4, 1.8, 0.4);
      s += box(c, 0.85, 0.65, 2.0, 0.9, 0.9, 1.2);
      return s;
    },
  },

  vmc: {
    label: 'Vertical machining centre',
    footprint: () => [2.4, 2.2],
    height: () => 3.1,
    draw(c) {
      const { pal } = c;
      let s = box(c, 0, 0, 0, 2.4, 2.2, 0.3);
      s += box(c, 0.6, 0.1, 2.3, 0.9, 0.7, 0.8);
      s += box(c, 0, 0, 0.3, 2.0, 2.2, 2.0);
      s += quadY(c, 2.2, 0.25, 1.4, 0.95, 1.9, pal.detail);
      s += box(c, 2.0, 1.3, 0.8, 0.12, 0.6, 0.9);
      s += quadX(c, 2.12, 1.4, 1.8, 1.15, 1.55, pal.detail);
      return s;
    },
  },

  'centreless-grinder': {
    label: 'Centreless grinder',
    footprint: () => [2.8, 2.0],
    height: () => 2.0,
    draw(c) {
      const { pal } = c;
      let s = box(c, 0, 0, 0, 2.8, 2.0, 0.9);
      s += box(c, 0.6, 0.15, 0.9, 1.6, 0.7, 1.1);
      s += cylX(c, 0, 1.0, 1.15, 0.08, 2.8, { top: pal.detail });
      s += box(c, 0.6, 1.2, 0.9, 1.6, 0.6, 0.85);
      return s;
    },
  },
};
