// Stamped Industrial Workbench tokens (design/design-system.md, 7 Dec 2026).
// Constraint is cobalt. Normal flow is ink. Orange is a proposed change.
// Green is Improved only. Red is a fault or a stop. No amber.
export const T = {
  paper: '#FAFAF9',
  white: '#FFFFFF',
  ink: '#202020',
  ink2: '#5F5F5C',
  muted: '#71716B',
  coral: '#F75440',
  accentText: '#C2361F',
  accentTint: '#FFF2F0',
  cobalt: '#1D4ED8',
  green: '#25774F',
  red: '#D0312D',
};

export function hex(h) {
  const n = parseInt(h.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
export function mix(a, b, t) {
  const A = hex(a), B = hex(b);
  return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join('');
}

function clay(c) {
  return {
    top: mix(T.white, c, 0.1),
    left: mix(T.white, c, 0.19),
    right: mix(T.white, c, 0.3),
    detail: mix(T.white, c, 0.45),
    dark: mix(c, T.ink, 0.35),
    stroke: mix(c, T.ink, 0.3),
  };
}

// Clay greys: white mixed toward ink. Colour only for constraint, proposal, fault, Improved.
export function palette(state) {
  const base = {
    top: T.white,
    left: mix(T.white, T.ink, 0.05),
    right: mix(T.white, T.ink, 0.115),
    detail: mix(T.white, T.ink, 0.2),
    dark: mix(T.white, T.ink, 0.42),
    stroke: mix(T.white, T.ink, 0.5),
  };
  if (state === 'bottleneck' || state === 'constraint') return clay(T.cobalt);
  if (state === 'proposed') return clay(T.coral);
  if (state === 'fault' || state === 'stop') return clay(T.red);
  if (state === 'improved') return clay(T.green);
  if (state === 'dimmed') {
    return {
      top: T.white,
      left: mix(T.white, T.ink, 0.02),
      right: mix(T.white, T.ink, 0.045),
      detail: mix(T.white, T.ink, 0.07),
      dark: mix(T.white, T.ink, 0.14),
      stroke: mix(T.white, T.ink, 0.24),
    };
  }
  return base;
}
