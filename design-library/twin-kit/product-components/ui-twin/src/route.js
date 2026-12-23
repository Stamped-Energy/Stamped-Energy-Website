/** Areas decided in the plant-twin shell: Plant, Studies, Ledger, Data. */
export const AREAS = [
  { id: "plant", label: "Plant" },
  { id: "studies", label: "Studies" },
  { id: "ledger", label: "Ledger" },
  { id: "data", label: "Data" },
];

/** Floors the SVG kit can draw today. */
export const SCOPES = [
  { id: "company", label: "Company" },
  { id: "plant-1", label: "Plant 1" },
  { id: "plant-2", label: "Plant 2" },
  { id: "plant-3", label: "Plant 3" },
  { id: "line-a", label: "Line A" },
];

const AREA_IDS = new Set(AREAS.map((area) => area.id));
const SCOPE_IDS = new Set(SCOPES.map((scope) => scope.id));

export function parseHash(hash) {
  const parts = String(hash || "").replace(/^#/, "").split("/").filter(Boolean);
  return {
    area: AREA_IDS.has(parts[0]) ? parts[0] : "plant",
    scope: SCOPE_IDS.has(parts[1]) ? parts[1] : "company",
    item: parts[2] || "",
  };
}

export function hashFor({ area = "plant", scope = "company", item = "" } = {}) {
  const a = AREA_IDS.has(area) ? area : "plant";
  const s = SCOPE_IDS.has(scope) ? scope : "company";
  return `#/${a}/${s}${item ? `/${item}` : ""}`;
}
