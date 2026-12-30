# Machines

18 detailed drawings in [`anatomy/`](anatomy/README.md). Each is a whole machine made from its real parts, with one part lit: the one the model reads.

| File in each machine's folder | What it is |
|---|---|
| `assembled-light.svg`, `assembled-dark.svg` | The finished drawing |
| `build.mjs` | The code that draws it |
| `sections.json`, `manifest.json` | The named sections and the order they are painted in |

**In the kit, call them by name:** `stamped:machine/forging-press/light`. `node design-library/collateral/stamped.mjs art` lists all 18, with the crop and what the orange part is.

**Need one section as its own file?** Run `node design-library/scripts/split-machines.mjs`. It writes `parts/` inside each machine's folder, which git ignores.

For a line or a map, use three or four of these drawings, large. The 49 block machines are icons only (64px or smaller, beside words); they are in [`../twin-kit/prototype-kit/`](../twin-kit/prototype-kit/README.md). Three exploded drawings used by the website are in `public/brand/v2/machines/exploded/`.

## To be drawn

Not started. Draw each to the same standard as the 18 in `anatomy/`, and add it to the kit when done. The part to light is a suggestion: check it with an engineer first.

| Machine | Needed for | Part to light (suggested) |
|---|---|---|
| Die casting cell | Foundry and casting work | Shot sleeve and plunger |
| Melting and holding furnace | Foundry and casting work | Metal thermocouple |
| Trim press | After casting or forging | Trim die |
| Gear hobbing machine | Gear cutting | Hob spindle |
| Paint booth | Paint lines | Spray gun |
| Robot weld cell | Fabrication | Weld torch |
| Shot blast machine | Cleaning after heat treatment | Blast wheel |
| Parts washer | Cleaning before paint or assembly | Wash tank temperature probe |
| Raw mill | Cement | Mill drive |
| Silo | Cement and bulk materials | Level sensor |

Until a machine is drawn, use the client's own photograph with their consent, a count, or plain `steps`. Never use a small block machine instead.
