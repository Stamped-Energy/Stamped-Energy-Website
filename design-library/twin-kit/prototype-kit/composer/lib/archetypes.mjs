// Machine archetype library. Each archetype has a footprint (grid units along x and y),
// a height (for anchoring labels and callouts) and a draw(ctx, params) that returns SVG.
// Coordinates inside draw() are local: (0,0,0) is the footprint's back corner.
// Flow runs along +x. The operator side faces +y (lower left on screen).
import { box, cyl, quadX, quadY, quadZ, line } from './iso.mjs';

const pallet = (c, x, y, cargo) => {
  const { pal } = c;
  let s = box(c, x, y, 0, 1.8, 1.8, 0.24);
  // fork pockets
  s += quadY(c, y + 1.8, x + 0.25, x + 0.65, 0.05, 0.17, pal.dark);
  s += quadY(c, y + 1.8, x + 1.15, x + 1.55, 0.05, 0.17, pal.dark);
  s += quadX(c, x + 1.8, y + 0.25, y + 0.65, 0.05, 0.17, pal.dark);
  s += quadX(c, x + 1.8, y + 1.15, y + 1.55, 0.05, 0.17, pal.dark);
  if (cargo === 'billets') {
    const cells = [];
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) cells.push([i, j]);
    cells.sort((a, b) => a[0] + a[1] - (b[0] + b[1]));
    for (const [i, j] of cells) s += cyl(c, x + 0.35 + i * 0.55, y + 0.35 + j * 0.55, 0.24, 0.22, 0.75);
  } else if (cargo === 'bins') {
    s += box(c, x + 0.1, y + 0.1, 0.24, 1.6, 1.6, 0.85);
    s += quadZ(c, 1.09, x + 0.22, x + 1.58, y + 0.22, y + 1.58, pal.detail);
  } else if (cargo === 'plates') {
    for (let k = 0; k < 5; k++) s += box(c, x + 0.1 + (k % 2) * 0.04, y + 0.1, 0.24 + k * 0.13, 1.56, 1.6, 0.13);
  } else {
    s += box(c, x + 0.1, y + 0.1, 0.24, 1.6, 1.6, 1.15);
    // strapping band
    const { P } = c;
    s += line(P(x + 0.1, y + 1.7, 0.85), P(x + 1.7, y + 1.7, 0.85), pal.stroke, c.sw);
    s += line(P(x + 1.7, y + 0.1, 0.85), P(x + 1.7, y + 1.7, 0.85), pal.stroke, c.sw);
    s += line(P(x + 0.9, y + 0.1, 1.39), P(x + 0.9, y + 1.7, 1.39), pal.stroke, c.sw);
  }
  return s;
};

export const ARCHETYPES = {
  pallets: {
    label: 'Pallets',
    footprint: (p = {}) => [2 * (p.count ?? 1) + 0.3 * ((p.count ?? 1) - 1), 2],
    height: (p = {}) => (p.cargo === 'billets' ? 1.0 : p.cargo === 'plates' ? 0.9 : p.cargo === 'bins' ? 1.1 : 1.4),
    draw(c, p = {}) {
      let s = '';
      const n = p.count ?? 1;
      for (let k = 0; k < n; k++) s += pallet(c, 0.1 + k * 2.3, 0.1, p.cargo ?? 'boxes');
      return s;
    },
  },

  heater: {
    label: 'Induction heater',
    footprint: () => [3.4, 2.2],
    height: () => 2.1,
    draw(c) {
      const { pal } = c;
      let s = '';
      // power cabinet
      s += box(c, 0, 0, 0, 1.1, 2.2, 2.1);
      s += line(c.P(0.55, 2.2, 0.15), c.P(0.55, 2.2, 1.95), pal.stroke, c.sw);
      s += quadY(c, 2.2, 0.15, 0.42, 1.45, 1.75, pal.detail);
      s += quadZ(c, 2.1, 0.25, 0.85, 0.3, 0.6, pal.detail);
      s += quadZ(c, 2.1, 0.25, 0.85, 0.8, 1.1, pal.detail);
      // stand and feed rail
      s += box(c, 1.1, 0.6, 0, 2.3, 1.0, 0.55);
      s += box(c, 1.1, 0.85, 0.55, 2.3, 0.5, 0.12);
      // coil housing
      s += box(c, 1.6, 0.5, 0.67, 1.1, 1.2, 0.85);
      s += quadX(c, 2.7, 0.85, 1.35, 0.85, 1.3, pal.dark);
      for (const k of [1.85, 2.1, 2.35]) s += line(c.P(k, 1.7, 0.72), c.P(k, 1.7, 1.47), pal.stroke, c.sw);
      return s;
    },
  },

  press: {
    label: 'Forge press',
    footprint: () => [3.2, 3.0],
    height: () => 5.6,
    draw(c) {
      const { pal } = c;
      let s = '';
      s += box(c, 0, 0, 0, 3.2, 3.0, 0.9);
      s += box(c, 0.2, 0.3, 0.9, 0.6, 2.4, 3.4); // back upright
      s += box(c, 1.0, 0.8, 0.9, 1.2, 1.4, 0.3); // lower die
      s += box(c, 0.9, 0.7, 2.7, 1.4, 1.6, 0.95); // ram
      s += box(c, 1.05, 0.85, 2.45, 1.1, 1.3, 0.25); // upper die
      s += box(c, 2.4, 0.3, 0.9, 0.6, 2.4, 3.4); // front upright
      s += quadX(c, 3.0, 0.7, 2.3, 1.4, 3.6, pal.detail);
      s += box(c, 0.0, 0.15, 4.3, 3.2, 2.7, 0.95); // crown
      s += cyl(c, 1.6, 1.5, 5.25, 0.55, 0.35);
      s += quadY(c, 2.85, 0.4, 2.8, 4.55, 4.65, pal.detail);
      return s;
    },
  },

  furnace: {
    label: 'Heat treatment furnace',
    footprint: () => [4.6, 2.6],
    height: () => 3.4,
    draw(c) {
      const { pal } = c;
      let s = '';
      s += box(c, 0, 0, 0, 4.6, 2.6, 0.25);
      s += box(c, 0.15, 0.15, 0.25, 4.0, 2.3, 2.15);
      // front panels
      for (const k of [1.15, 2.15, 3.15]) s += line(c.P(0.15 + k, 2.45, 0.35), c.P(0.15 + k, 2.45, 2.3), pal.stroke, c.sw);
      s += quadY(c, 2.45, 0.35, 0.95, 1.7, 2.1, pal.detail);
      // door frame and door on the exit side
      s += box(c, 4.15, 0.25, 0.25, 0.3, 2.1, 2.55);
      s += quadX(c, 4.45, 0.55, 2.05, 0.45, 2.0, pal.detail);
      s += line(c.P(4.45, 0.55, 1.22), c.P(4.45, 2.05, 1.22), pal.stroke, c.sw);
      // flue stack and top vents
      s += quadZ(c, 2.4, 1.6, 3.4, 0.5, 1.0, pal.detail);
      s += cyl(c, 0.9, 1.0, 2.4, 0.32, 1.0);
      return s;
    },
  },

  quench: {
    label: 'Quench tank',
    footprint: () => [2.8, 2.8],
    height: () => 3.3,
    draw(c) {
      const { pal, P } = c;
      let s = '';
      s += box(c, 1.25, 0.0, 0, 0.3, 0.3, 3.0); // back post
      s += box(c, 0.1, 0.3, 0, 2.6, 2.2, 1.2); // tank
      s += quadZ(c, 1.2, 0.3, 2.5, 0.5, 2.3, pal.detail);
      s += line(P(1.4, 1.15, 3.0), P(1.4, 1.15, 2.05), pal.stroke, c.sw);
      s += line(P(1.4, 1.65, 3.0), P(1.4, 1.65, 2.05), pal.stroke, c.sw);
      s += box(c, 1.0, 1.0, 1.45, 0.8, 0.8, 0.6, { top: pal.left }); // basket
      s += box(c, 1.25, 2.5, 0, 0.3, 0.3, 3.0); // front post
      s += box(c, 1.25, 0.0, 3.0, 0.3, 2.8, 0.3); // beam
      return s;
    },
  },

  cnc: {
    label: 'CNC machining centre',
    footprint: () => [3.4, 2.4],
    height: () => 2.9,
    draw(c) {
      const { pal } = c;
      let s = '';
      s += box(c, 0, 0, 0, 2.7, 2.4, 0.3);
      s += box(c, 0, 0, 0.3, 2.7, 2.4, 2.0);
      s += box(c, 0.7, 0.6, 2.3, 1.1, 1.0, 0.55); // spindle head housing
      // sliding doors with window
      s += line(c.P(1.3, 2.4, 0.4), c.P(1.3, 2.4, 2.2), pal.stroke, c.sw);
      s += quadY(c, 2.4, 0.3, 1.2, 1.0, 1.95, pal.detail);
      s += quadY(c, 2.4, 1.4, 2.3, 1.0, 1.95, pal.detail);
      // chip conveyor on the exit side
      s += box(c, 2.7, 0.2, 0, 0.7, 1.0, 0.75);
      s += quadZ(c, 0.75, 2.8, 3.3, 0.3, 1.1, pal.detail);
      // control pendant
      s += box(c, 2.7, 1.55, 0.9, 0.12, 0.65, 0.95);
      s += quadX(c, 2.82, 1.65, 2.1, 1.25, 1.7, pal.detail);
      return s;
    },
  },

  inspection: {
    label: 'Inspection station',
    footprint: () => [3.0, 2.6],
    height: () => 2.9,
    draw(c) {
      const { pal } = c;
      let s = '';
      s += box(c, 0.2, 0.2, 0, 2.6, 2.2, 0.85, { top: pal.detail }); // granite table
      s += box(c, 1.05, 0.0, 0, 0.3, 0.3, 2.6); // back leg
      s += cyl(c, 2.1, 1.3, 0.85, 0.28, 0.25); // part under test
      s += box(c, 1.1, 1.1, 1.35, 0.2, 0.2, 1.25); // z ram
      s += box(c, 1.15, 1.15, 1.15, 0.1, 0.1, 0.2, { left: pal.dark, right: pal.dark, top: pal.dark });
      s += box(c, 1.05, 2.3, 0, 0.3, 0.3, 2.6); // front leg
      s += box(c, 1.0, 0.0, 2.6, 0.4, 2.6, 0.3); // bridge
      return s;
    },
  },

  conveyor: {
    label: 'Conveyor',
    footprint: (p = {}) => [p.length ?? 4, 1.0],
    height: () => 0.75,
    draw(c, p = {}) {
      const { pal, P } = c;
      const L = p.length ?? 4;
      let s = '';
      for (let x = 0.3; x < L; x += 1.4) {
        s += box(c, x, 0.15, 0, 0.12, 0.12, 0.6);
      }
      for (let x = 0.3; x < L; x += 1.4) {
        s += box(c, x, 0.73, 0, 0.12, 0.12, 0.6);
      }
      s += box(c, 0, 0.1, 0.6, L, 0.8, 0.15);
      for (let x = 0.25; x < L; x += 0.35) s += line(P(x, 0.18, 0.75), P(x, 0.82, 0.75), pal.stroke, c.sw * 0.8);
      return s;
    },
  },
};

import { EXTENDED } from './archetypes-plant.mjs';
Object.assign(ARCHETYPES, EXTENDED);
