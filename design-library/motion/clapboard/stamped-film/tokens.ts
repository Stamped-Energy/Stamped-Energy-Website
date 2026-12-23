/**
 * Stamped film tokens — v1 iteration 3 locked palette only.
 * Source: brands/stamped/brand.json + iterations/v1-iteration-3/VIDEO.md
 */
export const colours = {
  canvas: "#FAFAF9",
  surface: "#FFFFFF",
  ink: "#191C1A",
  ink2: "#4B4D4A",
  muted: "#6E706C",
  faint: "#B9BBB7",
  border: "#E2E2DF",
  borderStrong: "#CFCFCB",
  coral: "#F75440",
  coral700: "#C2361F",
  coral100: "#FFE3DC",
  greenBand: "#000A07",
  success: "#2F9E6A",
  warning: "#E0A526",
  critical: "#D0312D",
  onDark: {
    wordmark: "#F4F2EE",
    tagline: "#C9CCC9",
    label: "#9AA09B",
    mark: "#FF6A55",
  },
  onCoral: {
    subline: "#F4F2EE",
  },
} as const;

export const fonts = {
  display: "'Space Grotesk', system-ui, sans-serif",
  body: "Geist, system-ui, sans-serif",
  mono: "'Geist Mono', ui-monospace, monospace",
} as const;

/** px at 1920×1080 (VIDEO.md legibility floors). */
export const type = {
  hero: { size: 96, weight: 500, tracking: "-0.035em", lineHeight: 1.0 },
  sceneHead: { size: 54, weight: 500, tracking: "-0.03em", lineHeight: 1.05 },
  sceneSub: { size: 36, weight: 400, tracking: "-0.015em", lineHeight: 1.2 },
  kicker: { size: 64, weight: 500, tracking: "-0.025em", lineHeight: 1.05 },
  wall: { size: 140, weight: 500, tracking: "-0.03em", lineHeight: 1.05 },
  cardTitle: { size: 36, weight: 600, tracking: "-0.02em", lineHeight: 1.15 },
  body: { size: 28, weight: 400, tracking: "0", lineHeight: 1.4 },
  bodyMin: { size: 24, weight: 400, tracking: "0", lineHeight: 1.45 },
  stat: { size: 240, weight: 500, tracking: "-0.05em", lineHeight: 0.9 },
  statLabel: { size: 56, weight: 500, tracking: "-0.02em", lineHeight: 1.05 },
  trustLine: { size: 34, weight: 500, tracking: "-0.015em", lineHeight: 1.25 },
  mono: { size: 20, weight: 400, tracking: "0.06em" },
  monoSm: { size: 18, weight: 400, tracking: "0.05em" },
  category: { size: 24, tracking: "0.24em" },
  wordmark: { size: 200, weight: 600, tracking: "-0.045em" },
  closeTag: { size: 36, weight: 500, tracking: "-0.02em", lineHeight: 1.2 },
} as const;

export const frame = {
  width: 1920,
  height: 1080,
  fps: 30,
  /** Generous brand margins (VIDEO.md §2): ≥140px L/R, ≥96px T/B */
  marginX: 140,
  marginY: 96,
  marginTop: 96,
  marginBottom: 96,
} as const;

export const panel = {
  radius: 6,
  topBorder: 4,
  border: `1px solid ${colours.border}`,
  topAccent: colours.coral,
} as const;

export const plateShadow = "0 1px 2px rgba(32,32,32,.04), 0 4px 12px rgba(32,32,32,.05)";