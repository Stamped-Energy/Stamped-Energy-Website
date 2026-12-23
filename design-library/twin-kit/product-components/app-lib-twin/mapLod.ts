/**
 * Scale bands for the Plant Twin map camera (d3-zoom k, where 1 is the fitted scene).
 * Tune after the first camera lands with design.
 */
export const LOD = {
  /** At/above: machine labels are primary; below: wide overview */
  labels: 1.35,
  /** At/above: Live Actions may show per-machine pins when that layer is on */
  livePins: 1.8,
  /** At/above: show Open on each visible machine */
  openMachine: 2.1,
} as const;

export type LodBand = "wide" | "mid" | "close";

export function lodBand(k: number): LodBand {
  if (k >= LOD.openMachine) return "close";
  if (k >= LOD.labels) return "mid";
  return "wide";
}

/** Whether the Open control should appear for machines at this scale. */
export function showMachineOpen(k: number): boolean {
  return lodBand(k) === "close";
}
