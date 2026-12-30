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
