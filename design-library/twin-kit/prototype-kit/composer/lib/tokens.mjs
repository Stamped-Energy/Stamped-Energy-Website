// Stamped design tokens. Do not add colours here without a brand decision.
export const T = {
  paper: '#FAFAF9',
  white: '#FFFFFF',
  ink: '#191C1A',
  coral: '#F75440',
  deep: '#000A07',
  green: '#2F9E6A',
  amber: '#E0A526',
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

// Clay greys: white mixed toward ink. One palette per machine state.
export function palette(state) {
  const base = {
    top: T.white,
    left: mix(T.white, T.ink, 0.05),
    right: mix(T.white, T.ink, 0.115),
    detail: mix(T.white, T.ink, 0.2),   // insets, windows, liquid
    dark: mix(T.white, T.ink, 0.42),    // openings, slots
    stroke: mix(T.white, T.ink, 0.5),
  };
  if (state === 'bottleneck' || state === 'constraint') {
    const c = state === 'bottleneck' ? T.coral : T.amber;
    return {
      top: mix(T.white, c, 0.1),
      left: mix(T.white, c, 0.19),
      right: mix(T.white, c, 0.3),
      detail: mix(T.white, c, 0.45),
      dark: mix(c, T.ink, 0.35),
      stroke: mix(c, T.ink, 0.3),
    };
  }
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
