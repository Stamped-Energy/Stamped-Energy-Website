// Builds click targets from the same composer fit as kit/renders (1400 by 900).
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { layoutScene, loadLayout, render } from "../../twin-prototype/kit/composer/compose.mjs";

const kit = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../twin-prototype/kit");
const scopes = ["company", "plant-1", "plant-2", "plant-3", "line-a"];

function footprint(Pg, m) {
  return [Pg(m.gx, m.gy), Pg(m.gx + m.w, m.gy), Pg(m.gx + m.w, m.gy + m.d), Pg(m.gx, m.gy + m.d)]
    .map((p) => `${Math.round(p[0] * 10) / 10},${Math.round(p[1] * 10) / 10}`)
    .join(" ");
}

const out = {};
for (const name of scopes) {
  const layout = loadLayout(path.join(kit, "layouts", `${name}.json`));
  const sc = layoutScene(layout);
  const drawn = render(sc, { labels: "all", gridRefs: true, w: 1400, h: 900 });
  out[name] = sc.plants.flatMap((plant) => plant.machines.map((m) => ({
    id: m.gid,
    code: m.code ?? m.id,
    name: m.name,
    type: m.type,
    dept: plant.depts.find((z) => z.id === m.dept)?.label ?? "",
    plant: plant.name,
    coverage: plant.coverage?.[m.id] ?? "",
    assumed: (plant.assumed ?? []).includes(m.id),
    points: footprint(drawn.Pg, m),
  })));
  console.error(name, out[name].length);
}

const dest = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../src/equipment.json");
fs.writeFileSync(dest, JSON.stringify(out));
console.error("wrote", dest);
