# Plant twin shell

Interactive shell for the plant twin, beside the design screens in `../twin-prototype`. It is not the main product in `../app`.

The chrome is the one decided for the twin: Plant, Studies, Ledger and Data, a scope control, the floor, a side panel and an ask field. Floors are the SVG kit renders. Zoomed out, machine codes are hidden. Zoom in and they return. Click a machine and its screen opens in the panel. Every value is a sample. Nothing runs a model or writes to a line.

```
cd ui/twin
pnpm install
pnpm dev
```

Opens on port **3020**. `pnpm test` checks the hash routes.
