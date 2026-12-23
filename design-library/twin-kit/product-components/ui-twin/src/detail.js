/** Zoomed-out floors hide machine codes. Closer zoom brings them back. */
export function lodFor(scale) {
  if (scale < 1.2) return "far";
  if (scale < 2.2) return "mid";
  return "near";
}

export function typeLabel(type) {
  const words = String(type || "").replaceAll("-", " ");
  return words ? words.charAt(0).toUpperCase() + words.slice(1) : "";
}

export const COVERAGE = {
  modelled: "Modelled",
  stale: "Stale",
  history: "Recorded history only",
  missing: "Not modelled",
};
