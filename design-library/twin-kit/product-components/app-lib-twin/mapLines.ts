/**
 * Twin map view picker: Plant (estate) plus every line under the working plant (Northfield).
 */
import { SITE, labelFor, type PlantNode } from "@/lib/shape/plant";

export type MapLineChoice = {
  /** URL path segments, e.g. northfield/forge-shop/forge-line */
  path: string;
  slug: string;
  label: string;
  node: PlantNode;
};

/** Every line under Northfield Works, in tree order. */
export function northfieldLines(): MapLineChoice[] {
  const out: MapLineChoice[] = [];
  for (const area of SITE.children ?? []) {
    for (const line of area.children ?? []) {
      if (line.level !== "line") continue;
      out.push({
        path: [SITE.slug, area.slug, line.slug].join("/"),
        slug: line.slug,
        label: labelFor(line),
        node: line,
      });
    }
  }
  return out;
}

/** Line path that owns a Twin machine id or plant machine slug / twinId. */
export function linePathForMachine(sel: string): string | null {
  for (const area of SITE.children ?? []) {
    for (const line of area.children ?? []) {
      if (line.level !== "line") continue;
      const hit = (line.children ?? []).some((m) => m.level === "machine" && (m.twinId === sel || m.slug === sel));
      if (hit) return [SITE.slug, area.slug, line.slug].join("/");
    }
  }
  return null;
}

export function isDrawnLineSlug(slug: string): boolean {
  return slug === "forge-line" || slug === "compressed-air";
}
